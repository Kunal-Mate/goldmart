import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseConfigured, createAdminClient, createClient } from '../../../../lib/supabase/server';
import { getAuthenticatedActor } from '../../../../lib/supabase/marketplace-server';
import { PERMISSIONS, hasPermission } from '../../../../lib/rbac';

const rateSchema = z.object({
  metal: z.enum(['gold', 'silver']),
  karatOrPurity: z.string().min(2),
  newRate: z.number().positive(),
  reason: z.string().trim().min(3),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = rateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid bullion rate override payload.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const actor = await getAuthenticatedActor();
    if (!actor || !hasPermission(actor.role, PERMISSIONS.OVERRIDE_GOLD_RATES)) {
      return NextResponse.json({ ok: false, error: 'Admin or Super Admin access required.' }, { status: 401 });
    }

    const db = createAdminClient() || (await createClient());
    if (!db) return NextResponse.json({ ok: true, mode: 'local_fallback' });

    const { metal, karatOrPurity, newRate, reason } = parsed.data;
    if (metal === 'silver') {
      await db.from('silver_rates').insert({
        purity: karatOrPurity,
        rate_per_g: newRate,
        source: 'Manual Override',
        is_override: true,
        override_reason: reason,
        created_by: actor.id,
      });
    } else {
      await db.from('gold_rates').insert({
        karat: karatOrPurity,
        rate_per_g: newRate,
        source: 'Manual Override',
        is_override: true,
        override_reason: reason,
        created_by: actor.id,
      });
    }

    await db.from('audit_log').insert({
      actor_id: actor.id,
      action: metal === 'silver' ? 'SILVER_RATE_OVERRIDE' : 'GOLD_RATE_OVERRIDE',
      target_table: metal === 'silver' ? 'silver_rates' : 'gold_rates',
      target_id: karatOrPurity,
      after: {
        actorName: actor.fullName,
        actorRole: actor.role,
        details: `Updated ${karatOrPurity} rate to ₹${newRate}/g (${reason})`,
      },
    });

    return NextResponse.json({ ok: true, mode: 'supabase' });
  } catch {
    return NextResponse.json({ ok: false, error: 'Rate override failed.' }, { status: 400 });
  }
}
