import type { Locale } from "@/lib/types";

/** Mock authenticated user, shared across the demo (profile, checkout). */
export const mockUser = {
  name: { km: "សុខ សំណាង", en: "Sok Sannang" } satisfies Record<Locale, string>,
  phone: "012 345 678",
  email: "sok.sannang@example.com",
  address: {
    km: "ផ្ទះលេខ ១២, ផ្លូវ ២៧១, បឹងកក់, ភ្នំពេញ",
    en: "House 12, Street 271, Boeung Kak, Phnom Penh",
  } satisfies Record<Locale, string>,
  memberSince: "2025-03-15",
};
