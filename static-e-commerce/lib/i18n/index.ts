import { en } from "./en";
import { km } from "./km";
import {
  DEFAULT_LOCALE,
  isLocale,
  type Locale,
} from "./locales";

export type { Locale } from "./locales";
export { DEFAULT_LOCALE, isLocale } from "./locales";

/**
 * The shape of a UI dictionary. Both `km` and `en` must conform to this.
 * Strings are widened to `string` so the two dialects can coexist in one record.
 */
export interface Dictionary {
  brand: { name: string; short: string; tagline: string };
  nav: {
    home: string; shop: string; categories: string; cart: string;
    account: string; wishlist: string; search: string; menu: string;
    browseAll: string; close: string; back: string;
  };
  header: {
    searchPlaceholder: string; needHelp: string; phone: string;
    cartLabel: string; wishlistLabel: string; openMenu: string;
  };
  hero: {
    titleLine1: string; titleLine2: string; subtitle: string;
    trustBadge: string; freeDelivery: string;
  };
  sections: {
    shopByCategory: string; featured: string; bestSeller: string;
    leafyGreens: string; rootVegetables: string; fruits: string;
    preCutPackaged: string; herbs: string; dealOfTheMonth: string;
    relatedProducts: string; viewAll: string; seeMore: string;
  };
  promo: {
    blackFridayLabel: string; organicFoodsOrange: string;
    organicFoodsBlue: string; shopNow: string;
    leafyGreensPanelTitle: string; fruitsPanelTitle: string;
    startingFrom: string; endsIn: string; save: string;
  };
  countdown: { days: string; hours: string; minutes: string; seconds: string };
  product: {
    addToCart: string; addedToCart: string; topRatedBadge: string; buyNow: string; quantity: string;
    increase: string; decrease: string; remove: string; inStock: string;
    outOfStock: string; unit: string; size: string; description: string;
    nutrition: string; delivery: string; deliveryBody: string; reviews: string;
    reviewCount: (n: number) => string; newBadge: string; saleBadge: string;
    gallery: string; thumbnail: string; goToImage: (n: number) => string;
    viewCart: string; notFoundTitle: string; notFoundBody: string;
  };
  shop: {
    title: string; resultCount: (n: number) => string; filter: string;
    sort: string; clearAll: string; apply: string; filterTitle: string;
    sortTitle: string; resultsRegion: string; filterCategory: string;
    filterPrice: string; filterRating: string; filterAvailability: string;
    inStockOnly: string; onSaleOnly: string; ratingAndUp: (n: number) => string;
    ratingAny: string; maxPrice: string; searchLabel: (q: string) => string;
    removeFilter: (label: string) => string; emptyTitle: string;
    emptyBody: string;
    sortOptions: {
      popular: string; priceAsc: string; priceDesc: string;
      newest: string; rating: string;
    };
  };
  cart: {
    title: string; itemCount: (n: number) => string; subtotal: string;
    delivery: string; discount: string; total: string; free: string;
    promoPlaceholder: string; promoApply: string;
    promoApplied: (code: string) => string; promoInvalid: string;
    promoRemove: string; checkout: string; continueShopping: string;
    emptyTitle: string; emptyBody: string; linesRegion: string;
    removeLine: (name: string) => string; mockNotice: string;
    addMore: string; size: string; each: string;
  };
  checkout: {
    title: string;
    steps: { delivery: string; payment: string; review: string };
    stepOf: (current: number, total: number) => string;
    next: string; back: string; placeOrder: string;
    fields: {
      province: string; provincePlaceholder: string;
      address: string; addressPlaceholder: string; note: string;
      notePlaceholder: string;
    };
    errors: {
      provinceRequired: string; addressRequired: string;
    };
    payment: {
      title: string; aba: string; abaNote: string; wing: string;
      wingNote: string; card: string; cardNote: string; cod: string;
      codNote: string; scanHint: string; mockNotice: string; pay: string;
    };
    review: {
      title: string; deliverTo: string; payWith: string; items: string;
      edit: string;
    };
    success: {
      title: string; body: string; orderNumber: string; backHome: string;
      mockNotice: string;
    };
    deliveryMethodLabel: string;
    delivery: string;
    pickup: string;
    itemsCount: (n: number) => string;
    subtotal: string;
    deliveryFee: string;
    reviewAddress: string;
    change: string;
    deliveryInstructions: string;
    selectPayment: string;
    totalInclTax: string;
    seeSummary: string;
    home: string;
    work: string;
  };
  footer: {
    about: string; aboutBody: string; company: string; help: string;
    account: string;
    links: {
      aboutUs: string; stores: string; blog: string; contact: string;
      shipping: string; returns: string; faq: string; privacy: string;
      myAccount: string; orders: string; wishlist: string;
    };
    payments: string; copyright: string;
  };
  notFound: { code: string; title: string; body: string; action: string };
  common: {
    loading: string; currencyNote: string; optional: string;
    required: string; styleguide: string;
  };
  profile: {
    title: string; greeting: string; memberSince: string; info: string;
    name: string; phone: string; email: string; address: string;
    edit: string; orders: string; orderNumber: string; orderDate: string;
    orderTotal: string; orderStatus: string; statusDelivered: string;
    statusPending: string; statusCancelled: string; noOrders: string;
    viewDetails: string; logout: string; language: string;
  };
  dashboard: {
    title: string; customerTab: string; driverTab: string;
    statActive: string; statItemsToday: string; statWeekly: string;
    statAssigned: string; statCompleted: string; statRemaining: string;
    activeDeliveries: string; tracking: string; history: string;
    route: string; progress: string;
    statusLabels: {
      pending: string; picked_up: string; in_transit: string;
      arrived: string; delivered: string; cancelled: string;
    };
    eta: string; items: string; total: string; address: string;
    phone: string; driver: string; vehicle: string; timeWindow: string;
    noActive: string; viewDetails: string;
  };
  delivery: {
    title: string; online: string; offline: string; rating: string;
    assigned: string; completed: string; earnings: string; today: string;
    activeList: string; history: string; call: string; navigate: string;
    live: string; account: string; driverApp: string;
    customerInfo: string; orderSummary: string; instructions: string;
    deliveryFee: string; total: string; phone: string;
    itemsCount: (n: number) => string;
    markDelivered: string; confirmDelivery: string; paymentMethod: string;
    qrBank: string; qrBankNote: string; cash: string; cashNote: string;
    awaitingConfirmation: string; awaitingHint: string; paymentConfirmed: string;
    paymentAlreadyConfirmed: string; paymentReceived: string;
    deliveryComplete: string; noActive: string; noActiveHint: string;
    historyList: string; thisWeek: string; thisMonth: string; noHistory: string;
    driverProfile: string; driverId: string; totalDeliveries: string;
    todayEarnings: string; cashCollected: string; bankCollected: string;
    collectedToday: string; vehicleInfo: string; plate: string;
    signOut: string; signedOutNote: string;
    expandOrder: string; swipeUp: string; swipeUpMore: string; swipeDown: string;
    statusActions: {
      pickUp: string; startDelivery: string; markArrived: string; complete: string;
    };
    statusLabels: {
      pending: string; picked_up: string; in_transit: string;
      arrived: string; delivered: string; cancelled: string;
    };
  };
  tracking: {
    title: string; orderNumber: string; estimatedArrival: string;
    driverInfo: string; deliveryAddress: string; instructions: string;
    orderItems: string; subtotal: string; deliveryFee: string; total: string;
    callDriver: string;
    statusLabels: {
      pending: string; picked_up: string; in_transit: string;
      arrived: string; delivered: string; cancelled: string;
    };
    bottomSheet: {
      confirmedTitle: string; confirmedBody: string;
      toPickupTitle: string; toPickupBody: string;
      deliveringTitle: string; deliveringBody: string;
      nearbyTitle: string; nearbyBody: string;
      arrivedTitle: string; arrivedBody: string;
      cancelledTitle: string; cancelledBody: string;
      etaMinutes: (n: number) => string; distance: (km: number) => string;
    };
    menu: { help: string; report: string; leave: string };
    driver: { yourDriver: string; rating: string; call: string; chat: string };
    orderTime: string;
    itemsCount: (n: number) => string;
    stagePickedUp: string;
    stageDelivering: string;
    stageDelivered: string;
    msgPickedUp: string;
    msgDelivering: string;
    msgDelivered: string;
    viewReceipt: string;
    backHome: string;
    minutesShort: string;
    totalTime: string;
    deliveries: string;
    orderSummary: string;
    delivered: string;
  };
  about: {
    heroTag: string;
    heroTitle: string;
    heroSubtitle: string;
    stats: {
      years: { value: string; label: string };
      farmers: { value: string; label: string };
      products: { value: string; label: string };
      satisfaction: { value: string; label: string };
    };
    dealership: {
      badge: string;
      title: string;
      description: string;
      bullet1: string;
      bullet2: string;
      bullet3: string;
    };
    farmerSourcing: {
      badge: string;
      title: string;
      description: string;
      bullet1: string;
      bullet2: string;
      bullet3: string;
    };
    pillars: {
      title: string;
      subtitle: string;
      pillar1Title: string;
      pillar1Desc: string;
      pillar2Title: string;
      pillar2Desc: string;
      pillar3Title: string;
      pillar3Desc: string;
      pillar4Title: string;
      pillar4Desc: string;
    };
    farmerStory: {
      badge: string;
      title: string;
      subtitle: string;
      body: string;
      quote: string;
      photoProofBadge: string;
      provincesTitle: string;
    };
    contact: {
      title: string;
      subtitle: string;
      hotline: string;
      phone: string;
      secondaryPhone: string;
      telegram: string;
      addressLabel: string;
      addressValue: string;
      hoursLabel: string;
      hoursValue: string;
      callNow: string;
      chatTelegram: string;
      shopNow: string;
    };
  };
}

/** Both dictionaries in one map. */
export const dictionaries: Record<Locale, Dictionary> = { km, en };

/** Returns the dictionary for a locale, falling back to the default. */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

/** Resolves a locale candidate (from localStorage, URL, etc.), falling back to
 *  the default when the value is missing or unknown. */
export function resolveLocale(candidate: string | null | undefined): Locale {
  return isLocale(candidate) ? candidate : DEFAULT_LOCALE;
}
