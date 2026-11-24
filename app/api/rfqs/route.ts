import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseConfigured, createAdminClient, createClient } from '../../../lib/supabase/server';
import { getAuthenticatedActor } from '../../../lib/supabase/marketplace-server';

const createRfqSchema = z.object({
  inquiryCode: z.string().trim().min(3),
  buyerName: z.string().trim().min(2),
  buyerPhone: z.string().trim().min(6),
  buyerCity: z.string().trim().min(2),
  productId: z.string().optional(),
  productTitle: z.string().trim().min(2),
  vendorId: z.string().optional(),
  vendorName: z.string().trim().min(2),
  karat: z.enum(['24K', '22K', '18K', '14K', '9K']),
  desiredWeightG: z.number().positive(),
  quantity: z.number().int().min(1),
  budgetINR: z.number().positive(),
  notes: z.string().optional(),
});

const patchRfqSchema = z.object({
  inquiryCode: z.string().trim().min(3),
  status: z.enum(['open', 'quoted', 'closed']),
  quotedAmountINR: z.number().positive().optional(),
  vendorReply: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createRfqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid RFQ payload.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const db = createAdminClient() || (await createClient());
    if (!db) return NextResponse.json({ ok: true, mode: 'local_fallback' });

    const actor = await getAuthenticatedActor();
    const input = parsed.data;
    const isUuid = (val?: string) => Boolean(val && /^[0-9a-f-]{36}$/i.test(val));

    await db.from('rfq_inquiries').insert({
      inquiry_code: input.inquiryCode,
      buyer_id: actor?.id || null,
      buyer_name: input.buyerName,
      buyer_phone: input.buyerPhone,
      buyer_city: input.buyerCity,
      product_id: isUuid(input.productId) ? input.productId : null,
      product_title: input.productTitle,
      vendor_id: isUuid(input.vendorId) ? input.vendorId : null,
      vendor_name: input.vendorName,
      karat: input.karat,
      desired_weight_g: input.desiredWeightG,
      quantity: input.quantity,
      budget_inr: input.budgetINR,
      notes: input.notes || '',
      status: 'open',
    });

    return NextResponse.json({ ok: true, mode: 'supabase' });
  } catch {
    return NextResponse.json({ ok: false, error: 'Failed to submit RFQ.' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchRfqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid RFQ update payload.' }, { status: 400 });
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

    await db
      .from('rfq_inquiries')
      .update({
        status: parsed.data.status,
        quoted_amount_inr: parsed.data.quotedAmountINR ?? null,
        vendor_reply: parsed.data.vendorReply ?? null,
      })
      .eq('inquiry_code', parsed.data.inquiryCode);

    return NextResponse.json({ ok: true, mode: 'supabase' });
  } catch {
    return NextResponse.json({ ok: false, error: 'RFQ update failed.' }, { status: 400 });
  }
}
