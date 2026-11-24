import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseConfigured, createAdminClient, createClient } from '../../../../lib/supabase/server';
import { getAuthenticatedActor } from '../../../../lib/supabase/marketplace-server';
import { PERMISSIONS, hasPermission } from '../../../../lib/rbac';

const reviewVendorSchema = z.object({
  vendorId: z.string().min(1),
  status: z.enum(['approved', 'pending', 'rejected', 'changes_requested', 'suspended']),
  reviewNote: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = reviewVendorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid vendor KYC review payload.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const actor = await getAuthenticatedActor();
    if (!actor || !hasPermission(actor.role, PERMISSIONS.APPROVE_VENDORS)) {
      return NextResponse.json({ ok: false, error: 'Admin access required.' }, { status: 401 });
    }

    const db = createAdminClient() || (await createClient());
    if (!db) return NextResponse.json({ ok: true, mode: 'local_fallback' });

    await db
      .from('vendors')
      .update({
        status: parsed.data.status,
        review_note: parsed.data.reviewNote || null,
      })
      .eq('id', parsed.data.vendorId);

    await db.from('audit_log').insert({
      actor_id: actor.id,
      action: `VENDOR_${parsed.data.status.toUpperCase()}`,
      target_table: 'vendors',
      target_id: parsed.data.vendorId,
      after: {
        actorName: actor.fullName,
        actorRole: actor.role,
        details: parsed.data.reviewNote || `Vendor KYC set to ${parsed.data.status}`,
      },
    });

    return NextResponse.json({ ok: true, mode: 'supabase' });
  } catch {
    return NextResponse.json({ ok: false, error: 'Vendor review failed.' }, { status: 400 });
  }
}
