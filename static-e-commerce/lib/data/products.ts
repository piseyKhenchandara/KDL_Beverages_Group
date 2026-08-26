import type { Product } from "@/lib/types";

/**
 * 24 mock products across the five categories. Prices are integer cents.
 *
 * All user-visible text is held per-locale via Localized<T> = { km, en }.
 * Images are shared across locales (same photo, both languages).
 */
export const products: Product[] = [
  /* ------------------------------------------------------------ leafy-greens */
  {
    id: "p01",
    slug: "brocoli-sroh",
    name: {
      km: "ផ្កាខាត់ណាបារាំងស្រស់ពីសួន",
      en: "Fresh French Broccoli from the Garden",
    },
    category: "leafy-greens",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 299,
    originalPriceCents: 399,
    rating: 4.8,
    reviewCount: 128,
    inStock: true,
    isNew: false,
    popularity: 96,
    addedAt: "2026-05-02",
    images: ["/products/leafy-greens/broccoli-white-bg.png", "/products/leafy-greens/celery.png"],
    description: {
      km: "ផ្កាខាត់ណាបារាំងស្រស់ ប្រមូលផលរាល់ព្រឹកពីសួនក្នុងស្រុក។ គ្មានសារធាតុគីមី សម្បូរជាតិសរសៃ និងវីតាមីន សមស្របសម្រាប់ឆា ស៊ុប ឬចំហុយ។",
      en: "Fresh French broccoli, harvested each morning from local gardens. No chemicals, rich in fibre and vitamins — great for stir-fries, soups, or steaming.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "34 kcal", en: "34 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "2.8 ក្រាម", en: "2.8 g" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "2.6 ក្រាម", en: "2.6 g" } },
      { label: { km: "វីតាមីន C", en: "Vitamin C" }, value: { km: "89 mg", en: "89 mg" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 299, originalPriceCents: 399 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 549, originalPriceCents: 699 },
      { id: "v-2kg", label: { km: "2 គីឡូក្រាម", en: "2 kg" }, priceCents: 999, originalPriceCents: 1299 },
    ],
  },
  {
    id: "p02",
    slug: "spey-ktob",
    name: { km: "ស្ពៃក្តោបស្រស់តម្លៃសមរម្យ", en: "Fresh White Cabbage" },
    category: "leafy-greens",
    unit: { km: "ដុំ", en: "head" },
    priceCents: 99,
    rating: 4.9,
    reviewCount: 214,
    inStock: true,
    isNew: false,
    popularity: 92,
    addedAt: "2026-04-18",
    images: ["/products/leafy-greens/ice-berg.png", "/products/leafy-greens/radicchio.png"],
    description: {
      km: "ស្ពៃក្តោបដុំធំ ស្លឹករឹងស្រស់ រក្សាបានយូរក្នុងទូទឹកកក។ សមស្របសម្រាប់ធ្វើសាឡាត់ ឆា ឬម្ជូរ។",
      en: "Large white cabbage with firm, crisp leaves. Stores well in the fridge — ideal for salads, stir-fries, or soups.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "25 kcal", en: "25 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "1.3 ក្រាម", en: "1.3 g" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "2.5 ក្រាម", en: "2.5 g" } },
      { label: { km: "វីតាមីន K", en: "Vitamin K" }, value: { km: "76 mcg", en: "76 mcg" } },
    ],
    variants: [
      { id: "v-1pc", label: { km: "1 ដុំ", en: "1 head" }, priceCents: 99 },
      { id: "v-2pc", label: { km: "2 ដុំ", en: "2 heads" }, priceCents: 179 },
    ],
  },
  {
    id: "p03",
    slug: "spey-nat",
    name: { km: "ស្ពៃណាតស្រស់ស្លឹកខ្ចី", en: "Fresh Spinach Bunch" },
    category: "leafy-greens",
    unit: { km: "បាច់", en: "bunch" },
    priceCents: 69,
    rating: 4.6,
    reviewCount: 74,
    inStock: true,
    isNew: false,
    popularity: 80,
    addedAt: "2026-04-11",
    images: ["/products/leafy-greens/spinach.png", "/products/leafy-greens/celery.png"],
    description: {
      km: "ស្ពៃណាតស្លឹកខ្ចី ស្រស់ថ្មី សម្បូរជាតិដែក។ លាងស្អាតរួចរាល់ ងាយស្រួលចម្អិន។",
      en: "Crisp, fresh spinach rich in iron. Washed and ready to cook.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "23 kcal", en: "23 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "2.9 ក្រាម", en: "2.9 g" } },
      { label: { km: "ជាតិដែក", en: "Iron" }, value: { km: "2.7 mg", en: "2.7 mg" } },
      { label: { km: "វីតាមីន A", en: "Vitamin A" }, value: { km: "469 mcg", en: "469 mcg" } },
    ],
    variants: [
      { id: "v-bunch", label: { km: "1 បាច់", en: "1 bunch" }, priceCents: 69 },
      { id: "v-3bunch", label: { km: "3 បាច់", en: "3 bunches" }, priceCents: 189 },
    ],
  },
  {
    id: "p04",
    slug: "trasork-sroh",
    name: { km: "ត្រសក់ខ្ចីស្រស់ពីចម្ការ", en: "Fresh Crisp Cucumber" },
    category: "leafy-greens",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 129,
    rating: 4.4,
    reviewCount: 63,
    inStock: false,
    isNew: false,
    popularity: 66,
    addedAt: "2026-03-22",
    images: ["/products/leafy-greens/celery.png", "/products/leafy-greens/spinach.png"],
    description: {
      km: "ត្រសក់ខ្ចី សាច់ក្រាស់ គ្រាប់តិច។ ស្រស់ត្រជាក់ សមស្របសម្រាប់សាឡាត់ និងទឹកជ្រលក់។",
      en: "Crisp, firm cucumber with few seeds. Cool and refreshing — perfect for salads and dips.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "15 kcal", en: "15 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "0.7 ក្រាម", en: "0.7 g" } },
      { label: { km: "ជាតិទឹក", en: "Water" }, value: { km: "95%", en: "95%" } },
      { label: { km: "វីតាមីន K", en: "Vitamin K" }, value: { km: "16 mcg", en: "16 mcg" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 129 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 229 },
    ],
  },

  /* ------------------------------------------------------------ root-vegetables */
  {
    id: "p05",
    slug: "karot-organic",
    name: { km: "ការ៉ុតសរីរាង្គពីសួនស្រស់", en: "Organic Carrots from the Garden" },
    category: "root-vegetables",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 199,
    rating: 4.8,
    reviewCount: 96,
    inStock: true,
    isNew: false,
    popularity: 88,
    addedAt: "2026-04-26",
    images: ["/products/root-vegetables/carrot.png", "/products/root-vegetables/beet.png"],
    description: {
      km: "ការ៉ុតផ្អែមធម្មជាតិ ដាំដោយគ្មានជីគីមី។ សម្បូរបេតាការ៉ូទីន ជួយថែរក្សាភ្នែក និងស្បែក។",
      en: "Naturally sweet organic carrots grown without chemicals. Rich in beta-carotene for healthy eyes and skin.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "41 kcal", en: "41 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "0.9 ក្រាម", en: "0.9 g" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "2.8 ក្រាម", en: "2.8 g" } },
      { label: { km: "វីតាមីន A", en: "Vitamin A" }, value: { km: "835 mcg", en: "835 mcg" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 199 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 349 },
    ],
  },
  {
    id: "p06",
    slug: "beetroot-sroh",
    name: { km: "មើមប៊ីតរូតស្រស់", en: "Fresh Purple Beetroot" },
    category: "root-vegetables",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 299,
    originalPriceCents: 359,
    rating: 4.7,
    reviewCount: 58,
    inStock: true,
    isNew: false,
    popularity: 72,
    addedAt: "2026-03-30",
    images: ["/products/root-vegetables/beet.png", "/products/root-vegetables/carrot.png"],
    description: {
      km: "ប៊ីតរូតស្រស់ រសជាតិផ្អែមស្រាល ល្អសម្រាប់ទឹកភេសជ្ជៈ ស៊ុប និងសាឡាត់។ ជួយបង្កើនចរន្តឈាម។",
      en: "Fresh beetroot with a mild, sweet flavour — great for juices, soups, and salads. Supports healthy blood flow.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "43 kcal", en: "43 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "1.6 ក្រាម", en: "1.6 g" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "2.8 ក្រាម", en: "2.8 g" } },
      { label: { km: "ហ្វូឡាត", en: "Folate" }, value: { km: "109 mcg", en: "109 mcg" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 299, originalPriceCents: 359 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 549, originalPriceCents: 659 },
    ],
  },
  {
    id: "p07",
    slug: "pengpoah-sroh",
    name: { km: "ប៉េងប៉ោះក្រហមស្រស់", en: "Fresh Red Tomato" },
    category: "root-vegetables",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 149,
    rating: 4.5,
    reviewCount: 141,
    inStock: true,
    isNew: false,
    popularity: 90,
    addedAt: "2026-05-08",
    images: ["/products/root-vegetables/red-radish.png", "/products/root-vegetables/yuca.png"],
    description: {
      km: "ប៉េងប៉ោះទុំល្មម សំបកតឹង រសជាតិផ្អែមជូរស្រាល។ សម្បូរលីកូពែន ល្អសម្រាប់សុខភាពបេះដូង។",
      en: "Juicy, ripe red tomatoes with a balanced sweet-tangy flavour. Rich in lycopene, good for heart health.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "18 kcal", en: "18 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "0.9 ក្រាម", en: "0.9 g" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "1.2 ក្រាម", en: "1.2 g" } },
      { label: { km: "វីតាមីន C", en: "Vitamin C" }, value: { km: "14 mg", en: "14 mg" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 149 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 269 },
    ],
  },
  {
    id: "p08",
    slug: "yuca-sroh",
    name: { km: "ដំឡូងមីស្រស់ពីចម្ការ", en: "Fresh Yuca (Cassava)" },
    category: "root-vegetables",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 179,
    rating: 4.6,
    reviewCount: 82,
    inStock: true,
    isNew: true,
    popularity: 78,
    addedAt: "2026-06-08",
    images: ["/products/root-vegetables/yuca.png", "/products/root-vegetables/carrot.png"],
    description: {
      km: "ដំឡូងមីស្រស់ សាច់សម៉ដ្ឋល្អ សម្បូរកាបូអ៊ីដ្រាត។ សមស្របសម្រាប់ចៀន ចំហុយ ឬស្លស៊ុប។",
      en: "Fresh yuca with clean white flesh, rich in carbohydrates. Great for frying, steaming, or soups.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "160 kcal", en: "160 kcal" } },
      { label: { km: "កាបូអ៊ីដ្រាត", en: "Carbs" }, value: { km: "38 ក្រាម", en: "38 g" } },
      { label: { km: "វីតាមីន C", en: "Vitamin C" }, value: { km: "21 mg", en: "21 mg" } },
      { label: { km: "ប៉ូតាស្យូម", en: "Potassium" }, value: { km: "271 mg", en: "271 mg" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 179 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 329 },
    ],
  },

  /* ---------------------------------------------------------------- fruits */
  {
    id: "p09",
    slug: "chek-namvar",
    name: { km: "ចេកណាំវ៉ាទុំផ្អែមធម្មជាតិ", en: "Sweet Namwah Banana Bunch" },
    category: "fruits",
    unit: { km: "ស្និត", en: "bunch" },
    priceCents: 179,
    rating: 4.9,
    reviewCount: 302,
    inStock: true,
    isNew: false,
    popularity: 98,
    addedAt: "2026-05-14",
    images: ["/products/fruits/banana.png", "/products/fruits/grapes.png"],
    description: {
      km: "ចេកណាំវ៉ាទុំល្មម ផ្អែមក្រអូប។ ជាប្រភពថាមពលរហ័ស សម្បូរប៉ូតាស្យូម សម្រាប់អាហារពេលព្រឹក។",
      en: "Ripe, sweet Namwah bananas. A quick energy source rich in potassium — perfect for breakfast.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "89 kcal", en: "89 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "1.1 ក្រាម", en: "1.1 g" } },
      { label: { km: "ប៉ូតាស្យូម", en: "Potassium" }, value: { km: "358 mg", en: "358 mg" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "2.6 ក្រាម", en: "2.6 g" } },
    ],
    variants: [
      { id: "v-bunch", label: { km: "1 ស្និត", en: "1 bunch" }, priceCents: 179 },
      { id: "v-2bunch", label: { km: "2 ស្និត", en: "2 bunches" }, priceCents: 329 },
    ],
  },
  {
    id: "p10",
    slug: "dragon-fruit",
    name: { km: "ផ្លែស្រកានាគ", en: "Fresh Dragon Fruit" },
    category: "fruits",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 399,
    originalPriceCents: 479,
    rating: 4.9,
    reviewCount: 187,
    inStock: true,
    isNew: true,
    popularity: 95,
    addedAt: "2026-06-02",
    images: ["/products/fruits/dragon_fruit.png", "/products/fruits/orange.png"],
    description: {
      km: "ផ្លែស្រកានាគសាច់ក្រហមស្រស់ៗពីចម្ការ រសជាតិផ្អែមឆ្ងាញ់ ផ្ទុកវីតាមីន C និងសារធាតុប្រឆាំងអុកស៊ីតកម្មខ្ពស់។ ជម្រើសល្អបំផុតសម្រាប់សុខភាព និងធ្វើទឹកក្រឡុក។",
      en: "Fresh red dragon fruit with sweet, vibrant flesh. Rich in vitamin C and antioxidants, perfect for healthy snacking and smoothies.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "60 kcal", en: "60 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "0.8 ក្រាម", en: "0.8 g" } },
      { label: { km: "វីតាមីន C", en: "Vitamin C" }, value: { km: "36 mg", en: "36 mg" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "1.6 ក្រាម", en: "1.6 g" } },
    ],
    variants: [
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 399, originalPriceCents: 479 },
      { id: "v-3kg", label: { km: "3 គីឡូក្រាម", en: "3 kg" }, priceCents: 1099, originalPriceCents: 1399 },
    ],
  },
  {
    id: "p11",
    slug: "ovlek-sroh",
    name: { km: "ឪឡឹកសាច់ក្រហមផ្អែមស្រស់", en: "Sweet Red Watermelon" },
    category: "fruits",
    unit: { km: "ផ្លែ", en: "piece" },
    priceCents: 99,
    rating: 4.7,
    reviewCount: 156,
    inStock: true,
    isNew: false,
    popularity: 86,
    addedAt: "2026-05-20",
    images: ["/products/fruits/papaya.png", "/products/fruits/coconut.png"],
    description: {
      km: "ឪឡឹកសាច់ក្រហម ផ្អែមស្រស់ ជាតិទឹកច្រើន។ ជម្រើសល្អបំផុតសម្រាប់រដូវក្តៅ។",
      en: "Sweet, juicy red watermelon. The best choice for hot weather.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "30 kcal", en: "30 kcal" } },
      { label: { km: "ជាតិទឹក", en: "Water" }, value: { km: "92%", en: "92%" } },
      { label: { km: "វីតាមីន C", en: "Vitamin C" }, value: { km: "8 mg", en: "8 mg" } },
      { label: { km: "លីកូពែន", en: "Lycopene" }, value: { km: "4.5 mg", en: "4.5 mg" } },
    ],
    variants: [
      { id: "v-half", label: { km: "កន្លះផ្លែ", en: "½ piece" }, priceCents: 99 },
      { id: "v-whole", label: { km: "1 ផ្លែពេញ", en: "Whole" }, priceCents: 179 },
    ],
  },
  {
    id: "p12",
    slug: "kroch-pursat",
    name: { km: "ក្រូចពោធិ៍សាត់ស្រស់ជូរផ្អែម", en: "Fresh Pursat Orange" },
    category: "fruits",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 249,
    rating: 4.6,
    reviewCount: 112,
    inStock: true,
    isNew: false,
    popularity: 84,
    addedAt: "2026-04-30",
    images: ["/products/fruits/orange.png", "/products/fruits/banana.png"],
    description: {
      km: "ក្រូចពោធិ៍សាត់សំបកស្តើង ជាតិទឹកច្រើន។ សម្បូរវីតាមីន C ជួយបង្កើនភាពស៊ាំ។",
      en: "Thick-skinned Pursat oranges full of juice. Rich in vitamin C to boost immunity.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "47 kcal", en: "47 kcal" } },
      { label: { km: "វីតាមីន C", en: "Vitamin C" }, value: { km: "53 mg", en: "53 mg" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "2.4 ក្រាម", en: "2.4 g" } },
      { label: { km: "ស្ករធម្មជាតិ", en: "Natural sugars" }, value: { km: "9 ក្រាម", en: "9 g" } },
    ],
    variants: [
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 249 },
      { id: "v-2kg", label: { km: "2 គីឡូក្រាម", en: "2 kg" }, priceCents: 459 },
    ],
  },
  {
    id: "p13",
    slug: "tompeang-baychu",
    name: { km: "ទំពាំងបាយជូរគ្មានគ្រាប់", en: "Seedless Grapes" },
    category: "fruits",
    unit: { km: "កញ្ចប់", en: "pack" },
    priceCents: 549,
    originalPriceCents: 699,
    rating: 4.8,
    reviewCount: 89,
    inStock: true,
    isNew: true,
    popularity: 82,
    addedAt: "2026-06-10",
    images: ["/products/fruits/grapes.png", "/products/fruits/strawberry.png"],
    description: {
      km: "ទំពាំងបាយជូរគ្មានគ្រាប់ សំបកស្តើង ផ្អែមល្មម។ លាងស្អាតរួច ងាយស្រួលបរិភោគ។",
      en: "Sweet, seedless grapes with firm skins. Washed and ready to eat.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "69 kcal", en: "69 kcal" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "0.9 ក្រាម", en: "0.9 g" } },
      { label: { km: "វីតាមីន K", en: "Vitamin K" }, value: { km: "15 mcg", en: "15 mcg" } },
      { label: { km: "អង់ទីអុកស៊ីដង់", en: "Antioxidants" }, value: { km: "ខ្ពស់", en: "High" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 549, originalPriceCents: 699 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 999, originalPriceCents: 1299 },
    ],
  },
  {
    id: "p14",
    slug: "strawberry-sroh",
    name: { km: "ផ្លែស្ត្របឺរីស្រស់ធម្មជាតិ", en: "Fresh Highland Strawberries" },
    category: "fruits",
    unit: { km: "ប្រអប់", en: "pack" },
    priceCents: 429,
    rating: 4.7,
    reviewCount: 134,
    inStock: true,
    isNew: false,
    popularity: 89,
    addedAt: "2026-05-28",
    images: ["/products/fruits/strawberry.png", "/products/fruits/dragon_fruit.png"],
    description: {
      km: "ស្ត្របឺរីស្រស់ ផ្លែតូចក្រហម ផ្អែមជូរល្មម។ សម្បូរវីតាមីន C និងអង់ទីអុកស៊ីដង់។",
      en: "Fresh, small, bright-red strawberries with a balanced sweet-tangy flavour. Rich in vitamin C and antioxidants.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "32 kcal", en: "32 kcal" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "2.0 ក្រាម", en: "2.0 g" } },
      { label: { km: "វីតាមីន C", en: "Vitamin C" }, value: { km: "59 mg", en: "59 mg" } },
      { label: { km: "ស្ករធម្មជាតិ", en: "Natural sugars" }, value: { km: "4.9 ក្រាម", en: "4.9 g" } },
    ],
    variants: [
      { id: "v-250g", label: { km: "250 ក្រាម (1 ប្រអប់)", en: "250 g" }, priceCents: 429 },
      { id: "v-500g", label: { km: "500 ក្រាម (2 ប្រអប់)", en: "500 g" }, priceCents: 799 },
    ],
  },

  /* ------------------------------------------------------------ pre-cut-packaged (Fresh Meat) */
  {
    id: "p15",
    slug: "chicken-thighs",
    name: { km: "សាច់ភ្លៅមាន់ស្រស់ពីកសិដ្ឋាន", en: "Fresh Farm Chicken Thighs" },
    category: "pre-cut-packaged",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 4099,
    rating: 4.6,
    reviewCount: 76,
    inStock: true,
    isNew: false,
    popularity: 94,
    addedAt: "2026-05-26",
    images: ["/products/pre-cut-packaged/british-chicken.png", "/products/pre-cut-packaged/chicken-breast.png"],
    description: {
      km: "សាច់ភ្លៅមាន់ស្រស់គុណភាពខ្ពស់ គ្មានសារធាតុគីមី ឬសារធាតុរក្សាទុក។ សាច់ទន់ផ្អែម សម្បូរប្រូតេអ៊ីន សមស្របសម្រាប់អាំង ដុត ឬបំពង។",
      en: "Fresh chicken thighs with no additives. Tender and protein-rich — ideal for grilling, roasting, or frying.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "195 kcal", en: "195 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "24 ក្រាម", en: "24 g" } },
      { label: { km: "ជាតិខ្លាញ់", en: "Fat" }, value: { km: "11 ក្រាម", en: "11 g" } },
      { label: { km: "ជាតិដែក", en: "Iron" }, value: { km: "1.4 mg", en: "1.4 mg" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 4099 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 7899 },
    ],
  },
  {
    id: "p16",
    slug: "chicken-breast-strips",
    name: { km: "សាច់ទ្រូងមាន់បន្ទះកាត់ស្រាប់", en: "Pre-cut Chicken Breast Strips" },
    category: "pre-cut-packaged",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 3099,
    originalPriceCents: 3599,
    rating: 4.8,
    reviewCount: 168,
    inStock: true,
    isNew: false,
    popularity: 93,
    addedAt: "2026-05-30",
    images: ["/products/pre-cut-packaged/chicken-breast.png", "/products/pre-cut-packaged/chicken-drumsticks.png"],
    description: {
      km: "សាច់ទ្រូងមាន់កាត់ជាបន្ទះៗស្រាប់ ងាយស្រួលចម្អិន សាច់ទន់គ្មានខ្លាញ់។ សមស្របសម្រាប់ឆា សាឡាត់ ឬធ្វើម្ហូបសុខភាព។",
      en: "Pre-cut fresh chicken breast strips, ready to cook. Lean, tender, and high in protein — perfect for stir-fries and salads.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "165 kcal", en: "165 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "31 ក្រាម", en: "31 g" } },
      { label: { km: "ជាតិខ្លាញ់", en: "Fat" }, value: { km: "3.6 ក្រាម", en: "3.6 g" } },
      { label: { km: "វីតាមីន B6", en: "Vitamin B6" }, value: { km: "0.6 mg", en: "0.6 mg" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 3099, originalPriceCents: 3599 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 5899, originalPriceCents: 6899 },
    ],
  },
  {
    id: "p17",
    slug: "organic-chicken-tenderloins",
    name: { km: "សាច់ទ្រូងមាន់សរីរាង្គស្រស់ (Tenderloins)", en: "Organic Chicken Breast Tenderloins" },
    category: "pre-cut-packaged",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 2899,
    rating: 4.5,
    reviewCount: 121,
    inStock: true,
    isNew: false,
    popularity: 87,
    addedAt: "2026-05-04",
    images: ["/products/pre-cut-packaged/pork-breast.png", "/products/pre-cut-packaged/british-chicken.png"],
    description: {
      km: "សាច់ទ្រូងមាន់សរីរាង្គទន់ពិសេស ដាំដុះតាមបែបធម្មជាតិ គ្មានសារធាតុគីមី ឬអង់ទីប៊ីយ៉ូទិក។ សាច់ផុយទន់ ផ្តល់សុខភាពល្អ។",
      en: "Organic chicken breast tenderloins from free-range farms. Tender, succulent, and chemical-free.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "150 kcal", en: "150 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "30 ក្រាម", en: "30 g" } },
      { label: { km: "ជាតិខ្លាញ់", en: "Fat" }, value: { km: "2.5 ក្រាម", en: "2.5 g" } },
      { label: { km: "វីតាមីន B12", en: "Vitamin B12" }, value: { km: "0.4 µg", en: "0.4 µg" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 2899 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 5499 },
    ],
  },
  {
    id: "p18",
    slug: "chicken-drumsticks",
    name: { km: "ភ្លៅមាន់មូលស្រស់ (Drumsticks)", en: "Fresh Chicken Drumsticks" },
    category: "pre-cut-packaged",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 2599,
    rating: 4.7,
    reviewCount: 98,
    inStock: true,
    isNew: false,
    popularity: 85,
    addedAt: "2026-04-20",
    images: ["/products/pre-cut-packaged/chicken-drumsticks.png", "/products/pre-cut-packaged/chicken-breast.png"],
    description: {
      km: "ដុំភ្លៅមាន់មូលស្រស់ៗពីកសិដ្ឋាន សាច់ណែនទន់ ស្បែកស្អាត។ សមស្របសម្រាប់អាំង បំពងក្រៀម ឬស្ងោរ។",
      en: "Fresh chicken drumsticks with tender, juicy meat. Ideal for roasting, frying, or boiling in soups.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "185 kcal", en: "185 kcal" } },
      { label: { km: "ប្រូតេអ៊ីន", en: "Protein" }, value: { km: "25 ក្រាម", en: "25 g" } },
      { label: { km: "ជាតិខ្លាញ់", en: "Fat" }, value: { km: "9 ក្រាម", en: "9 g" } },
      { label: { km: "ជាតិដែក", en: "Iron" }, value: { km: "1.2 mg", en: "1.2 mg" } },
    ],
    variants: [
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 2599 },
      { id: "v-1kg", label: { km: "1 គីឡូក្រាម", en: "1 kg" }, priceCents: 4899 },
    ],
  },

  /* ---------------------------------------------------------------- herbs */
  {
    id: "p19",
    slug: "herb-khmer-mix",
    name: { km: "គ្រឿងផ្សំខ្មែរស្រស់ចម្រុះ", en: "Fresh Khmer Herb Mix" },
    category: "herbs",
    unit: { km: "ឈុត", en: "pack" },
    priceCents: 79,
    rating: 4.9,
    reviewCount: 246,
    inStock: true,
    isNew: false,
    popularity: 97,
    addedAt: "2026-05-22",
    images: ["/products/herbs/herb_khmer1.png", "/products/herbs/herb_khmer2.png"],
    description: {
      km: "គ្រឿងផ្សំខ្មែរស្រស់ចម្រុះ រួមមានស្លឹកខ្ទឹម ស្លឹកក្រូចសើច និងម្ទេស។ សមស្របសម្រាប់ចម្អិនម្ហូបខ្មែរ។",
      en: "A fresh Khmer herb mix — green onion, makrut lime leaf, and chili. Essential for Khmer dishes.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "12 kcal", en: "12 kcal" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "1.5 ក្រាម", en: "1.5 g" } },
      { label: { km: "វីតាមីន K", en: "Vitamin K" }, value: { km: "48 mcg", en: "48 mcg" } },
      { label: { km: "អង់ទីអុកស៊ីដង់", en: "Antioxidants" }, value: { km: "មាន", en: "Present" } },
    ],
    variants: [
      { id: "v-bunch", label: { km: "1 ឈុត", en: "1 pack" }, priceCents: 79 },
      { id: "v-3bunch", label: { km: "3 ឈុត", en: "3 packs" }, priceCents: 199 },
    ],
  },
  {
    id: "p20",
    slug: "herb-khmer-chilli",
    name: { km: "ម្ទេសស្រស់ពីសួនក្នុងស្រុក", en: "Fresh Local Chilies" },
    category: "herbs",
    unit: { km: "គីឡូក្រាម", en: "kg" },
    priceCents: 129,
    rating: 4.8,
    reviewCount: 178,
    inStock: true,
    isNew: false,
    popularity: 91,
    addedAt: "2026-05-10",
    images: ["/products/herbs/herb_khmer2.png", "/products/herbs/herb_khmer3.png"],
    description: {
      km: "ម្ទេសស្រស់ ឈ្ងុយខ្លាំង ពណ៌ក្រហមភ្លឺ។ សមស្របសម្រាប់ធ្វើម្ជូរ ឆា និងទឹកជ្រលក់។",
      en: "Fresh, aromatic red chilies. Perfect for soups, stir-fries, and dipping sauces.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "40 kcal", en: "40 kcal" } },
      { label: { km: "វីតាមីន C", en: "Vitamin C" }, value: { km: "144 mg", en: "144 mg" } },
      { label: { km: "កាបូអ៊ីដ្រាត", en: "Carbs" }, value: { km: "9 ក្រាម", en: "9 g" } },
      { label: { km: "កាបស៊ាស៊ីន", en: "Capsaicin" }, value: { km: "មាន", en: "Present" } },
    ],
    variants: [
      { id: "v-250g", label: { km: "250 ក្រាម", en: "250 g" }, priceCents: 129 },
      { id: "v-500g", label: { km: "500 ក្រាម", en: "500 g" }, priceCents: 229 },
    ],
  },
  {
    id: "p21",
    slug: "herb-khmer-basil",
    name: { km: "ស្លឹកជីរនាងវងស្រស់ពីសួន", en: "Fresh Basil Leaves" },
    category: "herbs",
    unit: { km: "បាច់", en: "bunch" },
    priceCents: 69,
    rating: 4.7,
    reviewCount: 156,
    inStock: true,
    isNew: false,
    popularity: 88,
    addedAt: "2026-04-15",
    images: ["/products/herbs/herb_khmer3.png", "/products/herbs/herb_khmer4.png"],
    description: {
      km: "ស្លឹកជីរនាងវងស្រស់ ក្លិនឈ្ងុយប្រហើរ សម្បូរអង់ទីអុកស៊ីដង់។ សមស្របសម្រាប់បន្ថែមលើម្ហូប និងស៊ុប។",
      en: "Fresh, aromatic basil leaves rich in antioxidants. Great for garnishing and desserts.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "23 kcal", en: "23 kcal" } },
      { label: { km: "វីតាមីន K", en: "Vitamin K" }, value: { km: "415 mcg", en: "415 mcg" } },
      { label: { km: "ជាតិដែក", en: "Iron" }, value: { km: "3.2 mg", en: "3.2 mg" } },
      { label: { km: "កាល់ស្យូម", en: "Calcium" }, value: { km: "56 mg", en: "56 mg" } },
    ],
    variants: [
      { id: "v-bunch", label: { km: "1 បាច់", en: "1 bunch" }, priceCents: 69 },
      { id: "v-3bunch", label: { km: "3 បាច់", en: "3 bunches" }, priceCents: 179 },
    ],
  },
  {
    id: "p22",
    slug: "herb-khmer-lemongrass",
    name: { km: "គល់ស្លឹកគ្រៃស្រស់", en: "Fresh Lemongrass" },
    category: "herbs",
    unit: { km: "បាច់", en: "bunch" },
    priceCents: 89,
    rating: 4.6,
    reviewCount: 134,
    inStock: true,
    isNew: false,
    popularity: 83,
    addedAt: "2026-04-08",
    images: ["/products/herbs/herb1.png", "/products/herbs/herb2.png"],
    description: {
      km: "គល់ស្លឹកគ្រៃស្រស់ ក្លិនឈ្ងុយប្រហើរ សម្បូរអង់ទីអុកស៊ីដង់។ សមស្របសម្រាប់ធ្វើទឹកស៊ុប ឆា និងស្លម្ជូរ ឬការី។",
      en: "Fresh, fragrant lemongrass rich in antioxidants. Ideal for soups, stir-fries, and curries.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "30 kcal", en: "30 kcal" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "1.8 ក្រាម", en: "1.8 g" } },
      { label: { km: "វីតាមីន A", en: "Vitamin A" }, value: { km: "2 mcg", en: "2 mcg" } },
      { label: { km: "អង់ទីអុកស៊ីដង់", en: "Antioxidants" }, value: { km: "មាន", en: "Present" } },
    ],
    variants: [
      { id: "v-bunch", label: { km: "1 បាច់", en: "1 bunch" }, priceCents: 89 },
      { id: "v-3bunch", label: { km: "3 បាច់", en: "3 bunches" }, priceCents: 219 },
    ],
  },
  {
    id: "p23",
    slug: "herb-khmer-mint",
    name: { km: "ជីរអង្កាមស្រស់", en: "Fresh Mint Leaves" },
    category: "herbs",
    unit: { km: "បាច់", en: "bunch" },
    priceCents: 59,
    rating: 4.8,
    reviewCount: 198,
    inStock: true,
    isNew: true,
    popularity: 90,
    addedAt: "2026-06-12",
    images: ["/products/herbs/herb2.png", "/products/herbs/herb_khmer1.png"],
    description: {
      km: "ជីរអង្កាមស្រស់ ត្រជាក់និងក្លិនក្រអូបឈ្ងុយ។ សមស្របសម្រាប់ភេសជ្ជៈ សាឡាត់ និងតុបតែងម្ហូប។",
      en: "Cool, fragrant fresh mint. Perfect for fruit drinks, salads, and garnishing.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "7 kcal", en: "7 kcal" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "0.9 ក្រាម", en: "0.9 g" } },
      { label: { km: "វីតាមីន A", en: "Vitamin A" }, value: { km: "212 mcg", en: "212 mcg" } },
      { label: { km: "ហ្វូឡាត", en: "Folate" }, value: { km: "32 mcg", en: "32 mcg" } },
    ],
    variants: [
      { id: "v-bunch", label: { km: "1 បាច់", en: "1 bunch" }, priceCents: 59 },
      { id: "v-3bunch", label: { km: "3 បាច់", en: "3 bunches" }, priceCents: 149 },
    ],
  },
  {
    id: "p24",
    slug: "herb-khmer-kaffir",
    name: { km: "ស្លឹកក្រូចសើចស្រស់", en: "Fresh Makrut Lime Leaves" },
    category: "herbs",
    unit: { km: "កញ្ចប់", en: "pack" },
    priceCents: 99,
    rating: 4.5,
    reviewCount: 112,
    inStock: true,
    isNew: false,
    popularity: 76,
    addedAt: "2026-03-28",
    images: ["/products/herbs/herb_khmer4.png"],
    description: {
      km: "ស្លឹកក្រូចសើចស្រស់ ឈ្ងុយខ្លាំង។ សមស្របសម្រាប់ធ្វើការី ម្ជូរ និងទឹកស៊ុប។",
      en: "Fresh, strongly aromatic makrut lime leaves. Essential for curries, soups, and broths.",
    },
    nutrition: [
      { label: { km: "កាឡូរី", en: "Calories" }, value: { km: "18 kcal", en: "18 kcal" } },
      { label: { km: "ជាតិសរសៃ", en: "Fibre" }, value: { km: "2.5 ក្រាម", en: "2.5 g" } },
      { label: { km: "កាល់ស្យូម", en: "Calcium" }, value: { km: "31 mg", en: "31 mg" } },
      { label: { km: "ម៉ាញេស្យូម", en: "Magnesium" }, value: { km: "12 mg", en: "12 mg" } },
    ],
    variants: [
      { id: "v-bunch", label: { km: "1 កញ្ចប់", en: "1 pack" }, priceCents: 99 },
      { id: "v-3bunch", label: { km: "3 កញ្ចប់", en: "3 packs" }, priceCents: 249 },
    ],
  },
];

export const productBySlug = new Map(products.map((p) => [p.slug, p]));
export const productById = new Map(products.map((p) => [p.id, p]));

/** Products in a given category. */
export function productsByCategory(slug: string): Product[] {
  return products.filter((p) => p.category === slug);
}

/** Highest-popularity products first. */
export function bestSellers(limit = 8): Product[] {
  return [...products].sort((a, b) => b.popularity - a.popularity).slice(0, limit);
}

/** Discounted products, deepest discount first. */
export function onSale(limit = 8): Product[] {
  return products
    .filter((p) => p.originalPriceCents !== undefined)
    .sort(
      (a, b) =>
        (b.originalPriceCents! - b.priceCents) /
          b.originalPriceCents! -
        (a.originalPriceCents! - a.priceCents) / a.originalPriceCents!,
    )
    .slice(0, limit);
}

/** Cheapest listed price in a category — used by the promo panels. */
export function cheapestInCategory(slug: string): number {
  const inCategory = productsByCategory(slug);
  if (inCategory.length === 0) return 0;
  return Math.min(...inCategory.map((p) => p.priceCents));
}

/** Same-category products, excluding the given slug. */
export function relatedProducts(slug: string, limit = 8): Product[] {
  const target = productBySlug.get(slug);
  if (!target) return [];
  return products
    .filter((p) => p.category === target.category && p.slug !== slug)
    .slice(0, limit);
}
