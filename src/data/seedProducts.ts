import type { Product } from '../types';

const HIDDEN_SEEDS_STORAGE_KEY = 'marko_hidden_seed_ids_v1';

export function getHiddenSeedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(HIDDEN_SEEDS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return new Set(parsed.map(String));
      }
    }
  } catch {
    // Ignore storage errors
  }
  return new Set();
}

export function hideSeedProduct(id: string): void {
  const current = getHiddenSeedIds();
  current.add(id);
  try {
    localStorage.setItem(
      HIDDEN_SEEDS_STORAGE_KEY,
      JSON.stringify(Array.from(current))
    );
  } catch {
    // Ignore storage errors
  }
}

export const HERO_LOOKBOOK_SLIDES = [
  {
    url: '/images/catalog/utility-overshirt-set.jpg',
    caption: 'Kampala Editorial — Utility Overshirt & Straight Denim',
  },
  {
    url: '/images/catalog/casual-button-shirts.jpg',
    caption: 'Everyday Craft — Relaxed Cotton & Linen Shirts',
  },
  {
    url: '/images/catalog/waffle-knit-polos.jpg',
    caption: 'Breathable Texture — Waffle Knit Polo Collection',
  },
  {
    url: '/images/catalog/essentials-fleece-set.jpg',
    caption: 'Modern Ease — Collared Fleece & Jogger Sets',
  },
];

export const GLIDE_LOOKBOOK_IMAGE = '/images/catalog/utility-overshirt-set.jpg';

export const BRAND_STORY_IMAGE = '/images/catalog/casual-button-shirts.jpg';

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'seed-top-1',
    title: 'Olive Twill Utility Overshirt',
    price: 145000,
    category: 'Shirts & Tops',
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Structured heavyweight cotton-twill overshirt with twin button-flap chest pockets and side welt pockets. Designed for effortless layering over crisp crew tees.',
    image_url: '/images/catalog/utility-overshirt-set.jpg',
    created_at: '2026-10-01T10:00:00Z',
  },
  {
    id: 'seed-top-2',
    title: 'Textured Waffle Knit Polo',
    price: 85000,
    category: 'Shirts & Tops',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description:
      'Breathable open-weave waffle knit polo shirt with a clean two-button placket and side-slit hem. Keeps you cool and sharp from casual Fridays to weekend outings.',
    image_url: '/images/catalog/waffle-knit-polos.jpg',
    created_at: '2026-10-02T10:00:00Z',
  },
  {
    id: 'seed-top-3',
    title: 'Relaxed Cotton-Linen Button-Down',
    price: 95000,
    category: 'Shirts & Tops',
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Long-sleeve casual button-down crafted from soft, breathable cotton-linen blend in timeless solid and striped tones. Tailored for a relaxed yet refined drape.',
    image_url: '/images/catalog/casual-button-shirts.jpg',
    created_at: '2026-10-03T10:00:00Z',
  },
  {
    id: 'seed-top-4',
    title: 'Essentials Collared Fleece Pullover Set',
    price: 165000,
    category: 'Shirts & Tops',
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Heavyweight brushed-fleece rugby-collar pullover paired with matching relaxed joggers. Clean contrast collar detailing for elevated everyday comfort.',
    image_url: '/images/catalog/essentials-fleece-set.jpg',
    created_at: '2026-10-04T10:00:00Z',
  },
  {
    id: 'seed-bottom-1',
    title: 'Tailored Pleated Chino Trousers',
    price: 115000,
    category: 'Denim & Trousers',
    sizes: ['30', '32', '34', '36'],
    description:
      'Smart-casual tapered trousers with a crisp front crease, slanted side pockets, and stretch-cotton comfort. Pairs effortlessly with polos or button-downs.',
    image_url: '/images/catalog/pleated-casual-trousers.jpg',
    created_at: '2026-10-05T10:00:00Z',
  },
  {
    id: 'seed-bottom-2',
    title: 'Heritage Wash Denim Jeans',
    price: 110000,
    category: 'Denim & Trousers',
    sizes: ['30', '32', '34', '36', '38'],
    description:
      'Durable mid-weight denim available in washed black, deep indigo, and classic vintage blue. Cut for a clean everyday straight-tapered fit.',
    image_url: '/images/catalog/heritage-denim-rack.jpg',
    created_at: '2026-10-06T10:00:00Z',
  },
  {
    id: 'seed-bottom-3',
    title: 'Vintage Light-Wash Straight Jeans',
    price: 105000,
    category: 'Denim & Trousers',
    sizes: ['30', '32', '34', '36'],
    description:
      'Sun-faded light indigo denim with a classic five-pocket layout and comfortable straight leg. An easy staple for tees, polos, and overshirts.',
    image_url: '/images/catalog/utility-overshirt-set.jpg',
    created_at: '2026-10-07T10:00:00Z',
  },
  {
    id: 'seed-bottom-4',
    title: 'Cream Fleece Relaxed Joggers',
    price: 88000,
    category: 'Denim & Trousers',
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Soft-touch heavyweight fleece joggers with an adjustable drawstring waist, deep side pockets, and clean cuffed ankles for off-duty days.',
    image_url: '/images/catalog/essentials-fleece-set.jpg',
    created_at: '2026-10-08T10:00:00Z',
  },
];
