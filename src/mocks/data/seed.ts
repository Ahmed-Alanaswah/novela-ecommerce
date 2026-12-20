/**
 * Synthetic demo data — every product, account and order here is fictional.
 * Product art is original and generated for this project (see docs/ASSETS.md).
 * Prices are in USD. Ids, prices and limits of the first 16 products are kept
 * stable because regression tests depend on them.
 */
import type { ICategory, TProduct } from "@types";

type SeedImage = { img: string };

export const seedCategories: (Omit<ICategory, "img"> & SeedImage)[] = [
  {
    "id": 1,
    "prefix": "women",
    "title": {
      "en": "Women",
      "ar": "نساء"
    },
    "tagline": {
      "en": "Fluid linens and soft tailoring",
      "ar": "كتّان انسيابي وتفصيل ناعم"
    },
    "img": "images/catalog/category-women.svg"
  },
  {
    "id": 2,
    "prefix": "men",
    "title": {
      "en": "Men",
      "ar": "رجال"
    },
    "tagline": {
      "en": "Considered everyday layers",
      "ar": "طبقات يومية مدروسة"
    },
    "img": "images/catalog/category-men.svg"
  },
  {
    "id": 3,
    "prefix": "kids",
    "title": {
      "en": "Kids",
      "ar": "أطفال"
    },
    "tagline": {
      "en": "Comfort made to move",
      "ar": "راحة تواكب الحركة"
    },
    "img": "images/catalog/category-kids.svg"
  },
  {
    "id": 4,
    "prefix": "accessories",
    "title": {
      "en": "Accessories",
      "ar": "إكسسوارات"
    },
    "tagline": {
      "en": "Small things, well made",
      "ar": "تفاصيل صغيرة بصنعة متقنة"
    },
    "img": "images/catalog/category-accessories.svg"
  },
  {
    "id": 5,
    "prefix": "home",
    "title": {
      "en": "Home & Living",
      "ar": "المنزل والمعيشة"
    },
    "tagline": {
      "en": "Quiet pieces for slow days",
      "ar": "قطع هادئة لأيام متمهّلة"
    },
    "img": "images/catalog/category-home.svg"
  }
];

export const seedProducts: (Omit<TProduct, "img"> & SeedImage)[] = [
  {
    "id": 101,
    "categoryPrefix": "women",
    "price": 89,
    "maxQuantity": 3,
    "title": {
      "en": "Linen Wrap Dress",
      "ar": "فستان كتّان ملفوف"
    },
    "description": {
      "en": "A relaxed wrap dress in washed linen with a tie waist and soft drape.",
      "ar": "فستان ملفوف من الكتّان المغسول بحزام للخصر وانسدال ناعم."
    },
    "img": "images/catalog/product-101.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": true,
    "addedAt": "2026-09-12"
  },
  {
    "id": 102,
    "categoryPrefix": "women",
    "price": 189.5,
    "maxQuantity": 2,
    "title": {
      "en": "Relaxed Wool Coat",
      "ar": "معطف صوف بقصّة مريحة"
    },
    "description": {
      "en": "A single-breasted coat in a brushed wool blend with dropped shoulders.",
      "ar": "معطف بصف أزرار واحد من مزيج الصوف المصقول بأكتاف منسدلة."
    },
    "img": "images/catalog/product-102.svg",
    "availability": "low_stock",
    "isNew": false,
    "featured": true,
    "addedAt": "2026-10-03"
  },
  {
    "id": 103,
    "categoryPrefix": "women",
    "price": 34.99,
    "maxQuantity": 5,
    "title": {
      "en": "Ribbed Knit Top",
      "ar": "بلوزة محبوكة مضلّعة"
    },
    "description": {
      "en": "A close-fitting ribbed top in a soft cotton blend.",
      "ar": "بلوزة مضلّعة ضيّقة من مزيج قطني ناعم."
    },
    "img": "images/catalog/product-103.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-05-20"
  },
  {
    "id": 104,
    "categoryPrefix": "women",
    "price": 64,
    "maxQuantity": 4,
    "title": {
      "en": "Wide-Leg Trousers",
      "ar": "بنطال واسع الساقين"
    },
    "description": {
      "en": "High-rise trousers with pressed pleats and a fluid wide leg.",
      "ar": "بنطال بخصر مرتفع وكسرات مكوية وساقين واسعتين."
    },
    "img": "images/catalog/product-104.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-07-08"
  },
  {
    "id": 105,
    "categoryPrefix": "women",
    "price": 72,
    "maxQuantity": 2,
    "title": {
      "en": "Silk Slip Skirt",
      "ar": "تنورة حريرية انسيابية"
    },
    "description": {
      "en": "A bias-cut midi skirt in satin-finish silk.",
      "ar": "تنورة متوسطة الطول بقصّة مائلة من الحرير اللامع."
    },
    "img": "images/catalog/product-105.svg",
    "availability": "out_of_stock",
    "isNew": true,
    "featured": false,
    "addedAt": "2026-12-01"
  },
  {
    "id": 201,
    "categoryPrefix": "men",
    "price": 49.99,
    "maxQuantity": 4,
    "title": {
      "en": "Oxford Cotton Shirt",
      "ar": "قميص أكسفورد قطني"
    },
    "description": {
      "en": "A button-down shirt in breathable Oxford cotton.",
      "ar": "قميص بياقة مزرّرة من قطن أكسفورد المسامي."
    },
    "img": "images/catalog/product-201.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-04-15"
  },
  {
    "id": 202,
    "categoryPrefix": "men",
    "price": 79,
    "maxQuantity": 3,
    "title": {
      "en": "Merino Crew Sweater",
      "ar": "كنزة ميرينو بياقة دائرية"
    },
    "description": {
      "en": "A fine-gauge crew neck knitted from merino wool.",
      "ar": "كنزة بياقة دائرية محبوكة بدقّة من صوف الميرينو."
    },
    "img": "images/catalog/product-202.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": true,
    "addedAt": "2026-10-20"
  },
  {
    "id": 203,
    "categoryPrefix": "men",
    "price": 59.95,
    "maxQuantity": 4,
    "title": {
      "en": "Tapered Chinos",
      "ar": "بنطال تشينو مستدقّ"
    },
    "description": {
      "en": "Mid-rise chinos in stretch twill with a tapered leg.",
      "ar": "بنطال تشينو بخصر متوسط من قماش مرن وساق مستدقّة."
    },
    "img": "images/catalog/product-203.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-03-02"
  },
  {
    "id": 204,
    "categoryPrefix": "men",
    "price": 99,
    "maxQuantity": 2,
    "title": {
      "en": "Quilted Overshirt",
      "ar": "قميص خارجي مُبطّن"
    },
    "description": {
      "en": "A lightly padded overshirt with diamond quilting and snap buttons.",
      "ar": "قميص خارجي مبطّن بخفّة بتدريز معيّني وأزرار كبّاسة."
    },
    "img": "images/catalog/product-204.svg",
    "availability": "in_stock",
    "isNew": true,
    "featured": false,
    "addedAt": "2026-11-18"
  },
  {
    "id": 205,
    "categoryPrefix": "men",
    "price": 54,
    "maxQuantity": 4,
    "title": {
      "en": "Linen Camp Shirt",
      "ar": "قميص كتّان صيفي"
    },
    "description": {
      "en": "A boxy short-sleeve shirt in garment-dyed linen.",
      "ar": "قميص واسع بأكمام قصيرة من الكتّان المصبوغ."
    },
    "img": "images/catalog/product-205.svg",
    "availability": "in_stock",
    "isNew": true,
    "featured": false,
    "addedAt": "2026-11-25"
  },
  {
    "id": 301,
    "categoryPrefix": "kids",
    "price": 14.99,
    "maxQuantity": 6,
    "title": {
      "en": "Organic Cotton Tee",
      "ar": "تيشيرت قطن عضوي"
    },
    "description": {
      "en": "An everyday tee in soft organic cotton jersey.",
      "ar": "تيشيرت يومي من قماش جيرسي قطني عضوي ناعم."
    },
    "img": "images/catalog/product-301.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-02-10"
  },
  {
    "id": 302,
    "categoryPrefix": "kids",
    "price": 29.5,
    "maxQuantity": 4,
    "title": {
      "en": "Fleece Zip Hoodie",
      "ar": "هودي صوفي بسحّاب"
    },
    "description": {
      "en": "A brushed fleece hoodie with a full-length zip.",
      "ar": "هودي من الصوف المصقول بسحّاب كامل الطول."
    },
    "img": "images/catalog/product-302.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": true,
    "addedAt": "2026-09-30"
  },
  {
    "id": 303,
    "categoryPrefix": "kids",
    "price": 24,
    "maxQuantity": 4,
    "title": {
      "en": "Stretch Denim Jeans",
      "ar": "جينز دنيم مرن"
    },
    "description": {
      "en": "Straight-leg jeans in comfortable stretch denim.",
      "ar": "جينز بساق مستقيمة من دنيم مرن ومريح."
    },
    "img": "images/catalog/product-303.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-06-22"
  },
  {
    "id": 304,
    "categoryPrefix": "kids",
    "price": 32,
    "maxQuantity": 3,
    "title": {
      "en": "Knit Cardigan",
      "ar": "كارديغان محبوك"
    },
    "description": {
      "en": "A chunky knit cardigan with wooden buttons.",
      "ar": "كارديغان بحبكة سميكة وأزرار خشبية."
    },
    "img": "images/catalog/product-304.svg",
    "availability": "in_stock",
    "isNew": true,
    "featured": false,
    "addedAt": "2026-12-05"
  },
  {
    "id": 401,
    "categoryPrefix": "accessories",
    "price": 39,
    "maxQuantity": 3,
    "title": {
      "en": "Leather Card Holder",
      "ar": "حافظة بطاقات جلدية"
    },
    "description": {
      "en": "A slim card holder in vegetable-tanned leather.",
      "ar": "حافظة بطاقات نحيفة من جلد مدبوغ نباتيًا."
    },
    "img": "images/catalog/product-401.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-05-05"
  },
  {
    "id": 402,
    "categoryPrefix": "accessories",
    "price": 27.5,
    "maxQuantity": 5,
    "title": {
      "en": "Canvas Tote Bag",
      "ar": "حقيبة توت قماشية"
    },
    "description": {
      "en": "A sturdy cotton canvas tote with an inner pocket.",
      "ar": "حقيبة توت متينة من قماش القطن مع جيب داخلي."
    },
    "img": "images/catalog/product-402.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": true,
    "addedAt": "2026-08-14"
  },
  {
    "id": 403,
    "categoryPrefix": "accessories",
    "price": 19.99,
    "maxQuantity": 5,
    "title": {
      "en": "Wool Beanie",
      "ar": "قبعة صوف"
    },
    "description": {
      "en": "A rib-knit beanie in soft lambswool.",
      "ar": "قبعة محبوكة مضلّعة من صوف الحملان الناعم."
    },
    "img": "images/catalog/product-403.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-10-28"
  },
  {
    "id": 404,
    "categoryPrefix": "accessories",
    "price": 45,
    "maxQuantity": 3,
    "title": {
      "en": "Silk Square Scarf",
      "ar": "وشاح حريري مربّع"
    },
    "description": {
      "en": "A printed square scarf in lightweight silk twill.",
      "ar": "وشاح مربّع مطبوع من الحرير الخفيف."
    },
    "img": "images/catalog/product-404.svg",
    "availability": "in_stock",
    "isNew": true,
    "featured": false,
    "addedAt": "2026-12-10"
  },
  {
    "id": 405,
    "categoryPrefix": "accessories",
    "price": 42,
    "maxQuantity": 3,
    "title": {
      "en": "Woven Leather Belt",
      "ar": "حزام جلدي مجدول"
    },
    "description": {
      "en": "A hand-woven leather belt with a brushed metal buckle.",
      "ar": "حزام جلدي مجدول يدويًا بإبزيم معدني مصقول."
    },
    "img": "images/catalog/product-405.svg",
    "availability": "low_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-07-19"
  },
  {
    "id": 501,
    "categoryPrefix": "home",
    "price": 32,
    "maxQuantity": 3,
    "title": {
      "en": "Stoneware Mug Set",
      "ar": "طقم أكواب فخارية"
    },
    "description": {
      "en": "Two glazed stoneware mugs with a speckled finish.",
      "ar": "كوبان من الفخار المزجّج بلمسة منقّطة."
    },
    "img": "images/catalog/product-501.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-04-01"
  },
  {
    "id": 502,
    "categoryPrefix": "home",
    "price": 74.99,
    "maxQuantity": 2,
    "title": {
      "en": "Linen Throw Blanket",
      "ar": "بطانية كتّان خفيفة"
    },
    "description": {
      "en": "A stonewashed linen throw with fringed edges.",
      "ar": "بطانية من الكتّان المغسول بالحجر بأطراف مهدّبة."
    },
    "img": "images/catalog/product-502.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": true,
    "addedAt": "2026-09-05"
  },
  {
    "id": 503,
    "categoryPrefix": "home",
    "price": 26,
    "maxQuantity": 4,
    "title": {
      "en": "Ceramic Bud Vase",
      "ar": "مزهرية خزفية صغيرة"
    },
    "description": {
      "en": "A small hand-glazed vase for single stems.",
      "ar": "مزهرية صغيرة مزجّجة يدويًا لزهرة واحدة."
    },
    "img": "images/catalog/product-503.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-08-01"
  },
  {
    "id": 504,
    "categoryPrefix": "home",
    "price": 22,
    "maxQuantity": 5,
    "title": {
      "en": "Scented Soy Candle",
      "ar": "شمعة صويا معطّرة"
    },
    "description": {
      "en": "A soy wax candle in a reusable amber glass jar.",
      "ar": "شمعة من شمع الصويا في برطمان زجاجي كهرماني قابل لإعادة الاستخدام."
    },
    "img": "images/catalog/product-504.svg",
    "availability": "in_stock",
    "isNew": true,
    "featured": false,
    "addedAt": "2026-11-30"
  },
  {
    "id": 505,
    "categoryPrefix": "home",
    "price": 48,
    "maxQuantity": 3,
    "title": {
      "en": "Waffle Cotton Towels",
      "ar": "مناشف قطنية وافل"
    },
    "description": {
      "en": "A set of two waffle-weave cotton bath towels.",
      "ar": "طقم من منشفتين قطنيتين بنسيج الوافل."
    },
    "img": "images/catalog/product-505.svg",
    "availability": "in_stock",
    "isNew": false,
    "featured": false,
    "addedAt": "2026-06-11"
  }
];

import { DEMO_ACCOUNT, SAMPLE_ACCOUNT } from "./demoAccounts";

export { DEMO_ACCOUNT, SAMPLE_ACCOUNT, DEMO_ACCOUNTS } from "./demoAccounts";

export type SeedUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  passwordDigest: string;
};

export const seedUsers: SeedUser[] = [
  { id: 1, firstName: "Demo", lastName: "Shopper", email: DEMO_ACCOUNT.email, passwordDigest: "d76492b4e011aecba6c1998a08f2bd37dc44a036bdcb7a893715e1247e811eee" },
  { id: 2, firstName: "Sample", lastName: "Customer", email: SAMPLE_ACCOUNT.email, passwordDigest: "f4cfcf65e3eb9f85e2252a34298104c6aa75363b82d2bcda87b0c56664ac6c1a" },
];

/** Ids of the synthetic demo users whose orders/wishlist may be persisted locally. */
export const DEMO_USER_IDS = seedUsers.map((u) => u.id);

export type SeedOrderLine = { productId: number; quantity: number };

/** Orders are priced from the canonical catalog when the mock DB is reset. */
export const seedOrders: { id: number; userId: number; createdAt: string; items: SeedOrderLine[] }[] = [
  { id: 1001, userId: 1, createdAt: "2026-11-02T10:15:00.000Z", items: [{ productId: 201, quantity: 1 }, { productId: 403, quantity: 2 }] },
  { id: 1002, userId: 2, createdAt: "2026-11-20T16:40:00.000Z", items: [{ productId: 102, quantity: 1 }] },
];

export const seedWishlist: { userId: number; productId: number }[] = [
  { userId: 1, productId: 104 },
  { userId: 2, productId: 501 },
];
