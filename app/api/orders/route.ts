import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseConfigured, createAdminClient, createClient } from '../../../lib/supabase/server';
import { getAuthenticatedActor } from '../../../lib/supabase/marketplace-server';
import { PERMISSIONS, hasPermission } from '../../../lib/rbac';

const createOrderSchema = z.object({
  orderNumber: z.string().trim().min(3),
  customerName: z.string().trim().min(2),
  customerEmail: z.string().optional(),
  productTitle: z.string().trim().min(2),
  vendorName: z.string().trim().min(2),
  karat: z.enum(['24K', '22K', '18K', '14K', '9K']),
  declaredWeightG: z.number().positive(),
  totalAmount: z.number().positive(),
  huid: z.string().trim().min(2),
  city: z.string().optional(),
  shippingAddress: z.record(z.string(), z.unknown()).optional(),
});

const patchOrderSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('dispatch_agent'),
    orderId: z.string().min(1),
  }),
  z.object({
    action: z.literal('purity_check'),
    orderId: z.string().min(1),
    actualWeightG: z.number().positive(),
    refundAmount: z.number().min(0),
  }),
  z.object({
    action: z.literal('lifecycle'),
    orderId: z.string().min(1),
    lifecycleStage: z.enum([
      'confirmed',
      'vendor_accepted',
      'packing',
      'shipped',
      'delivered',
      'return_requested',
      'refunded',
    ]),
  }),
  z.object({
    action: z.literal('return_request'),
    orderId: z.string().min(1),
    reason: z.string().trim().min(3),
  }),
  z.object({
    action: z.literal('settlement'),
    vendorName: z.string().min(1),
    settlementStatus: z.enum(['approved', 'paid']),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid order payload.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const db = createAdminClient() || (await createClient());
    if (!db) return NextResponse.json({ ok: true, mode: 'local_fallback' });

    const actor = await getAuthenticatedActor();
    const input = parsed.data;

    await db.from('orders').insert({
      order_number: input.orderNumber,
      user_id: actor?.id || null,
      customer_name: input.customerName,
      customer_email: input.customerEmail || actor?.email || null,
      customer_city: input.city || 'Mumbai',
      vendor_name: input.vendorName,
      product_title: input.productTitle,
      karat: input.karat,
      huid: input.huid,
      status: 'placed',
      lifecycle_stage: 'confirmed',
      settlement_status: 'pending',
      purity_status: 'pending_dispatch',
      agent_name: 'Pending dispatch',
      total_amount: input.totalAmount,
      commission_amount: Math.round(input.totalAmount * 0.012),
      breakup_snapshot: { declaredWeightG: input.declaredWeightG, karat: input.karat },
      declared_weight_g: input.declaredWeightG,
      shipping_address: input.shippingAddress || { city: input.city || 'Mumbai' },
      payment_status: 'captured',
    });

    return NextResponse.json({ ok: true, mode: 'supabase' });
  } catch {
    return NextResponse.json({ ok: false, error: 'Unable to record order.' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid order action payload.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const actor = await getAuthenticatedActor();
    if (!actor) {
      return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
    }

    const db = createAdminClient() || (await createClient());
    if (!db) return NextResponse.json({ ok: true, mode: 'local_fallback' });

    const data = parsed.data;
    if (data.action === 'dispatch_agent') {
      if (!hasPermission(actor.role, PERMISSIONS.UPDATE_SHIPMENT_STATUS) && !hasPermission(actor.role, PERMISSIONS.APPROVE_VENDORS)) {
        return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
      }
      await db
        .from('orders')
        .update({ purity_status: 'awaiting_agent_check', agent_name: 'Rajesh Sharma' })
        .eq('order_number', data.orderId);
    } else if (data.action === 'purity_check') {
      if (!hasPermission(actor.role, PERMISSIONS.PERFORM_PURITY_CHECK)) {
        return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
      }
      await db
        .from('orders')
        .update({
          actual_weight_g: data.actualWeightG,
          purity_status: 'purity_verified',
          refund_weight_variance: data.refundAmount,
          refund_status: data.refundAmount > 0 ? 'processed' : 'not_applicable',
          agent_name: 'Rajesh Sharma',
        })
        .eq('order_number', data.orderId);
    } else if (data.action === 'lifecycle') {
      if (!hasPermission(actor.role, PERMISSIONS.UPDATE_SHIPMENT_STATUS)) {
        return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
      }
      await db
        .from('orders')
        .update({ lifecycle_stage: data.lifecycleStage })
        .eq('order_number', data.orderId);
    } else if (data.action === 'return_request') {
      await db
        .from('orders')
        .update({
          lifecycle_stage: 'return_requested',
          return_reason: data.reason,
          refund_status: 'pending',
        })
        .eq('order_number', data.orderId);
    } else if (data.action === 'settlement') {
      if (!hasPermission(actor.role, PERMISSIONS.MANAGE_SETTLEMENTS)) {
        return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
      }
      await db
        .from('orders')
        .update({ settlement_status: data.settlementStatus })
        .eq('vendor_name', data.vendorName);
    }

    return NextResponse.json({ ok: true, mode: 'supabase' });
  } catch {
    return NextResponse.json({ ok: false, error: 'Order update failed.' }, { status: 400 });
  }
}
