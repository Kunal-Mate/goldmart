import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseConfigured, createAdminClient, createClient } from '../../../../lib/supabase/server';
import { getAuthenticatedActor } from '../../../../lib/supabase/marketplace-server';
import { PERMISSIONS, hasPermission } from '../../../../lib/rbac';

const rulesActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('update_rules'),
    rules: z.object({
      makingChargePercent: z.number().optional(),
      minMakingPercent: z.number().optional(),
      maxMakingPercent: z.number().optional(),
      gstGoldPercent: z.number().optional(),
      gstMakingPercent: z.number().optional(),
      vendorCommissionPercent: z.number().optional(),
      isAlternative18Gst: z.boolean().optional(),
    }),
  }),
  z.object({
    action: z.literal('add_param'),
    param: z.object({
      slugId: z.string().min(1),
      name: z.string().trim().min(2),
      description: z.string().optional(),
      calculationType: z.enum(['flat', 'percent_gold', 'percent_making', 'per_gram']),
      value: z.number(),
      appliesToKarat: z.string(),
      isActive: z.boolean(),
      isMandatory: z.boolean(),
    }),
  }),
  z.object({
    action: z.literal('toggle_param'),
    slugId: z.string().min(1),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal('update_param_value'),
    slugId: z.string().min(1),
    value: z.number(),
  }),
  z.object({
    action: z.literal('remove_param'),
    slugId: z.string().min(1),
  }),
  z.object({
    action: z.literal('update_user_role'),
    userId: z.string().min(1),
    role: z.enum([
      'customer',
      'dealer',
      'vendor',
      'vendor_staff',
      'agent',
      'delivery',
      'finance_admin',
      'admin',
      'super_admin',
    ]),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = rulesActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid rules or parameter payload.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const actor = await getAuthenticatedActor();
    if (!actor || !hasPermission(actor.role, PERMISSIONS.MANAGE_PRICE_RULES)) {
      return NextResponse.json({ ok: false, error: 'Super Admin authentication required.' }, { status: 401 });
    }

    const db = createAdminClient() || (await createClient());
    if (!db) return NextResponse.json({ ok: true, mode: 'local_fallback' });

    const data = parsed.data;
    if (data.action === 'update_rules') {
      const mapping: Record<string, unknown> = {
        default_making_pct: data.rules.makingChargePercent,
        min_making_pct: data.rules.minMakingPercent,
        max_making_pct: data.rules.maxMakingPercent,
        gst_gold: data.rules.gstGoldPercent,
        gst_making: data.rules.gstMakingPercent,
        vendor_commission_pct: data.rules.vendorCommissionPercent,
        alternative_gst_18_comparison: data.rules.isAlternative18Gst,
      };
      for (const [key, val] of Object.entries(mapping)) {
        if (val !== undefined) {
          await db
            .from('price_rules')
            .upsert({ key, value: val, updated_by: actor.id }, { onConflict: 'key' });
        }
      }
    } else if (data.action === 'add_param') {
      await db.from('dynamic_pricing_parameters').insert({
        slug_id: data.param.slugId,
        name: data.param.name,
        description: data.param.description || '',
        calculation_type: data.param.calculationType,
        value: data.param.value,
        applies_to_karat: data.param.appliesToKarat,
        is_active: data.param.isActive,
        is_mandatory: data.param.isMandatory,
        created_by_name: actor.fullName,
      });
    } else if (data.action === 'toggle_param') {
      await db
        .from('dynamic_pricing_parameters')
        .update({ is_active: data.isActive })
        .eq('slug_id', data.slugId);
    } else if (data.action === 'update_param_value') {
      await db
        .from('dynamic_pricing_parameters')
        .update({ value: data.value })
        .eq('slug_id', data.slugId);
    } else if (data.action === 'remove_param') {
      await db.from('dynamic_pricing_parameters').delete().eq('slug_id', data.slugId);
    } else if (data.action === 'update_user_role') {
      await db.from('profiles').update({ role: data.role }).eq('id', data.userId);
    }

    await db.from('audit_log').insert({
      actor_id: actor.id,
      action: data.action.toUpperCase(),
      target_table: 'price_rules',
      target_id: 'Super Admin Policy',
      after: {
        actorName: actor.fullName,
        actorRole: actor.role,
        details: JSON.stringify(data),
      },
    });

    return NextResponse.json({ ok: true, mode: 'supabase' });
  } catch {
    return NextResponse.json({ ok: false, error: 'Failed to update pricing rules.' }, { status: 400 });
  }
}
