import type { Product } from "@/lib/types";

/**
 * 24 mock products across the five categories. Prices are integer cents.
 *
 * All copy is Khmer. Numerals stay Western so prices, ratings and quantities
 * remain scannable and consistent with the `$1.50` price format.
 *
 * Images are pulled from lib/data/products/<category>/<filename> and are PNG
 * photographs of the actual product.
 */
export const products: Product[] = [
  /* ------------------------------------------------------------ leafy-greens */
  {
    id: "p01",
    slug: "brocoli-sroh",
    name: "ផ្កាខាត់ណាបារាំងស្រស់ពីសួន",
    category: "leafy-greens",
    unit: "គីឡូក្រាម",
    priceCents: 299,
    originalPriceCents: 399,
    rating: 4.8,
    reviewCount: 128,
    inStock: true,
    isNew: false,
    popularity: 96,
    addedAt: "2026-05-02",
    images: ["/products/leafy-greens/spinach.png", "/products/leafy-greens/celery.png"],
    description:
      "ផ្កាខាត់ណាបារាំងស្រស់ ប្រមូលផលរាល់ព្រឹកពីសួនក្នុងស្រុក។ គ្មានសារធាតុគីមី សម្បូរជាតិសរសៃ និងវីតាមីន សមស្របសម្រាប់ឆា ស៊ុប ឬចំហុយ។",
    nutrition: [
      { label: "កាឡូរី", value: "34 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "2.8 ក្រាម" },
      { label: "ជាតិសរសៃ", value: "2.6 ក្រាម" },
      { label: "វីតាមីន C", value: "89 mg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 299, originalPriceCents: 399 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 549, originalPriceCents: 699 },
      { id: "v-2kg", label: "2 គីឡូក្រាម", priceCents: 999, originalPriceCents: 1299 },
    ],
  },
  {
    id: "p02",
    slug: "spey-ktob",
    name: "ស្ពៃក្តោបស្រស់តម្លៃសមរម្យ",
    category: "leafy-greens",
    unit: "ក្បាល",
    priceCents: 99,
    rating: 4.9,
    reviewCount: 214,
    inStock: true,
    isNew: false,
    popularity: 92,
    addedAt: "2026-04-18",
    images: ["/products/leafy-greens/ice-berg.png", "/products/leafy-greens/radicchio.png"],
    description:
      "ស្ពៃក្តោបក្បាលធំ ស្លឹករឹងស្រស់ រក្សាបានយូរក្នុងទូទឹកកក។ សមស្របសម្រាប់ធ្វើសាឡាត់ ឆា ឬម្ជូរ។",
    nutrition: [
      { label: "កាឡូរី", value: "25 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "1.3 ក្រាម" },
      { label: "ជាតិសរសៃ", value: "2.5 ក្រាម" },
      { label: "វីតាមីន K", value: "76 mcg" },
    ],
    variants: [
      { id: "v-1pc", label: "1 ក្បាល", priceCents: 99 },
      { id: "v-2pc", label: "2 ក្បាល", priceCents: 179 },
    ],
  },
  {
    id: "p03",
    slug: "spey-nat",
    name: "ស្ពៃណាតស្លឹកខ្ចីមានទឹកសន្សើម",
    category: "leafy-greens",
    unit: "ចង្កោម",
    priceCents: 69,
    rating: 4.6,
    reviewCount: 74,
    inStock: true,
    isNew: false,
    popularity: 80,
    addedAt: "2026-04-11",
    images: ["/products/leafy-greens/spinach.png", "/products/leafy-greens/celery.png"],
    description:
      "ស្ពៃណាតស្លឹកខ្ចី ស្រស់ថ្មី សម្បូរជាតិដែក។ លាងស្អាតរួចរាល់ ងាយស្រួលចម្អិន។",
    nutrition: [
      { label: "កាឡូរី", value: "23 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "2.9 ក្រាម" },
      { label: "ជាតិដែក", value: "2.7 mg" },
      { label: "វីតាមីន A", value: "469 mcg" },
    ],
    variants: [
      { id: "v-bunch", label: "1 ចង្កោម", priceCents: 69 },
      { id: "v-3bunch", label: "3 ចង្កោម", priceCents: 189 },
    ],
  },
  {
    id: "p04",
    slug: "trasork-sroh",
    name: "ត្រសក់ខ្ចីស្រស់ពីចម្ការ",
    category: "leafy-greens",
    unit: "គីឡូក្រាម",
    priceCents: 129,
    rating: 4.4,
    reviewCount: 63,
    inStock: false,
    isNew: false,
    popularity: 66,
    addedAt: "2026-03-22",
    images: ["/products/leafy-greens/celery.png", "/products/leafy-greens/spinach.png"],
    description:
      "ត្រសក់ខ្ចី សាច់ក្រាស់ គ្រាប់តិច។ ស្រស់ត្រជាក់ សមស្របសម្រាប់សាឡាត់ និងទឹកជ្រលក់។",
    nutrition: [
      { label: "កាឡូរី", value: "15 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "0.7 ក្រាម" },
      { label: "ជាតិទឹក", value: "95%" },
      { label: "វីតាមីន K", value: "16 mcg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 129 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 229 },
    ],
  },

  /* ------------------------------------------------------------ root-vegetables */
  {
    id: "p05",
    slug: "karot-organic",
    name: "ការ៉ុតសរីរាង្គពីសួនស្រស់",
    category: "root-vegetables",
    unit: "គីឡូក្រាម",
    priceCents: 199,
    rating: 4.8,
    reviewCount: 96,
    inStock: true,
    isNew: false,
    popularity: 88,
    addedAt: "2026-04-26",
    images: ["/products/root-vegetables/carrot.png", "/products/root-vegetables/beet.png"],
    description:
      "ការ៉ុតផ្អែមធម្មជាតិ ដាំដោយគ្មានជីគីមី។ សម្បូរបេតាការ៉ូទីន ជួយថែរក្សាភ្នែក និងស្បែក។",
    nutrition: [
      { label: "កាឡូរី", value: "41 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "0.9 ក្រាម" },
      { label: "ជាតិសរសៃ", value: "2.8 ក្រាម" },
      { label: "វីតាមីន A", value: "835 mcg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 199 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 349 },
    ],
  },
  {
    id: "p06",
    slug: "beetroot-sroh",
    name: "ប៊ីតរូតស្រស់រាងមូលពណ៌ស្វាយ",
    category: "root-vegetables",
    unit: "គីឡូក្រាម",
    priceCents: 299,
    originalPriceCents: 359,
    rating: 4.7,
    reviewCount: 58,
    inStock: true,
    isNew: false,
    popularity: 72,
    addedAt: "2026-03-30",
    images: ["/products/root-vegetables/beet.png", "/products/root-vegetables/carrot.png"],
    description:
      "ប៊ីតរូតស្រស់ រសជាតិផ្អែមស្រាល ល្អសម្រាប់ទឹកភេសជ្ជៈ ស៊ុប និងសាឡាត់។ ជួយបង្កើនចរន្តឈាម។",
    nutrition: [
      { label: "កាឡូរី", value: "43 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "1.6 ក្រាម" },
      { label: "ជាតិសរសៃ", value: "2.8 ក្រាម" },
      { label: "ហ្វូឡាត", value: "109 mcg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 299, originalPriceCents: 359 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 549, originalPriceCents: 659 },
    ],
  },
  {
    id: "p07",
    slug: "pengpoah-sroh",
    name: "ប៉េងប៉ោះទុំពណ៌ក្រហមស្រស់",
    category: "root-vegetables",
    unit: "គីឡូក្រាម",
    priceCents: 149,
    rating: 4.5,
    reviewCount: 141,
    inStock: true,
    isNew: false,
    popularity: 90,
    addedAt: "2026-05-08",
    images: ["/products/root-vegetables/red-radish.png", "/products/root-vegetables/yuca.png"],
    description:
      "ប៉េងប៉ោះទុំល្មម សំបកតឹង រសជាតិផ្អែមជូរស្រាល។ សម្បូរលីកូពែន ល្អសម្រាប់សុខភាពបេះដូង។",
    nutrition: [
      { label: "កាឡូរី", value: "18 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "0.9 ក្រាម" },
      { label: "ជាតិសរសៃ", value: "1.2 ក្រាម" },
      { label: "វីតាមីន C", value: "14 mg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 149 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 269 },
    ],
  },
  {
    id: "p08",
    slug: "yuca-sroh",
    name: "យូកាស្រស់ពីសួនក្នុងស្រុក",
    category: "root-vegetables",
    unit: "គីឡូក្រាម",
    priceCents: 179,
    rating: 4.6,
    reviewCount: 82,
    inStock: true,
    isNew: true,
    popularity: 78,
    addedAt: "2026-06-08",
    images: ["/products/root-vegetables/yuca.png", "/products/root-vegetables/carrot.png"],
    description:
      "យូកាស្រស់ សាច់សុទ្ធស្រស់ សម្បូរកាបូអ៊ីដ្រាត។ សមស្របសម្រាប់ចៀន ចំហុយ ឬធ្វើស៊ុប។",
    nutrition: [
      { label: "កាឡូរី", value: "160 kcal" },
      { label: "កាបូអ៊ីដ្រាត", value: "38 ក្រាម" },
      { label: "វីតាមីន C", value: "21 mg" },
      { label: "ប៉ូតាស្យូម", value: "271 mg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 179 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 329 },
    ],
  },

  /* ---------------------------------------------------------------- fruits */
  {
    id: "p09",
    slug: "chek-namvar",
    name: "ចេកនាំវ៉ាទុំផ្អែមធម្មជាតិ",
    category: "fruits",
    unit: "ចង្កោម",
    priceCents: 179,
    rating: 4.9,
    reviewCount: 302,
    inStock: true,
    isNew: false,
    popularity: 98,
    addedAt: "2026-05-14",
    images: ["/products/fruits/banana.png", "/products/fruits/grapes.png"],
    description:
      "ចេកនាំវ៉ាទុំល្មម ផ្អែមក្រអូប។ ជាប្រភពថាមពលរហ័ស សម្បូរប៉ូតាស្យូម សម្រាប់អាហារពេលព្រឹក។",
    nutrition: [
      { label: "កាឡូរី", value: "89 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "1.1 ក្រាម" },
      { label: "ប៉ូតាស្យូម", value: "358 mg" },
      { label: "ជាតិសរសៃ", value: "2.6 ក្រាម" },
    ],
    variants: [
      { id: "v-bunch", label: "1 ចង្កោម", priceCents: 179 },
      { id: "v-2bunch", label: "2 ចង្កោម", priceCents: 329 },
    ],
  },
  {
    id: "p10",
    slug: "svay-keo-romiet",
    name: "ស្វាយកែវរមៀតទុំក្រអូប",
    category: "fruits",
    unit: "គីឡូក្រាម",
    priceCents: 399,
    originalPriceCents: 479,
    rating: 4.9,
    reviewCount: 187,
    inStock: true,
    isNew: true,
    popularity: 95,
    addedAt: "2026-06-02",
    images: ["/products/fruits/dragon_fruit.png", "/products/fruits/orange.png"],
    description:
      "ស្វាយកែវរមៀតទុំដើម សាច់ក្រាស់ គ្រាប់តូច ផ្អែមក្រអូបខ្លាំង។ ជម្រើសល្អសម្រាប់ទឹកកកឡាយ។",
    nutrition: [
      { label: "កាឡូរី", value: "60 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "0.8 ក្រាម" },
      { label: "វីតាមីន C", value: "36 mg" },
      { label: "ជាតិសរសៃ", value: "1.6 ក្រាម" },
    ],
    variants: [
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 399, originalPriceCents: 479 },
      { id: "v-3kg", label: "3 គីឡូក្រាម", priceCents: 1099, originalPriceCents: 1399 },
    ],
  },
  {
    id: "p11",
    slug: "ovlek-sroh",
    name: "ឪឡឹកសាច់ក្រហមផ្អែមត្រជាក់",
    category: "fruits",
    unit: "ដុំ",
    priceCents: 99,
    rating: 4.7,
    reviewCount: 156,
    inStock: true,
    isNew: false,
    popularity: 86,
    addedAt: "2026-05-20",
    images: ["/products/fruits/papaya.png", "/products/fruits/coconut.png"],
    description:
      "ឪឡឹកសាច់ក្រហម ផ្អែមស្រស់ ជាតិទឹកច្រើន។ ជម្រើសល្អបំផុតសម្រាប់រដូវក្តៅ។",
    nutrition: [
      { label: "កាឡូរី", value: "30 kcal" },
      { label: "ជាតិទឹក", value: "92%" },
      { label: "វីតាមីន C", value: "8 mg" },
      { label: "លីកូពែន", value: "4.5 mg" },
    ],
    variants: [
      { id: "v-half", label: "កន្លះដុំ", priceCents: 99 },
      { id: "v-whole", label: "1 ដុំពេញ", priceCents: 179 },
    ],
  },
  {
    id: "p12",
    slug: "kroch-pursat",
    name: "ក្រូចពោធិសាត់ស្រស់ជូរផ្អែម",
    category: "fruits",
    unit: "គីឡូក្រាម",
    priceCents: 249,
    rating: 4.6,
    reviewCount: 112,
    inStock: true,
    isNew: false,
    popularity: 84,
    addedAt: "2026-04-30",
    images: ["/products/fruits/orange.png", "/products/fruits/banana.png"],
    description:
      "ក្រូចពោធិសាត់សំបកស្តើង ជាតិទឹកច្រើន។ សម្បូរវីតាមីន C ជួយបង្កើនភាពស៊ាំ។",
    nutrition: [
      { label: "កាឡូរី", value: "47 kcal" },
      { label: "វីតាមីន C", value: "53 mg" },
      { label: "ជាតិសរសៃ", value: "2.4 ក្រាម" },
      { label: "ស្ករធម្មជាតិ", value: "9 ក្រាម" },
    ],
    variants: [
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 249 },
      { id: "v-2kg", label: "2 គីឡូក្រាម", priceCents: 459 },
    ],
  },
  {
    id: "p13",
    slug: "tompeang-baychu",
    name: "ទំពាំងបាយជូរគ្មានគ្រាប់",
    category: "fruits",
    unit: "ថង់",
    priceCents: 549,
    originalPriceCents: 699,
    rating: 4.8,
    reviewCount: 89,
    inStock: true,
    isNew: true,
    popularity: 82,
    addedAt: "2026-06-10",
    images: ["/products/fruits/grapes.png", "/products/fruits/strawberry.png"],
    description:
      "ទំពាំងបាយជូរគ្មានគ្រាប់ សំបកស្តើង ផ្អែមល្មម។ លាងស្អាតរួច ងាយស្រួលបរិភោគ។",
    nutrition: [
      { label: "កាឡូរី", value: "69 kcal" },
      { label: "ជាតិសរសៃ", value: "0.9 ក្រាម" },
      { label: "វីតាមីន K", value: "15 mcg" },
      { label: "អង់ទីអុកស៊ីដង់", value: "ខ្ពស់" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 549, originalPriceCents: 699 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 999, originalPriceCents: 1299 },
    ],
  },
  {
    id: "p14",
    slug: "strawberry-sroh",
    name: "ស្ត្របឺរីស្រស់ពីសួនតំបន់ខ្ពង់រលួស",
    category: "fruits",
    unit: "កែស",
    priceCents: 429,
    rating: 4.7,
    reviewCount: 134,
    inStock: true,
    isNew: false,
    popularity: 89,
    addedAt: "2026-05-28",
    images: ["/products/fruits/strawberry.png", "/products/fruits/dragon_fruit.png"],
    description:
      "ស្ត្របឺរីស្រស់ ផ្លែតូចក្រហម ផ្អែមជូរល្មម។ សម្បូរវីតាមីន C និងអង់ទីអុកស៊ីដង់។",
    nutrition: [
      { label: "កាឡូរី", value: "32 kcal" },
      { label: "ជាតិសរសៃ", value: "2.0 ក្រាម" },
      { label: "វីតាមីន C", value: "59 mg" },
      { label: "ស្ករធម្មជាតិ", value: "4.9 ក្រាម" },
    ],
    variants: [
      { id: "v-250g", label: "250 ក្រាម", priceCents: 429 },
      { id: "v-500g", label: "500 ក្រាម", priceCents: 799 },
    ],
  },

  /* ------------------------------------------------------------ pre-cut-packaged */
  {
    id: "p15",
    slug: "sach-ko-sroh",
    name: "សាច់គោស្រស់ពីកសិដ្ឋាន",
    category: "pre-cut-packaged",
    unit: "គីឡូក្រាម",
    priceCents: 4099,
    rating: 4.6,
    reviewCount: 76,
    inStock: true,
    isNew: false,
    popularity: 94,
    addedAt: "2026-05-26",
    images: ["/products/pre-cut-packaged/british-chicken.png", "/products/pre-cut-packaged/chicken-breast.png"],
    description:
      "សាច់គោស្រស់កាត់ថ្មី គ្មានការបំពុលសារធាតុ។ សាច់ទន់ សម្បូរប្រូតេអ៊ីន សម្រាប់អាំង ឬឆា។",
    nutrition: [
      { label: "កាឡូរី", value: "250 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "26 ក្រាម" },
      { label: "ជាតិខ្លាញ់", value: "15 ក្រាម" },
      { label: "ជាតិដែក", value: "2.6 mg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 4099 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 7899 },
    ],
  },
  {
    id: "p16",
    slug: "phlov-moan",
    name: "ភ្លៅមាន់ស្រស់គុណភាពខ្ពស់",
    category: "pre-cut-packaged",
    unit: "គីឡូក្រាម",
    priceCents: 3099,
    originalPriceCents: 3599,
    rating: 4.8,
    reviewCount: 168,
    inStock: true,
    isNew: false,
    popularity: 93,
    addedAt: "2026-05-30",
    images: ["/products/pre-cut-packaged/chicken-breast.png", "/products/pre-cut-packaged/chicken-drumsticks.png"],
    description:
      "ភ្លៅមាន់ស្រស់ត្រជាក់ សាច់ក្រាស់ ស្បែកស្អាត។ សមស្របសម្រាប់អាំង ចៀន ឬស្ងោរ។",
    nutrition: [
      { label: "កាឡូរី", value: "172 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "28 ក្រាម" },
      { label: "ជាតិខ្លាញ់", value: "6 ក្រាម" },
      { label: "វីតាមីន B6", value: "0.5 mg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 3099, originalPriceCents: 3599 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 5899, originalPriceCents: 6899 },
    ],
  },
  {
    id: "p17",
    slug: "sach-chrouk",
    name: "សាច់ជ្រូកសាច់ក្រាស់ស្រស់",
    category: "pre-cut-packaged",
    unit: "គីឡូក្រាម",
    priceCents: 2899,
    rating: 4.5,
    reviewCount: 121,
    inStock: true,
    isNew: false,
    popularity: 87,
    addedAt: "2026-05-04",
    images: ["/products/pre-cut-packaged/pork-breast.png", "/products/pre-cut-packaged/british-chicken.png"],
    description:
      "សាច់ជ្រូកកាត់ថ្មី មានខ្លាញ់ស្តើងល្មម។ សមស្របសម្រាប់អាំង ចៀន ឬធ្វើម្ហូបខ្មែរ។",
    nutrition: [
      { label: "កាឡូរី", value: "242 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "27 ក្រាម" },
      { label: "ជាតិខ្លាញ់", value: "14 ក្រាម" },
      { label: "ធីអាមីន", value: "0.9 mg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 2899 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 5499 },
    ],
  },
  {
    id: "p18",
    slug: "chicken-drumsticks",
    name: "ស្គរមាន់ស្រស់កាត់ចំណឹកហាង",
    category: "pre-cut-packaged",
    unit: "គីឡូក្រាម",
    priceCents: 2599,
    rating: 4.7,
    reviewCount: 98,
    inStock: true,
    isNew: false,
    popularity: 85,
    addedAt: "2026-04-20",
    images: ["/products/pre-cut-packaged/chicken-drumsticks.png", "/products/pre-cut-packaged/chicken-breast.png"],
    description:
      "ស្គរមាន់ស្រស់កាត់ស្អាតរួចរាល់ សាច់ទន់ស្រស់។ សមស្របសម្រាប់អាំង ចៀន ឬស្ងោរ។",
    nutrition: [
      { label: "កាឡូរី", value: "185 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "25 ក្រាម" },
      { label: "ជាតិខ្លាញ់", value: "9 ក្រាម" },
      { label: "ជាតិដែក", value: "1.2 mg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 2599 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 4899 },
    ],
  },

  /* ---------------------------------------------------------------- herbs */
  {
    id: "p19",
    slug: "herb-khmer-mix",
    name: "រម្អិនខ្មែរលាយស្រស់",
    category: "herbs",
    unit: "ក្បាល",
    priceCents: 79,
    rating: 4.9,
    reviewCount: 246,
    inStock: true,
    isNew: false,
    popularity: 97,
    addedAt: "2026-05-22",
    images: ["/products/herbs/herb_khmer1.png", "/products/herbs/herb_khmer2.png"],
    description:
      "រម្អិនខ្មែរលាយស្រស់ រួមមានខ្ញីបៃតង ស្លឹកក្រូច និងម្រេច។ សមស្របសម្រាប់ដាក់ជាម្ហូបខ្មែរ។",
    nutrition: [
      { label: "កាឡូរី", value: "12 kcal" },
      { label: "ជាតិសរសៃ", value: "1.5 ក្រាម" },
      { label: "វីតាមីន K", value: "48 mcg" },
      { label: "អង់ទីអុកស៊ីដង់", value: "មាន" },
    ],
    variants: [
      { id: "v-bunch", label: "1 ក្បាល", priceCents: 79 },
      { id: "v-3bunch", label: "3 ក្បាល", priceCents: 199 },
    ],
  },
  {
    id: "p20",
    slug: "herb-khmer-chilli",
    name: "ម្ទេសស្រស់ពីសួនក្នុងស្រុក",
    category: "herbs",
    unit: "គីឡូក្រាម",
    priceCents: 129,
    rating: 4.8,
    reviewCount: 178,
    inStock: true,
    isNew: false,
    popularity: 91,
    addedAt: "2026-05-10",
    images: ["/products/herbs/herb_khmer2.png", "/products/herbs/herb_khmer3.png"],
    description:
      "ម្ទេសស្រស់ ឈ្ងុយខ្លាំង ពណ៌ក្រហមភ្លឺ។ សមស្របសម្រាប់ធ្វើម្ជូរ ឆា និងទឹកជ្រលក់។",
    nutrition: [
      { label: "កាឡូរី", value: "40 kcal" },
      { label: "វីតាមីន C", value: "144 mg" },
      { label: "កាបូអ៊ីដ្រាត", value: "9 ក្រាម" },
      { label: "កាបស៊ាស៊ីន", value: "មាន" },
    ],
    variants: [
      { id: "v-250g", label: "250 ក្រាម", priceCents: 129 },
      { id: "v-500g", label: "500 ក្រាម", priceCents: 229 },
    ],
  },
  {
    id: "p21",
    slug: "herb-khmer-basil",
    name: "ស្លឹកជីរស្រស់ពីសួន",
    category: "herbs",
    unit: "ចង្កោម",
    priceCents: 69,
    rating: 4.7,
    reviewCount: 156,
    inStock: true,
    isNew: false,
    popularity: 88,
    addedAt: "2026-04-15",
    images: ["/products/herbs/herb_khmer3.png", "/products/herbs/herb_khmer4.png"],
    description:
      "ស្លឹកជីរស្រស់ ឈ្ងុយផ្អាប់ សម្បូរអង់ទីអុកស៊ីដង់។ សមស្របសម្រាប់ដាក់លើម្ហូប និងផ្អែម។",
    nutrition: [
      { label: "កាឡូរី", value: "23 kcal" },
      { label: "វីតាមីន K", value: "415 mcg" },
      { label: "ជាតិដែក", value: "3.2 mg" },
      { label: "កាល់ស្យូម", value: "56 mg" },
    ],
    variants: [
      { id: "v-bunch", label: "1 ចង្កោម", priceCents: 69 },
      { id: "v-3bunch", label: "3 ចង្កោម", priceCents: 179 },
    ],
  },
  {
    id: "p22",
    slug: "herb-khmer-lemongrass",
    name: "សារគុជីរស្រស់",
    category: "herbs",
    unit: "ក្បាល",
    priceCents: 89,
    rating: 4.6,
    reviewCount: 134,
    inStock: true,
    isNew: false,
    popularity: 83,
    addedAt: "2026-04-08",
    images: ["/products/herbs/herb1.png", "/products/herbs/herb2.png"],
    description:
      "សារគុជីរស្រស់ ឈ្ងុយផ្អាប់ សម្បូរអង់ទីអុកស៊ីដង់។ សមស្របសម្រាប់ធ្វើទឹកស៊ុប ឆា និងម្ជូរ។",
    nutrition: [
      { label: "កាឡូរី", value: "30 kcal" },
      { label: "ជាតិសរសៃ", value: "1.8 ក្រាម" },
      { label: "វីតាមីន A", value: "2 mcg" },
      { label: "អង់ទីអុកស៊ីដង់", value: "មាន" },
    ],
    variants: [
      { id: "v-bunch", label: "1 ក្បាល", priceCents: 89 },
      { id: "v-3bunch", label: "3 ក្បាល", priceCents: 219 },
    ],
  },
  {
    id: "p23",
    slug: "herb-khmer-mint",
    name: "ស្លឹកជូរស្រស់ត្រជាក់",
    category: "herbs",
    unit: "ចង្កោម",
    priceCents: 59,
    rating: 4.8,
    reviewCount: 198,
    inStock: true,
    isNew: true,
    popularity: 90,
    addedAt: "2026-06-12",
    images: ["/products/herbs/herb2.png", "/products/herbs/herb_khmer1.png"],
    description:
      "ស្លឹកជូរស្រស់ ត្រជាក់ឈ្ងុយ។ សមស្របសម្រាប់ធ្វើទឹកផ្លែឈើ សាឡាត់ និងតុបតែងម្ហូប។",
    nutrition: [
      { label: "កាឡូរី", value: "7 kcal" },
      { label: "ជាតិសរសៃ", value: "0.9 ក្រាម" },
      { label: "វីតាមីន A", value: "212 mcg" },
      { label: "ហ្វូឡាត", value: "32 mcg" },
    ],
    variants: [
      { id: "v-bunch", label: "1 ចង្កោម", priceCents: 59 },
      { id: "v-3bunch", label: "3 ចង្កោម", priceCents: 149 },
    ],
  },
  {
    id: "p24",
    slug: "herb-khmer-kaffir",
    name: "ស្លឹកក្រូចសើចស្រស់",
    category: "herbs",
    unit: "ក្បាល",
    priceCents: 99,
    rating: 4.5,
    reviewCount: 112,
    inStock: true,
    isNew: false,
    popularity: 76,
    addedAt: "2026-03-28",
    images: ["/products/herbs/herb_khmer4.png"],
    description:
      "ស្លឹកក្រូចសើចស្រស់ ឈ្ងុយខ្លាំង។ សមស្របសម្រាប់ធ្វើការី ម្ជូរ និងទឹកស៊ុប។",
    nutrition: [
      { label: "កាឡូរី", value: "18 kcal" },
      { label: "ជាតិសរសៃ", value: "2.5 ក្រាម" },
      { label: "កាល់ស្យូម", value: "31 mg" },
      { label: "ម៉ាញេស្យូម", value: "12 mg" },
    ],
    variants: [
      { id: "v-bunch", label: "1 ក្បាល", priceCents: 99 },
      { id: "v-3bunch", label: "3 ក្បាល", priceCents: 249 },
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
