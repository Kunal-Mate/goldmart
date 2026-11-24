import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseConfigured, createAdminClient, createClient } from '../../../lib/supabase/server';
import { getAuthenticatedActor } from '../../../lib/supabase/marketplace-server';
import { PERMISSIONS, hasPermission } from '../../../lib/rbac';

const createProductSchema = z.object({
  title: z.string().trim().min(2),
  slug: z.string().trim().min(2),
  categorySlug: z.string().trim().min(1),
  metalType: z.enum(['gold', 'silver']).default('gold'),
  silverPurity: z.enum(['999', '925']).optional(),
  karat: z.enum(['24K', '22K', '18K', '14K', '9K']),
  colour: z.enum(['yellow', 'rose', 'white']),
  netWeightG: z.number().positive(),
  makingRuleValue: z.number().min(0),
  wastagePercent: z.number().min(0).optional(),
  stoneCharge: z.number().min(0).optional(),
  huid: z.string().trim().min(2),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  sizeLabel: z.string().optional(),
  stock: z.number().int().min(0).optional(),
});

const toggleProductSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(['active', 'paused']),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid product payload.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const actor = await getAuthenticatedActor();
    if (!actor || (!hasPermission(actor.role, PERMISSIONS.MANAGE_OWN_PRODUCTS) && !hasPermission(actor.role, PERMISSIONS.MODERATE_PRODUCTS))) {
      return NextResponse.json({ ok: false, error: 'Unauthorized vendor or admin session required.' }, { status: 401 });
    }

    const db = createAdminClient() || (await createClient());
    if (!db) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const input = parsed.data;
    const { data: cat } = await db
      .from('categories')
      .select('id')
      .eq('slug', input.categorySlug)
      .maybeSingle();

    let vendorId = actor.vendorId;
    if (!vendorId) {
      const { data: firstVendor } = await db.from('vendors').select('id').limit(1).maybeSingle();
      vendorId = (firstVendor?.id as string) || null;
    }

    if (!vendorId) {
      return NextResponse.json({ ok: false, error: 'No registered vendor record found.' }, { status: 400 });
    }

    const { data: product, error } = await db
      .from('products')
      .insert({
        vendor_id: vendorId,
        category_id: cat?.id || null,
        title: input.title,
        slug: input.slug,
        metal_type: input.metalType,
        silver_purity: input.silverPurity || null,
        karat: input.karat,
        colour: input.colour,
        net_weight_g: input.netWeightG,
        stone_charge: input.stoneCharge || 0,
        wastage_percent: input.wastagePercent || 0,
        making_rule_type: 'percent',
        making_rule_value: input.makingRuleValue,
        huid: input.huid.toUpperCase(),
        is_demo: false,
        status: 'active',
        description: input.description || '',
      })
      .select('id')
      .single();

    if (error || !product) {
      return NextResponse.json({ ok: false, error: error?.message || 'Insert failed.' }, { status: 400 });
    }

    await db.from('product_media').insert({
      product_id: product.id,
      url: input.imageUrl || '/images/jewellery_gold_ring.jpg',
      kind: 'image',
      position: 0,
      alt_text: input.title,
    });

    await db.from('product_variants').insert({
      product_id: product.id,
      size: input.sizeLabel || 'Standard',
      stock: input.stock ?? 10,
      sku: `SS-${Date.now().toString().slice(-6)}`,
    });

    return NextResponse.json({ ok: true, mode: 'supabase', id: product.id });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = toggleProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid product status update.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const actor = await getAuthenticatedActor();
    if (!actor || (!hasPermission(actor.role, PERMISSIONS.MANAGE_OWN_PRODUCTS) && !hasPermission(actor.role, PERMISSIONS.MODERATE_PRODUCTS))) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const db = createAdminClient() || (await createClient());
    if (!db) return NextResponse.json({ ok: true, mode: 'local_fallback' });

    const dbStatus = parsed.data.status === 'paused' ? 'archived' : 'active';
    await db.from('products').update({ status: dbStatus }).eq('id', parsed.data.id);

    return NextResponse.json({ ok: true, mode: 'supabase' });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }
}
