import type { Product } from "@/lib/types";

/**
 * 24 mock products across the six categories. Prices are integer cents.
 *
 * All copy is Khmer. Numerals stay Western so prices, ratings and quantities
 * remain scannable and consistent with the `$1.50` price format.
 */
export const products: Product[] = [
  /* ------------------------------------------------------------ vegetables */
  {
    id: "p01",
    slug: "brocoli-sroh",
    name: "ផ្កាខាត់ណាបារាំងស្រស់ពីសួន",
    category: "vegetables",
    unit: "គីឡូក្រាម",
    priceCents: 299,
    originalPriceCents: 399,
    rating: 4.8,
    reviewCount: 128,
    inStock: true,
    isNew: false,
    popularity: 96,
    addedAt: "2026-05-02",
    images: ["/placeholders/broccoli.svg", "/placeholders/panel-vegetables.svg"],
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
    category: "vegetables",
    unit: "ក្បាល",
    priceCents: 99,
    rating: 4.9,
    reviewCount: 214,
    inStock: true,
    isNew: false,
    popularity: 92,
    addedAt: "2026-04-18",
    images: ["/placeholders/cabbage.svg", "/placeholders/panel-vegetables.svg"],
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
    slug: "karot-organic",
    name: "ការ៉ុតសរីរាង្គពីសួនស្រស់",
    category: "vegetables",
    unit: "គីឡូក្រាម",
    priceCents: 199,
    rating: 4.8,
    reviewCount: 96,
    inStock: true,
    isNew: false,
    popularity: 88,
    addedAt: "2026-04-26",
    images: ["/placeholders/carrot.svg", "/placeholders/panel-vegetables.svg"],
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
    id: "p04",
    slug: "spey-nat",
    name: "ស្ពៃណាតស្លឹកខ្ចីមានទឹកសន្សើម",
    category: "vegetables",
    unit: "ចង្កោម",
    priceCents: 69,
    rating: 4.6,
    reviewCount: 74,
    inStock: true,
    isNew: false,
    popularity: 80,
    addedAt: "2026-04-11",
    images: ["/placeholders/spinach.svg", "/placeholders/panel-vegetables.svg"],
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
    id: "p05",
    slug: "beetroot-sroh",
    name: "ប៊ីតរូតស្រស់រាងមូលពណ៌ស្វាយ",
    category: "vegetables",
    unit: "គីឡូក្រាម",
    priceCents: 299,
    originalPriceCents: 359,
    rating: 4.7,
    reviewCount: 58,
    inStock: true,
    isNew: false,
    popularity: 72,
    addedAt: "2026-03-30",
    images: ["/placeholders/beetroot.svg", "/placeholders/panel-vegetables.svg"],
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
    id: "p06",
    slug: "pengpoah-sroh",
    name: "ប៉េងប៉ោះទុំពណ៌ក្រហមស្រស់",
    category: "vegetables",
    unit: "គីឡូក្រាម",
    priceCents: 149,
    rating: 4.5,
    reviewCount: 141,
    inStock: true,
    isNew: false,
    popularity: 90,
    addedAt: "2026-05-08",
    images: ["/placeholders/tomato.svg", "/placeholders/panel-vegetables.svg"],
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
    id: "p07",
    slug: "trasork-sroh",
    name: "ត្រសក់ខ្ចីស្រស់ពីចម្ការ",
    category: "vegetables",
    unit: "គីឡូក្រាម",
    priceCents: 129,
    rating: 4.4,
    reviewCount: 63,
    inStock: false,
    isNew: false,
    popularity: 66,
    addedAt: "2026-03-22",
    images: ["/placeholders/cucumber.svg", "/placeholders/panel-vegetables.svg"],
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

  /* ---------------------------------------------------------------- fruits */
  {
    id: "p08",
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
    images: ["/placeholders/banana.svg", "/placeholders/promo-produce.svg"],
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
    id: "p09",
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
    images: ["/placeholders/mango.svg", "/placeholders/promo-produce.svg"],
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
    id: "p10",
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
    images: ["/placeholders/watermelon.svg", "/placeholders/promo-produce.svg"],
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
    id: "p11",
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
    images: ["/placeholders/orange.svg", "/placeholders/promo-produce.svg"],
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
    id: "p12",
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
    images: ["/placeholders/grapes.svg", "/placeholders/promo-produce.svg"],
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
    id: "p13",
    slug: "pom-krohom",
    name: "ផ្លែប៉ោមក្រហមស្រស់នាំចូល",
    category: "fruits",
    unit: "គីឡូក្រាម",
    priceCents: 429,
    rating: 4.7,
    reviewCount: 134,
    inStock: true,
    isNew: false,
    popularity: 78,
    addedAt: "2026-04-06",
    images: ["/placeholders/apple.svg", "/placeholders/promo-produce.svg"],
    description:
      "ផ្លែប៉ោមក្រហម សាច់រឹងស្រួយ ផ្អែមជូរល្មម។ រក្សាទុកក្នុងទូទឹកកកបានយូរ។",
    nutrition: [
      { label: "កាឡូរី", value: "52 kcal" },
      { label: "ជាតិសរសៃ", value: "2.4 ក្រាម" },
      { label: "វីតាមីន C", value: "5 mg" },
      { label: "ស្ករធម្មជាតិ", value: "10 ក្រាម" },
    ],
    variants: [
      { id: "v-4pc", label: "4 ផ្លែ", priceCents: 429 },
      { id: "v-8pc", label: "8 ផ្លែ", priceCents: 799 },
    ],
  },

  /* ------------------------------------------------------------------ meat */
  {
    id: "p14",
    slug: "sach-ko-sroh",
    name: "សាច់គោស្រស់ពីកសិដ្ឋាន",
    category: "meat",
    unit: "គីឡូក្រាម",
    priceCents: 4099,
    rating: 4.6,
    reviewCount: 76,
    inStock: true,
    isNew: false,
    popularity: 94,
    addedAt: "2026-05-26",
    images: ["/placeholders/beef.svg", "/placeholders/panel-meat.svg"],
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
    id: "p15",
    slug: "phlov-moan",
    name: "ភ្លៅមាន់ស្រស់គុណភាពខ្ពស់",
    category: "meat",
    unit: "គីឡូក្រាម",
    priceCents: 3099,
    originalPriceCents: 3599,
    rating: 4.8,
    reviewCount: 168,
    inStock: true,
    isNew: false,
    popularity: 93,
    addedAt: "2026-05-30",
    images: ["/placeholders/chicken.svg", "/placeholders/panel-meat.svg"],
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
    id: "p16",
    slug: "sach-chiem",
    name: "សាច់ចៀមឆ្អឹងជំនីរស្រស់",
    category: "meat",
    unit: "គីឡូក្រាម",
    priceCents: 6099,
    rating: 4.9,
    reviewCount: 42,
    inStock: true,
    isNew: true,
    popularity: 70,
    addedAt: "2026-06-14",
    images: ["/placeholders/lamb.svg", "/placeholders/panel-meat.svg"],
    description:
      "សាច់ចៀមឆ្អឹងជំនីរ កាត់ស្អាតរួចរាល់។ រសជាតិខ្លាំង សមស្របសម្រាប់អាំងចង្ក្រាន។",
    nutrition: [
      { label: "កាឡូរី", value: "294 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "25 ក្រាម" },
      { label: "ជាតិខ្លាញ់", value: "21 ក្រាម" },
      { label: "ស័ង្កសី", value: "4 mg" },
    ],
    variants: [
      { id: "v-500g", label: "500 ក្រាម", priceCents: 6099 },
      { id: "v-1kg", label: "1 គីឡូក្រាម", priceCents: 11799 },
    ],
  },
  {
    id: "p17",
    slug: "sach-chrouk",
    name: "សាច់ជ្រូកសាច់ក្រាស់ស្រស់",
    category: "meat",
    unit: "គីឡូក្រាម",
    priceCents: 2899,
    rating: 4.5,
    reviewCount: 121,
    inStock: true,
    isNew: false,
    popularity: 87,
    addedAt: "2026-05-04",
    images: ["/placeholders/pork.svg", "/placeholders/panel-meat.svg"],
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

  /* ----------------------------------------------------------------- dairy */
  {
    id: "p18",
    slug: "tuk-dohko-sroh",
    name: "ទឹកដោះគោស្រស់ 100% ធម្មជាតិ",
    category: "dairy",
    unit: "លីត្រ",
    priceCents: 249,
    rating: 4.8,
    reviewCount: 203,
    inStock: true,
    isNew: false,
    popularity: 91,
    addedAt: "2026-05-10",
    images: ["/placeholders/milk.svg"],
    description:
      "ទឹកដោះគោស្រស់ 100% គ្មានជាតិស្ករបន្ថែម។ សម្បូរកាល់ស្យូម ជួយពង្រឹងឆ្អឹង។",
    nutrition: [
      { label: "កាឡូរី", value: "61 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "3.2 ក្រាម" },
      { label: "កាល់ស្យូម", value: "113 mg" },
      { label: "ជាតិខ្លាញ់", value: "3.3 ក្រាម" },
    ],
    variants: [
      { id: "v-1l", label: "1 លីត្រ", priceCents: 249 },
      { id: "v-2l", label: "2 លីត្រ", priceCents: 469 },
    ],
  },
  {
    id: "p19",
    slug: "pong-moan",
    name: "ពងមាន់ស្រស់ពីកសិដ្ឋានធម្មជាតិ",
    category: "dairy",
    unit: "កែស",
    priceCents: 329,
    originalPriceCents: 389,
    rating: 4.7,
    reviewCount: 174,
    inStock: true,
    isNew: false,
    popularity: 89,
    addedAt: "2026-04-22",
    images: ["/placeholders/egg.svg"],
    description:
      "ពងមាន់ស្រស់ សំបករឹង ពណ៌លឿងខ្លាំង។ មកពីមាន់ចិញ្ចឹមដោយធម្មជាតិ គ្មានអង់ទីប៊ីយោទិច។",
    nutrition: [
      { label: "កាឡូរី", value: "155 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "13 ក្រាម" },
      { label: "ជាតិខ្លាញ់", value: "11 ក្រាម" },
      { label: "វីតាមីន D", value: "2 mcg" },
    ],
    variants: [
      { id: "v-10", label: "10 គ្រាប់", priceCents: 329, originalPriceCents: 389 },
      { id: "v-30", label: "30 គ្រាប់", priceCents: 899, originalPriceCents: 1099 },
    ],
  },
  {
    id: "p20",
    slug: "tuk-dohko-chou",
    name: "ទឹកដោះគោជូរផ្លែឈើ",
    category: "dairy",
    unit: "កែស",
    priceCents: 189,
    rating: 4.5,
    reviewCount: 87,
    inStock: true,
    isNew: false,
    popularity: 74,
    addedAt: "2026-04-02",
    images: ["/placeholders/yogurt.svg"],
    description:
      "ទឹកដោះគោជូរលាយផ្លែឈើ សម្បូរប្រូបាយអូទិច។ ជួយប្រព័ន្ធរំលាយអាហារ ជាអាហារសម្រន់សុខភាព។",
    nutrition: [
      { label: "កាឡូរី", value: "97 kcal" },
      { label: "ប្រូតេអ៊ីន", value: "9 ក្រាម" },
      { label: "កាល់ស្យូម", value: "110 mg" },
      { label: "ប្រូបាយអូទិច", value: "មាន" },
    ],
    variants: [
      { id: "v-4cup", label: "4 កែស", priceCents: 189 },
      { id: "v-8cup", label: "8 កែស", priceCents: 349 },
    ],
  },

  /* ---------------------------------------------------------------- drinks */
  {
    id: "p21",
    slug: "tuk-kroch-sroh",
    name: "ទឹកក្រូចស្រស់គ្មានជាតិស្ករ",
    category: "drinks",
    unit: "ដប",
    priceCents: 279,
    originalPriceCents: 329,
    rating: 4.8,
    reviewCount: 118,
    inStock: true,
    isNew: false,
    popularity: 85,
    addedAt: "2026-05-18",
    images: ["/placeholders/orange-juice.svg"],
    description:
      "ទឹកក្រូចច្របាច់ស្រស់ គ្មានជាតិស្ករបន្ថែម គ្មានសារធាតុរក្សាទុក។ សម្បូរវីតាមីន C។",
    nutrition: [
      { label: "កាឡូរី", value: "45 kcal" },
      { label: "វីតាមីន C", value: "50 mg" },
      { label: "ស្ករធម្មជាតិ", value: "8 ក្រាម" },
      { label: "ជាតិទឹក", value: "88%" },
    ],
    variants: [
      { id: "v-350ml", label: "350 មីលីលីត្រ", priceCents: 279, originalPriceCents: 329 },
      { id: "v-1l", label: "1 លីត្រ", priceCents: 649, originalPriceCents: 799 },
    ],
  },
  {
    id: "p22",
    slug: "tuk-dong-sroh",
    name: "ទឹកដូងស្រស់ពីដើម",
    category: "drinks",
    unit: "ដុំ",
    priceCents: 149,
    rating: 4.9,
    reviewCount: 246,
    inStock: true,
    isNew: false,
    popularity: 97,
    addedAt: "2026-05-22",
    images: ["/placeholders/coconut-water.svg"],
    description:
      "ទឹកដូងខ្ចីស្រស់ បើករួចរាល់ ផ្តល់អេឡិចត្រូលីតធម្មជាតិ។ ជួយបំពេញជាតិទឹកបានល្អ។",
    nutrition: [
      { label: "កាឡូរី", value: "19 kcal" },
      { label: "ប៉ូតាស្យូម", value: "250 mg" },
      { label: "ជាតិស្ករ", value: "2.6 ក្រាម" },
      { label: "ម៉ាញេស្យូម", value: "25 mg" },
    ],
    variants: [
      { id: "v-1pc", label: "1 ដុំ", priceCents: 149 },
      { id: "v-3pc", label: "3 ដុំ", priceCents: 399 },
    ],
  },

  /* --------------------------------------------------------------- grocery */
  {
    id: "p23",
    slug: "angkor-phka-romduol",
    name: "អង្ករផ្កាម្លិះក្រអូបពិសេស",
    category: "grocery",
    unit: "ថង់",
    priceCents: 1899,
    rating: 4.9,
    reviewCount: 331,
    inStock: true,
    isNew: false,
    popularity: 99,
    addedAt: "2026-04-14",
    images: ["/placeholders/rice.svg"],
    description:
      "អង្ករផ្កាម្លិះក្រអូប គ្រាប់វែងស្មើ។ ដាំរួចទន់ល្មម ក្រអូបខ្លាំង ជាអង្ករល្អបំផុតរបស់កម្ពុជា។",
    nutrition: [
      { label: "កាឡូរី", value: "130 kcal" },
      { label: "កាបូអ៊ីដ្រាត", value: "28 ក្រាម" },
      { label: "ប្រូតេអ៊ីន", value: "2.7 ក្រាម" },
      { label: "ជាតិសរសៃ", value: "0.4 ក្រាម" },
    ],
    variants: [
      { id: "v-5kg", label: "5 គីឡូក្រាម", priceCents: 1899 },
      { id: "v-10kg", label: "10 គីឡូក្រាម", priceCents: 3599 },
      { id: "v-25kg", label: "25 គីឡូក្រាម", priceCents: 8499 },
    ],
  },
  {
    id: "p24",
    slug: "breng-chamnai",
    name: "ប្រេងចម្អិនអាហារពីបន្លែ",
    category: "grocery",
    unit: "ដប",
    priceCents: 429,
    originalPriceCents: 499,
    rating: 4.4,
    reviewCount: 92,
    inStock: true,
    isNew: false,
    popularity: 68,
    addedAt: "2026-03-16",
    images: ["/placeholders/cooking-oil.svg"],
    description:
      "ប្រេងចម្អិនអាហារពីបន្លែ 100% ច្បាស់ថ្លា គ្មានក្លិន។ សមស្របសម្រាប់ចៀន ឆា និងធ្វើសាឡាត់។",
    nutrition: [
      { label: "កាឡូរី", value: "884 kcal" },
      { label: "ជាតិខ្លាញ់", value: "100 ក្រាម" },
      { label: "វីតាមីន E", value: "15 mg" },
      { label: "ខ្លាញ់ឆ្អែត", value: "ទាប" },
    ],
    variants: [
      { id: "v-1l", label: "1 លីត្រ", priceCents: 429, originalPriceCents: 499 },
      { id: "v-2l", label: "2 លីត្រ", priceCents: 799, originalPriceCents: 949 },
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
