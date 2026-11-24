import { createClient, createAdminClient, isSupabaseConfigured, isSupabaseAdminConfigured } from './server';
import { UserRole } from '../rbac';
import { Karat } from '../pricing';
import { SilverPurity, CatalogProduct } from '../data/mock-catalog';

export interface ServerActor {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  phone: string | null;
  city: string | null;
  vendorId: string | null;
}

export async function getAuthenticatedActor(): Promise<ServerActor | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    if (!supabase) return null;
    const { data: authData, error } = await supabase.auth.getUser();
    if (error || !authData.user) return null;

    const db = isSupabaseAdminConfigured() ? createAdminClient() : supabase;
    if (!db) return null;

    const { data: profile } = await db
      .from('profiles')
      .select('id, role, full_name, phone, email, city, vendor_id')
      .eq('id', authData.user.id)
      .maybeSingle();

    const meta = (authData.user.user_metadata || {}) as Record<string, unknown>;
    return {
      id: authData.user.id,
      email: authData.user.email || (profile?.email as string) || '',
      role: ((profile?.role as UserRole) || (meta.role as UserRole) || 'customer') as UserRole,
      fullName:
        (profile?.full_name as string) ||
        (meta.full_name as string) ||
        authData.user.email?.split('@')[0] ||
        'User',
      phone: (profile?.phone as string) || (meta.phone as string) || null,
      city: (profile?.city as string) || (meta.city as string) || 'Mumbai',
      vendorId: (profile?.vendor_id as string) || null,
    };
  } catch {
    return null;
  }
}

export function getWriteClient() {
  if (isSupabaseAdminConfigured()) {
    return createAdminClient();
  }
  return null;
}

export async function fetchLiveMarketplaceSnapshot() {
  if (!isSupabaseConfigured()) {
    return { configured: false as const };
  }

  const db = isSupabaseAdminConfigured() ? createAdminClient() : await createClient();
  if (!db) {
    return { configured: false as const };
  }

  const [
    goldRes,
    silverRes,
    rulesRes,
    paramsRes,
    vendorsRes,
    categoriesRes,
    productsRes,
    ordersRes,
    rfqsRes,
    auditRes,
  ] = await Promise.all([
    db.from('gold_rates').select('*').order('fetched_at', { ascending: false }).limit(25),
    db.from('silver_rates').select('*').order('fetched_at', { ascending: false }).limit(10),
    db.from('price_rules').select('*'),
    db.from('dynamic_pricing_parameters').select('*').order('created_at', { ascending: true }),
    db.from('vendors').select('*').order('created_at', { ascending: false }),
    db.from('categories').select('*'),
    db
      .from('products')
      .select('*, product_media(*), product_variants(*)')
      .order('created_at', { ascending: false }),
    db.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
    db.from('rfq_inquiries').select('*').order('created_at', { ascending: false }).limit(100),
    db.from('audit_log').select('*').order('created_at', { ascending: false }).limit(60),
  ]);

  // Gold rates map (latest per karat)
  const goldRates: Partial<Record<Karat, number>> = {};
  let latestTimestamp: string | null = null;
  if (goldRes.data) {
    for (const row of goldRes.data) {
      const k = row.karat as Karat;
      if (goldRates[k] === undefined) {
        goldRates[k] = Number(row.rate_per_g);
      }
      if (!latestTimestamp && row.fetched_at) {
        latestTimestamp = row.fetched_at as string;
      }
    }
  }

  // Silver rates map
  const silverRates: Partial<Record<SilverPurity, number>> = {};
  if (silverRes.data) {
    for (const row of silverRes.data) {
      const p = row.purity as SilverPurity;
      if (silverRates[p] === undefined) {
        silverRates[p] = Number(row.rate_per_g);
      }
    }
  }

  // Price rules
  const priceRulesMap: Record<string, unknown> = {};
  if (rulesRes.data) {
    for (const r of rulesRes.data) {
      priceRulesMap[r.key as string] = r.value;
    }
  }

  const vendorById = new Map<string, { name: string; city: string }>();
  const vendors = (vendorsRes.data || []).map((v) => {
    const city = (v.city as string) || 'Mumbai';
    vendorById.set(v.id as string, { name: v.business_name as string, city });
    return {
      id: v.id as string,
      name: v.business_name as string,
      city,
      gstin: (v.gstin as string) || '',
      pan: (v.pan as string) || '',
      bisLicense: (v.bis_license_number as string) || '',
      email: (v.email as string) || '',
      phone: (v.phone as string) || '',
      status: v.status as 'approved' | 'pending' | 'rejected' | 'changes_requested' | 'suspended',
      itemsListed: (productsRes.data || []).filter((p) => p.vendor_id === v.id).length,
      rating: Number(v.rating ?? 4.8),
      commissionPercent: Number(v.commission_rate_override ?? 10),
      totalSalesINR: Number(v.total_sales_inr ?? 0),
      reviewNote: (v.review_note as string) || undefined,
      appliedDate: new Date(v.created_at as string).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
  });

  const categoryById = new Map<string, { slug: string; name: string }>();
  for (const c of categoriesRes.data || []) {
    categoryById.set(c.id as string, { slug: c.slug as string, name: c.name as string });
  }

  const products: CatalogProduct[] = (productsRes.data || []).map((p) => {
    const cat = categoryById.get(p.category_id as string) || { slug: 'rings', name: 'Rings' };
    const vendor = vendorById.get(p.vendor_id as string) || {
      name: 'Verified Suwarna Jeweller',
      city: 'Mumbai',
    };
    const mediaList = Array.isArray(p.product_media)
      ? [...(p.product_media as Record<string, unknown>[])]
          .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0))
          .map((m) => m.url as string)
      : [];
    const variantsList = Array.isArray(p.product_variants)
      ? (p.product_variants as Record<string, unknown>[]).map((v) => ({
          id: v.id as string,
          size: (v.size as string) || 'Standard',
          stock: Number(v.stock ?? 10),
          sku: (v.sku as string) || '',
        }))
      : [];

    return {
      id: p.id as string,
      title: p.title as string,
      slug: p.slug as string,
      categorySlug: cat.slug,
      categoryName: cat.name,
      metalType: (p.metal_type as 'gold' | 'silver') || 'gold',
      silverPurity: (p.silver_purity as SilverPurity) || undefined,
      karat: (p.karat as Karat) || '18K',
      colour: (p.colour as 'yellow' | 'rose' | 'white') || 'yellow',
      netWeightG: Number(p.net_weight_g),
      stoneWeightG: Number(p.stone_weight_g ?? 0),
      stoneCharge: Number(p.stone_charge ?? 0),
      wastagePercent: Number(p.wastage_percent ?? 0),
      makingRuleType: (p.making_rule_type as 'percent' | 'per_gram') || 'percent',
      makingRuleValue: Number(p.making_rule_value ?? 13),
      huid: (p.huid as string) || 'HUID-BIS',
      isDemo: Boolean(p.is_demo),
      images:
        mediaList.length > 0
          ? mediaList
          : ['/images/jewellery_gold_ring.jpg', '/images/hero_giva_gold_campaign.jpg'],
      description: (p.description as string) || '',
      variants:
        variantsList.length > 0
          ? variantsList
          : [{ id: `var-${p.id}`, size: 'Standard', stock: 10, sku: `SS-${p.id}` }],
      vendorId: p.vendor_id as string,
      vendorName: vendor.name,
      vendorCity: vendor.city,
      status: p.status === 'archived' ? 'paused' : p.status === 'pending_approval' ? 'pending' : 'active',
      isDealOfDay: Boolean(p.is_deal_of_day),
      isBestSeller: Boolean(p.is_best_seller),
    };
  });

  const pricingParameters = (paramsRes.data || []).map((param) => ({
    id: (param.slug_id as string) || (param.id as string),
    name: param.name as string,
    description: (param.description as string) || '',
    calculationType: param.calculation_type as 'flat' | 'percent_gold' | 'percent_making' | 'per_gram',
    value: Number(param.value),
    appliesToKarat: (param.applies_to_karat as 'ALL' | Karat) || 'ALL',
    isActive: Boolean(param.is_active),
    isMandatory: Boolean(param.is_mandatory),
    createdAt: param.created_at as string,
    createdBy: (param.created_by_name as string) || 'Super Admin',
  }));

  const orders = (ordersRes.data || []).map((o) => ({
    id: o.order_number as string,
    customer: (o.customer_name as string) || 'Customer',
    customerEmail: (o.customer_email as string) || undefined,
    city: (o.customer_city as string) || 'Mumbai',
    productTitle: (o.product_title as string) || 'Hallmarked Jewellery Order',
    vendorName: (o.vendor_name as string) || 'Zaveri & Sons Jewellers',
    karat: ((o.karat as Karat) || '18K') as Karat,
    declaredWeightG: Number(o.declared_weight_g),
    actualWeightG: o.actual_weight_g !== null && o.actual_weight_g !== undefined ? Number(o.actual_weight_g) : null,
    totalAmount: Number(o.total_amount),
    commissionAmount: Number(o.commission_amount ?? 0),
    status: (o.purity_status as 'pending_dispatch' | 'awaiting_agent_check' | 'purity_verified') || 'pending_dispatch',
    lifecycleStage: (o.lifecycle_stage as
      | 'confirmed'
      | 'vendor_accepted'
      | 'packing'
      | 'shipped'
      | 'delivered'
      | 'return_requested'
      | 'refunded') || 'confirmed',
    settlementStatus: (o.settlement_status as 'pending' | 'approved' | 'paid') || 'pending',
    refundAmount: Number(o.refund_weight_variance ?? 0),
    refundStatus: (o.refund_status as 'pending' | 'processed' | 'not_applicable') || 'pending',
    returnReason: (o.return_reason as string) || undefined,
    huid: (o.huid as string) || 'HUID-BIS',
    agent: (o.agent_name as string) || 'Pending dispatch',
    time: new Date(o.created_at as string).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' IST',
  }));

  const rfqs = (rfqsRes.data || []).map((r) => ({
    id: (r.inquiry_code as string) || (r.id as string),
    buyerName: r.buyer_name as string,
    buyerPhone: r.buyer_phone as string,
    buyerCity: r.buyer_city as string,
    productId: (r.product_id as string) || undefined,
    productTitle: r.product_title as string,
    vendorId: (r.vendor_id as string) || 'v-01',
    vendorName: r.vendor_name as string,
    karat: (r.karat as Karat) || '18K',
    desiredWeightG: Number(r.desired_weight_g),
    quantity: Number(r.quantity),
    budgetINR: Number(r.budget_inr),
    notes: (r.notes as string) || '',
    status: r.status as 'open' | 'quoted' | 'closed',
    quotedAmountINR: r.quoted_amount_inr !== null && r.quoted_amount_inr !== undefined ? Number(r.quoted_amount_inr) : undefined,
    vendorReply: (r.vendor_reply as string) || undefined,
    createdAt: r.created_at as string,
  }));

  const auditLog = (auditRes.data || []).map((a) => {
    const afterObj = (a.after && typeof a.after === 'object' ? a.after : {}) as Record<string, unknown>;
    return {
      id: a.id as string,
      actorName: (afterObj.actorName as string) || 'System Operator',
      actorRole: ((afterObj.actorRole as UserRole) || 'admin') as UserRole,
      action: a.action as string,
      target: (a.target_id as string) || (a.target_table as string),
      details: (afterObj.details as string) || JSON.stringify(afterObj),
      timestamp: a.created_at as string,
    };
  });

  return {
    configured: true as const,
    goldRates: Object.keys(goldRates).length > 0 ? goldRates : null,
    silverRates: Object.keys(silverRates).length > 0 ? silverRates : null,
    rateUpdatedAt: latestTimestamp
      ? new Date(latestTimestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST'
      : null,
    priceRules: Object.keys(priceRulesMap).length > 0
      ? {
          makingChargePercent: Number(priceRulesMap.default_making_pct ?? 13),
          minMakingPercent: Number(priceRulesMap.min_making_pct ?? 8),
          maxMakingPercent: Number(priceRulesMap.max_making_pct ?? 25),
          gstGoldPercent: Number(priceRulesMap.gst_gold ?? 3),
          gstMakingPercent: Number(priceRulesMap.gst_making ?? 5),
          vendorCommissionPercent: Number(priceRulesMap.vendor_commission_pct ?? 10),
          isAlternative18Gst: Boolean(priceRulesMap.alternative_gst_18_comparison === true),
        }
      : null,
    pricingParameters: pricingParameters.length > 0 ? pricingParameters : null,
    vendors: vendors.length > 0 ? vendors : null,
    products: products.length > 0 ? products : null,
    orders: orders.length > 0 ? orders : null,
    rfqs: rfqs.length > 0 ? rfqs : null,
    auditLog: auditLog.length > 0 ? auditLog : null,
  };
}
