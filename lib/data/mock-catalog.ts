import { Karat, calculateJewelleryPrice, PriceBreakdown } from '../pricing';

export interface ProductVariant {
  id: string;
  size: string;
  stock: number;
  sku: string;
}

export type MetalType = 'gold' | 'silver';
export type SilverPurity = '999' | '925';

export interface CatalogProduct {
  id: string;
  title: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  metalType?: MetalType;
  silverPurity?: SilverPurity;
  karat: Karat;
  colour: 'yellow' | 'rose' | 'white';
  netWeightG: number;
  stoneWeightG: number;
  stoneCharge: number;
  wastagePercent?: number;
  makingRuleType: 'percent' | 'per_gram' | 'fixed';
  makingRuleValue: number;
  huid: string;
  isDemo: boolean;
  images: string[];
  description: string;
  variants: ProductVariant[];
  vendorId?: string;
  vendorName: string;
  vendorCity: string;
  status?: 'active' | 'paused' | 'pending';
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
  '18K': 9593.00,
  '14K': 7482.00,
  '9K': 4796.00,
};

export const MOCK_SILVER_RATES: Record<SilverPurity, number> = {
  '999': 98.50,
  '925': 91.20,
};

export const MOCK_CATEGORIES = [
  { id: 'rings', name: 'Rings', slug: 'rings', image: '/images/jewellery_gold_ring.jpg', count: 6 },
  { id: 'earrings', name: 'Earrings', slug: 'earrings', image: '/images/jewellery_gold_earrings.jpg', count: 5 },
  { id: 'pendants', name: 'Pendants', slug: 'pendants', image: '/images/jewellery_gold_pendant.jpg', count: 4 },
  { id: 'mangalsutras', name: 'Mangalsutras', slug: 'mangalsutras', image: '/images/jewellery_gold_mangalsutra.jpg', count: 3 },
  { id: 'bangles-bracelets', name: 'Bangles & Bracelets', slug: 'bangles-bracelets', image: '/images/jewellery_gold_mangalsutra.jpg', count: 4 },
  { id: 'chains', name: 'Chains', slug: 'chains', image: '/images/jewellery_gold_chain.jpg', count: 4 },
  { id: 'silver', name: 'Silver Jewellery', slug: 'silver', image: '/images/jewellery_gold_pendant.jpg', count: 2 },
  { id: 'coins', name: 'Coins & Bars', slug: 'coins', image: '/images/hero_giva_gold_campaign.jpg', count: 2 },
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
    title: 'Classic Solitaire Impression Ring',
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
      '/images/jewellery_gold_ring.jpg',
      '/images/hero_giva_gold_campaign.jpg',
    ],
    description: 'A classic 18K solid yellow gold band featuring a brilliant-cut center accent. Crafted in high-polish gold with BIS hallmarking.',
    variants: [
      { id: 'var-01-12', size: '12 (Indian)', stock: 8, sku: 'RNG-SOL-12' },
      { id: 'var-01-14', size: '14 (Indian)', stock: 12, sku: 'RNG-SOL-14' },
      { id: 'var-01-16', size: '16 (Indian)', stock: 5, sku: 'RNG-SOL-16' },
    ],
    vendorId: 'v-01',
    vendorName: 'Zaveri & Sons Jewellers',
    vendorCity: 'Mumbai',
    status: 'active',
    isDealOfDay: true,
    isBestSeller: true,
  },
  {
    id: 'prod-02',
    title: 'Filigree Bloom 18K Band',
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
      '/images/jewellery_gold_ring.jpg',
      '/images/jewellery_gold_pendant.jpg',
    ],
    description: 'Exquisite openwork filigree motifs inspired by classic royal heritage designs. 1.5 grams of hallmarked 18K yellow gold.',
    variants: [
      { id: 'var-02-12', size: '12 (Indian)', stock: 6, sku: 'RNG-FIL-12' },
      { id: 'var-02-14', size: '14 (Indian)', stock: 9, sku: 'RNG-FIL-14' },
    ],
    vendorId: 'v-01',
    vendorName: 'Zaveri & Sons Jewellers',
    vendorCity: 'Mumbai',
    status: 'active',
    isDealOfDay: false,
    isBestSeller: true,
  },
  {
    id: 'prod-03',
    title: 'Petite Teardrop 18K Pendant',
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
      '/images/jewellery_gold_pendant.jpg',
      '/images/hero_giva_gold_campaign.jpg',
    ],
    description: 'An elegant droplet-shaped 18K gold pendant with satin and diamond-cut facets. Pairs seamlessly with fine everyday chains.',
    variants: [
      { id: 'var-03-std', size: 'Standard (Pendant only)', stock: 20, sku: 'PND-TDR-STD' },
    ],
    vendorId: 'v-02',
    vendorName: 'Heritage Gold Crafts',
    vendorCity: 'Pune',
    status: 'active',
    isDealOfDay: true,
    isBestSeller: false,
  },
  {
    id: 'prod-04',
    title: 'Celestial Star 18K Rose Studs',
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
      '/images/jewellery_gold_earrings.jpg',
      '/images/jewellery_gold_pendant.jpg',
    ],
    description: 'Delicate 18K rose gold celestial stars with comfortable screw-back posts. Ideal for first or second ear piercings.',
    variants: [
      { id: 'var-04-std', size: 'Pair (Screw Back)', stock: 15, sku: 'EAR-STR-RS' },
    ],
    vendorId: 'v-02',
    vendorName: 'Heritage Gold Crafts',
    vendorCity: 'Pune',
    status: 'active',
    isDealOfDay: false,
    isBestSeller: true,
  },
  {
    id: 'prod-05',
    title: 'Infinity Knot Daily Mangalsutra',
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
      '/images/jewellery_gold_mangalsutra.jpg',
      '/images/hero_giva_gold_campaign.jpg',
    ],
    description: 'A contemporary take on sacred traditions: an infinity gold centerpiece accented with auspicious handcrafted black spinel beads.',
    variants: [
      { id: 'var-05-16', size: '16 Inch Chain', stock: 10, sku: 'MNG-INF-16' },
      { id: 'var-05-18', size: '18 Inch Chain', stock: 8, sku: 'MNG-INF-18' },
    ],
    vendorId: 'v-03',
    vendorName: 'Malabar Regional Atelier',
    vendorCity: 'Bengaluru',
    status: 'active',
    isDealOfDay: true,
    isBestSeller: true,
  },
  {
    id: 'prod-06',
    title: 'Sleek Rope 14K Gold Chain',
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
      '/images/jewellery_gold_chain.jpg',
      '/images/jewellery_gold_pendant.jpg',
    ],
    description: 'Durable 14K yellow gold rope link chain with a sturdy lobster clasp. Tangle-resistant and crafted for lifelong everyday wear.',
    variants: [
      { id: 'var-06-18', size: '18 Inch Length', stock: 25, sku: 'CHN-ROP-18' },
      { id: 'var-06-20', size: '20 Inch Length', stock: 15, sku: 'CHN-ROP-20' },
    ],
    vendorId: 'v-01',
    vendorName: 'Zaveri & Sons Jewellers',
    vendorCity: 'Mumbai',
    status: 'active',
    isDealOfDay: false,
    isBestSeller: true,
  },
  {
    id: 'prod-07',
    title: 'Lotus Petal 18K Nose Pin',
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
      '/images/jewellery_gold_chain.jpg',
      '/images/jewellery_gold_earrings.jpg',
    ],
    description: 'An entry-level featherweight nose pin modeled in an auspicious blooming lotus silhouette. 0.8g of pure 18K yellow gold.',
    variants: [
      { id: 'var-07-wire', size: 'Traditional Wire Screw', stock: 35, sku: 'NOS-LOT-WR' },
    ],
    vendorId: 'v-02',
    vendorName: 'Heritage Gold Crafts',
    vendorCity: 'Pune',
    status: 'active',
    isDealOfDay: true,
    isBestSeller: false,
  },
  {
    id: 'prod-08',
    title: 'Featherweight 18K Stackable Bangle',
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
      '/images/jewellery_gold_mangalsutra.jpg',
      '/images/hero_giva_gold_campaign.jpg',
    ],
    description: 'A whisper-thin stackable solid gold bangle with fine geometric diamond-cut engravings that catch the light from every angle.',
    variants: [
      { id: 'var-08-24', size: '2.4 (Small/Medium)', stock: 8, sku: 'BNG-STK-24' },
      { id: 'var-08-26', size: '2.6 (Medium/Large)', stock: 12, sku: 'BNG-STK-26' },
    ],
    vendorId: 'v-03',
    vendorName: 'Malabar Regional Atelier',
    vendorCity: 'Bengaluru',
    status: 'active',
    isDealOfDay: false,
    isBestSeller: true,
  },
  ...Array.from({ length: 22 }, (_, idx) => {
    const num = idx + 9;
    const catMap = [
      { slug: 'rings', name: 'Rings', img: '/images/jewellery_gold_ring.jpg' },
      { slug: 'earrings', name: 'Earrings', img: '/images/jewellery_gold_earrings.jpg' },
      { slug: 'pendants', name: 'Pendants', img: '/images/jewellery_gold_pendant.jpg' },
      { slug: 'mangalsutras', name: 'Mangalsutras', img: '/images/jewellery_gold_mangalsutra.jpg' },
      { slug: 'bangles-bracelets', name: 'Bangles & Bracelets', img: '/images/jewellery_gold_mangalsutra.jpg' },
      { slug: 'chains', name: 'Chains', img: '/images/jewellery_gold_chain.jpg' },
      { slug: 'nose-pins', name: 'Nose Pins', img: '/images/jewellery_gold_chain.jpg' },
    ];
    const cat = catMap[num % catMap.length];
    const weight = Number((0.85 + (num * 0.14)).toFixed(3));
    const karat: Karat = num % 4 === 0 ? '14K' : '18K';
    const colour: 'yellow' | 'rose' | 'white' = num % 5 === 0 ? 'rose' : num % 5 === 1 ? 'white' : 'yellow';
    const vendors = [
      { id: 'v-01', name: 'Zaveri & Sons Jewellers', city: 'Mumbai' },
      { id: 'v-02', name: 'Heritage Gold Crafts', city: 'Pune' },
      { id: 'v-03', name: 'Malabar Regional Atelier', city: 'Bengaluru' },
    ];
    const vendor = vendors[num % vendors.length];

    return {
      id: `prod-${num < 10 ? '0' + num : num}`,
      title: `Artisan Heritage ${cat.name.replace(/s$/, '')} #${num}`,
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
        cat.img,
        '/images/hero_giva_gold_campaign.jpg',
      ],
      description: `Artisan gold jewellery piece styled with intricate contemporary Indian gold motifs. Net gold weight approx ${weight}g with complete BIS hallmarking credentials.`,
      variants: [
        { id: `var-${num}-std`, size: 'Standard Adjustable', stock: 10 + (num % 5), sku: `SKU-${num}-STD` },
      ],
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorCity: vendor.city,
      status: 'active' as const,
      isDealOfDay: num % 5 === 0,
      isBestSeller: num % 3 === 0,
    };
  }),
  {
    id: 'prod-31',
    title: '24K Pure Mint Gold Coin (2g)',
    slug: 'suwarna-24k-mint-gold-coin-2g',
    categorySlug: 'coins',
    categoryName: 'Coins & Bars',
    metalType: 'gold',
    karat: '24K',
    colour: 'yellow',
    netWeightG: 2.000,
    stoneWeightG: 0,
    stoneCharge: 0,
    makingRuleType: 'percent',
    makingRuleValue: 4.0,
    huid: 'HUID-24K-COIN2G',
    isDemo: false,
    images: ['/images/hero_giva_gold_campaign.jpg', '/images/jewellery_gold_ring.jpg'],
    description: '999.9 purity 24K sovereign gold bullion coin sealed in tamper-evident CertiCard packaging with assay guarantee.',
    variants: [{ id: 'var-31-2g', size: '2g Tamper-Proof Assay Card', stock: 40, sku: 'COIN-24K-2G' }],
    vendorId: 'v-01',
    vendorName: 'Zaveri & Sons Jewellers',
    vendorCity: 'Mumbai',
    status: 'active',
    isDealOfDay: true,
    isBestSeller: true,
  },
  {
    id: 'prod-32',
    title: '999 Fine Silver Lakshmi Bullion Coin (20g)',
    slug: 'demo-silver-lakshmi-coin',
    categorySlug: 'coins',
    categoryName: 'Coins & Bars',
    metalType: 'silver',
    silverPurity: '999',
    karat: '24K',
    colour: 'white',
    netWeightG: 20.000,
    stoneWeightG: 0,
    stoneCharge: 0,
    makingRuleType: 'percent',
    makingRuleValue: 8.0,
    huid: 'SIL-999-20G-01',
    isDemo: false,
    images: ['/images/jewellery_gold_pendant.jpg', '/images/hero_giva_gold_campaign.jpg'],
    description: 'Pure 999 fine silver auspicious coin minted for festive gifting, corporate bullion orders, and auspicious occasions.',
    variants: [{ id: 'var-32-20g', size: '20g Velvet Capsule', stock: 85, sku: 'SIL-COIN-20G' }],
    vendorId: 'v-02',
    vendorName: 'Heritage Gold Crafts',
    vendorCity: 'Pune',
    status: 'active',
    isDealOfDay: false,
    isBestSeller: true,
  },
  {
    id: 'prod-33',
    title: '925 Sterling Silver Rose Dewdrop Set',
    slug: 'suwarna-925-silver-dewdrop-set',
    categorySlug: 'silver',
    categoryName: 'Silver Jewellery',
    metalType: 'silver',
    silverPurity: '925',
    karat: '18K',
    colour: 'rose',
    netWeightG: 14.500,
    stoneWeightG: 0.400,
    stoneCharge: 450,
    makingRuleType: 'percent',
    makingRuleValue: 18.0,
    huid: 'SIL-925-SET-02',
    isDemo: false,
    images: ['/images/jewellery_gold_earrings.jpg', '/images/jewellery_gold_pendant.jpg'],
    description: 'Hallmarked 925 sterling silver pendant and stud set with rhodium anti-tarnish finish and rose-gold vermeil.',
    variants: [{ id: 'var-33-std', size: 'Pendant + Studs Pair', stock: 30, sku: 'SIL-925-DEW' }],
    vendorId: 'v-03',
    vendorName: 'Malabar Regional Atelier',
    vendorCity: 'Bengaluru',
    status: 'active',
    isDealOfDay: true,
    isBestSeller: false,
  },
];

export function getProductComputedPrice(
  product: CatalogProduct,
  liveRates: Record<Karat, number> = MOCK_GOLD_RATES,
  makingPct: number = 13,
  silverRates: Record<SilverPurity, number> = MOCK_SILVER_RATES
): PriceBreakdown {
  const ratePerGram =
    product.metalType === 'silver'
      ? silverRates[product.silverPurity || '999']
      : liveRates[product.karat];
  return calculateJewelleryPrice(
    ratePerGram,
    product.netWeightG,
    product.karat,
    { makingChargePercent: makingPct, gstGoldPercent: 3, gstMakingPercent: 5 },
    [{ id: 'hallmark', name: 'BIS Hallmark & HUID', amount: 45 }]
  );
}
