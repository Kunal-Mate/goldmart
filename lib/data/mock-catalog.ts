import { Karat, calculateJewelleryPrice, PriceBreakdown } from '../pricing';

export interface ProductVariant {
  id: string;
  size: string;
  stock: number;
  sku: string;
}

export interface CatalogProduct {
  id: string;
  title: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  karat: Karat;
  colour: 'yellow' | 'rose' | 'white';
  netWeightG: number;
  stoneWeightG: number;
  stoneCharge: number;
  makingRuleType: 'percent' | 'per_gram';
  makingRuleValue: number;
  huid: string;
  isDemo: boolean;
  images: string[];
  description: string;
  variants: ProductVariant[];
  vendorName: string;
  vendorCity: string;
  isDealOfDay?: boolean;
  isBestSeller?: boolean;
}

export interface GoldRateItem {
  karat: Karat;
  ratePerG: number;
  updatedAt: string;
  change24h?: number;
}

export const MOCK_GOLD_RATES: Record<Karat, number> = {
  '24K': 12790.00,
  '22K': 11715.00,
  '18K': 9593.00, // Benchmark reference from 23 Nov 2026 Giva rate
  '14K': 7482.00,
  '9K': 4796.00,
};

export const MOCK_CATEGORIES = [
  { id: 'rings', name: 'Rings', slug: 'rings', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500', count: 6 },
  { id: 'earrings', name: 'Earrings', slug: 'earrings', image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=500', count: 5 },
  { id: 'pendants', name: 'Pendants', slug: 'pendants', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500', count: 4 },
  { id: 'mangalsutras', name: 'Mangalsutras', slug: 'mangalsutras', image: 'https://images.unsplash.com/photo-1611591475266-9e8c076236b2?w=500', count: 3 },
  { id: 'bangles-bracelets', name: 'Bangles & Bracelets', slug: 'bangles-bracelets', image: 'https://images.unsplash.com/photo-1611591475266-9e8c076236b2?w=500', count: 4 },
  { id: 'chains', name: 'Chains', slug: 'chains', image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=500', count: 4 },
  { id: 'nose-pins', name: 'Nose Pins', slug: 'nose-pins', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500', count: 4 },
];

export const MOCK_COLLECTIONS = [
  { id: 'deal-of-the-day', name: 'Deal of the Day', slug: 'deal-of-the-day', tag: 'Limited Time', desc: 'Curated 18K & 14K daily essentials with zero platform margin' },
  { id: 'wedding-edit', name: 'Wedding Edit', slug: 'wedding-edit', tag: 'Bridal & Groom', desc: 'Heritage-inspired filigree designs for haldi, sangeet and weddings' },
  { id: 'most-gifted', name: 'Most Gifted', slug: 'most-gifted', tag: 'Under ₹15,000', desc: 'Timeless lightweight gold presents that make every celebration shine' },
  { id: 'daily-wear', name: 'Pure Gold Daily Wear', slug: 'daily-wear', tag: 'Featherweight', desc: 'Comfortable minimalist gold for everyday luxury' },
];

export const MOCK_PRODUCTS: CatalogProduct[] = [
  {
    id: 'prod-01',
    title: 'Classic Solitaire Impression Ring (DEMO)',
    slug: 'demo-classic-solitaire-ring',
    categorySlug: 'rings',
    categoryName: 'Rings',
    karat: '18K',
    colour: 'yellow',
    netWeightG: 1.000,
    stoneWeightG: 0.050,
    stoneCharge: 0,
    makingRuleType: 'percent',
    makingRuleValue: 13.0,
    huid: 'HUID-9B2026A',
    isDemo: true,
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
      'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800',
    ],
    description: 'A classic 18K solid yellow gold band featuring a brilliant-cut center accent. Crafted in high-polish gold with BIS hallmarking.',
    variants: [
      { id: 'var-01-12', size: '12 (Indian)', stock: 8, sku: 'RNG-SOL-12' },
      { id: 'var-01-14', size: '14 (Indian)', stock: 12, sku: 'RNG-SOL-14' },
      { id: 'var-01-16', size: '16 (Indian)', stock: 5, sku: 'RNG-SOL-16' },
    ],
    vendorName: 'Zaveri & Sons Jewellers',
    vendorCity: 'Mumbai',
    isDealOfDay: true,
    isBestSeller: true,
  },
  {
    id: 'prod-02',
    title: 'Filigree Bloom 18K Band (DEMO)',
    slug: 'demo-filigree-bloom-band',
    categorySlug: 'rings',
    categoryName: 'Rings',
    karat: '18K',
    colour: 'yellow',
    netWeightG: 1.500,
    stoneWeightG: 0,
    stoneCharge: 0,
    makingRuleType: 'percent',
    makingRuleValue: 13.0,
    huid: 'HUID-9B2026B',
    isDemo: true,
    images: [
      'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800',
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
    ],
    description: 'Exquisite openwork filigree motifs inspired by classic royal heritage designs. 1.5 grams of hallmarked 18K yellow gold.',
    variants: [
      { id: 'var-02-12', size: '12 (Indian)', stock: 6, sku: 'RNG-FIL-12' },
      { id: 'var-02-14', size: '14 (Indian)', stock: 9, sku: 'RNG-FIL-14' },
    ],
    vendorName: 'Zaveri & Sons Jewellers',
    vendorCity: 'Mumbai',
    isDealOfDay: false,
    isBestSeller: true,
  },
  {
    id: 'prod-03',
    title: 'Petite Teardrop 18K Pendant (DEMO)',
    slug: 'demo-petite-teardrop-pendant',
    categorySlug: 'pendants',
    categoryName: 'Pendants',
    karat: '18K',
    colour: 'yellow',
    netWeightG: 0.950,
    stoneWeightG: 0,
    stoneCharge: 0,
    makingRuleType: 'percent',
    makingRuleValue: 13.0,
    huid: 'HUID-9B2026C',
    isDemo: true,
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
    ],
    description: 'An elegant droplet-shaped 18K gold pendant with satin and diamond-cut facets. Pairs seamlessly with fine everyday chains.',
    variants: [
      { id: 'var-03-std', size: 'Standard (Pendant only)', stock: 20, sku: 'PND-TDR-STD' },
    ],
    vendorName: 'Heritage Gold Crafts',
    vendorCity: 'Pune',
    isDealOfDay: true,
    isBestSeller: false,
  },
  {
    id: 'prod-04',
    title: 'Celestial Star 18K Studs (DEMO)',
    slug: 'demo-celestial-star-studs',
    categorySlug: 'earrings',
    categoryName: 'Earrings',
    karat: '18K',
    colour: 'rose',
    netWeightG: 1.100,
    stoneWeightG: 0,
    stoneCharge: 0,
    makingRuleType: 'percent',
    makingRuleValue: 13.0,
    huid: 'HUID-9B2026D',
    isDemo: true,
    images: [
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800',
    ],
    description: 'Delicate 18K rose gold celestial stars with comfortable screw-back posts. Ideal for first or second ear piercings.',
    variants: [
      { id: 'var-04-std', size: 'Pair (Screw Back)', stock: 15, sku: 'EAR-STR-RS' },
    ],
    vendorName: 'Heritage Gold Crafts',
    vendorCity: 'Pune',
    isDealOfDay: false,
    isBestSeller: true,
  },
  {
    id: 'prod-05',
    title: 'Infinity Knot Daily Mangalsutra (DEMO)',
    slug: 'demo-infinity-knot-mangalsutra',
    categorySlug: 'mangalsutras',
    categoryName: 'Mangalsutras',
    karat: '18K',
    colour: 'yellow',
    netWeightG: 1.400,
    stoneWeightG: 0.200,
    stoneCharge: 0,
    makingRuleType: 'percent',
    makingRuleValue: 13.0,
    huid: 'HUID-9B2026E',
    isDemo: true,
    images: [
      'https://images.unsplash.com/photo-1611591475266-9e8c076236b2?w=800',
      'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800',
    ],
    description: 'A contemporary take on sacred traditions: an infinity gold centerpiece accented with auspicious handcrafted black spinel beads.',
    variants: [
      { id: 'var-05-16', size: '16 Inch Chain', stock: 10, sku: 'MNG-INF-16' },
      { id: 'var-05-18', size: '18 Inch Chain', stock: 8, sku: 'MNG-INF-18' },
    ],
    vendorName: 'Malabar Regional Atelier',
    vendorCity: 'Bengaluru',
    isDealOfDay: true,
    isBestSeller: true,
  },
  {
    id: 'prod-06',
    title: 'Sleek Rope 14K Gold Chain (DEMO)',
    slug: 'demo-sleek-rope-chain',
    categorySlug: 'chains',
    categoryName: 'Chains',
    karat: '14K',
    colour: 'yellow',
    netWeightG: 1.600,
    stoneWeightG: 0,
    stoneCharge: 0,
    makingRuleType: 'percent',
    makingRuleValue: 13.0,
    huid: 'HUID-9B2026F',
    isDemo: true,
    images: [
      'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
    ],
    description: 'Durable 14K yellow gold rope link chain with a sturdy lobster clasp. Tangle-resistant and crafted for lifelong everyday wear.',
    variants: [
      { id: 'var-06-18', size: '18 Inch Length', stock: 25, sku: 'CHN-ROP-18' },
      { id: 'var-06-20', size: '20 Inch Length', stock: 15, sku: 'CHN-ROP-20' },
    ],
    vendorName: 'Zaveri & Sons Jewellers',
    vendorCity: 'Mumbai',
    isDealOfDay: false,
    isBestSeller: true,
  },
  {
    id: 'prod-07',
    title: 'Lotus Petal 18K Nose Pin (DEMO)',
    slug: 'demo-lotus-petal-nose-pin',
    categorySlug: 'nose-pins',
    categoryName: 'Nose Pins',
    karat: '18K',
    colour: 'yellow',
    netWeightG: 0.800,
    stoneWeightG: 0,
    stoneCharge: 0,
    makingRuleType: 'percent',
    makingRuleValue: 13.0,
    huid: 'HUID-9B2026G',
    isDemo: true,
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800',
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800',
    ],
    description: 'An entry-level featherweight nose pin modeled in an auspicious blooming lotus silhouette. 0.8g of pure 18K yellow gold.',
    variants: [
      { id: 'var-07-wire', size: 'Traditional Wire Screw', stock: 35, sku: 'NOS-LOT-WR' },
    ],
    vendorName: 'Heritage Gold Crafts',
    vendorCity: 'Pune',
    isDealOfDay: true,
    isBestSeller: false,
  },
  {
    id: 'prod-08',
    title: 'Featherweight 18K Stackable Bangle (DEMO)',
    slug: 'demo-featherweight-stackable-bangle',
    categorySlug: 'bangles-bracelets',
    categoryName: 'Bangles & Bracelets',
    karat: '18K',
    colour: 'yellow',
    netWeightG: 1.550,
    stoneWeightG: 0,
    stoneCharge: 0,
    makingRuleType: 'percent',
    makingRuleValue: 13.0,
    huid: 'HUID-9B2026H',
    isDemo: true,
    images: [
      'https://images.unsplash.com/photo-1611591475266-9e8c076236b2?w=800',
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
    ],
    description: 'A whisper-thin stackable solid gold bangle with fine geometric diamond-cut engravings that catch the light from every angle.',
    variants: [
      { id: 'var-08-24', size: '2.4 (Small/Medium)', stock: 8, sku: 'BNG-STK-24' },
      { id: 'var-08-26', size: '2.6 (Medium/Large)', stock: 12, sku: 'BNG-STK-26' },
    ],
    vendorName: 'Malabar Regional Atelier',
    vendorCity: 'Bengaluru',
    isDealOfDay: false,
    isBestSeller: true,
  },
  // Generate additional products 09 to 30 to satisfy full 30 Bentex-style sample items
  ...Array.from({ length: 22 }, (_, idx) => {
    const num = idx + 9;
    const catMap = [
      { slug: 'rings', name: 'Rings' },
      { slug: 'earrings', name: 'Earrings' },
      { slug: 'pendants', name: 'Pendants' },
      { slug: 'mangalsutras', name: 'Mangalsutras' },
      { slug: 'bangles-bracelets', name: 'Bangles & Bracelets' },
      { slug: 'chains', name: 'Chains' },
      { slug: 'nose-pins', name: 'Nose Pins' },
    ];
    const cat = catMap[num % catMap.length];
    const weight = Number((0.85 + (num * 0.14)).toFixed(3));
    const karat: Karat = num % 4 === 0 ? '14K' : '18K';
    const colour: 'yellow' | 'rose' | 'white' = num % 5 === 0 ? 'rose' : num % 5 === 1 ? 'white' : 'yellow';
    const vendors = [
      { name: 'Zaveri & Sons Jewellers', city: 'Mumbai' },
      { name: 'Heritage Gold Crafts', city: 'Pune' },
      { name: 'Malabar Regional Atelier', city: 'Bengaluru' },
    ];
    const vendor = vendors[num % vendors.length];

    return {
      id: `prod-${num < 10 ? '0' + num : num}`,
      title: `Bentex-Style Gold Design #${num} (${karat}) (DEMO)`,
      slug: `demo-bentex-gold-design-${num}`,
      categorySlug: cat.slug,
      categoryName: cat.name,
      karat,
      colour,
      netWeightG: weight,
      stoneWeightG: 0,
      stoneCharge: 0,
      makingRuleType: 'percent' as const,
      makingRuleValue: 13.0,
      huid: `HUID-9B2026-${num}`,
      isDemo: true,
      images: [
        num % 2 === 0
          ? 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800'
          : 'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800',
        'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800',
      ],
      description: `Artisan demo gold jewellery piece styled with intricate traditional Indian gold motifs. Net gold weight approx ${weight}g with complete hallmarking credentials.`,
      variants: [
        { id: `var-${num}-std`, size: 'Standard Adjustable', stock: 10 + (num % 5), sku: `SKU-${num}-STD` },
      ],
      vendorName: vendor.name,
      vendorCity: vendor.city,
      isDealOfDay: num % 5 === 0,
      isBestSeller: num % 3 === 0,
    };
  }),
];

/**
 * Computes price breakdown for any product based on current live rate
 */
export function getProductComputedPrice(
  product: CatalogProduct,
  liveRates: Record<Karat, number> = MOCK_GOLD_RATES,
  makingPct: number = 13
): PriceBreakdown {
  const ratePerGram = liveRates[product.karat];
  return calculateJewelleryPrice(
    ratePerGram,
    product.netWeightG,
    product.karat,
    { makingChargePercent: makingPct, gstGoldPercent: 3, gstMakingPercent: 5 },
    [
      { id: 'hallmark', name: 'BIS Hallmark & HUID', amount: 45 },
    ]
  );
}
