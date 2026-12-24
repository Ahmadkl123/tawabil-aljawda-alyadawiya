import { z } from "zod";
export type Lang = "fr" | "ar";
export type Text = Record<Lang, string>;
export const tr =
  (lang: Lang) =>
  (...words: [string, string]) =>
    words[lang === "fr" ? 0 : 1];
export const money = (value: number) =>
  new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 }).format(
    value / 100,
  ) + " DH";
// The existing integer variant size is in the product's selling unit.
// checkout snapshots the full bilingual label, keeping old orders readable
// even if staff later change the unit or number of pieces per pack.
export type ProductLabel = Text & {
  unit?: "g" | "ml" | "unit";
  pack?: number;
};
export function weight(value: number, l: Lang, label?: ProductLabel) {
  const t = tr(l);
  const pack = label?.pack ?? 1;
  const prefix = pack > 1 ? pack + " × " : "";
  if (label?.unit === "ml") return prefix + value + t(" ml", " مل");
  if (label?.unit === "unit")
    return (
      prefix +
      value +
      t(value === 1 ? " unité" : " unités", value === 1 ? " وحدة" : " وحدات")
    );
  return (
    prefix +
    (value >= 1000 ? value / 1000 + t(" kg", " كغ") : value + t(" g", " غ"))
  );
}
export function formatKey(size: number, label: ProductLabel) {
  return (label.unit ?? "g") === "g" && (label.pack ?? 1) === 1
    ? String(size)
    : [size, label.unit ?? "g", label.pack ?? 1].join("-");
}
export const slug = z.string().regex(/^[a-z0-9-]{1,80}$/);
export const postalCode = z.string().trim().regex(/^(?:[0-9]{5})?$/);
export const contact = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^(?:0|\+?212)[567]\d{8}$/),
  city: slug,
  address: z.string().trim().min(5).max(400),
  postalCode: postalCode.optional(),
  email: z.union([z.literal(""), z.email().max(250)]),
  notes: z.string().max(500),
});
export type Contact = z.infer<typeof contact>;
export type Variant = {
  id: string;
  grams: number;
  stock: number;
  price: number;
  sale: number | null;
};
export type Product = {
  id: string;
  name: ProductLabel;
  description: Text;
  category: string;
  details: Record<string, Text>;
  images: string[];
  variants: Variant[];
  featured: boolean;
  active: boolean;
  sold: number;
  created_at: string;
};
export type Category = {
  id: string;
  name: Text;
  image: string;
  position: number;
};
export type Zone = {
  id: string;
  name: Text;
  fee: number;
  active: boolean;
  eta?: Text;
};
export type Recipe = {
  id: string;
  name: Text;
  image: string;
  minutes: number;
  ingredients: Text;
  steps: Text;
  products: string[];
};
export type Settings = {
  logo?: string;
  brand: Text;
  whatsapp: string;
  phone: string;
  instagram: string;
  facebook: string;
  email?: string;
  announcement?: Text;
  history?: Text;
  process?: Text;
  team?: string;
  hero?: string;
};
export type Store = {
  photos: {
    id: string;
    name: Text;
    category: string;
    catalog_no: number;
    requires_confirmation: boolean;
    search_text: string;
    seo: Text;
    image: string;
    grams: number | null;
    sources: number[];
  }[];
  categories: Category[];
  products: Product[];
  recipes: Recipe[];
  zones: Zone[];
  settings: Settings;
  free: number | null;
  demo: boolean;
  instagram: { id: string; image: string; url: string }[];
  banners: { id: string; name: Text; image: string; category: string }[];
  reviews: { author: string; body: Text; rating: number }[];
};
export const statuses = {
  pending: ["En attente", "قيد الانتظار"],
  confirmed: ["Confirmée", "مؤكد"],
  preparing: ["En préparation", "قيد التحضير"],
  sent: ["Expédiée", "تم الشحن"],
  delivered: ["Livrée", "تم التسليم"],
  cancelled: ["Annulée", "ملغى"],
  returned: ["Retournée", "مرتجعة"],
} as const;
export const finalStatuses = ["delivered", "cancelled", "returned"] as const;
// Times are shown in Morocco's only local zone.
export function moment(value: string, l: Lang) {
  const raw = value.trim().replace(" ", "T").replace(/\+00$/, "Z");
  const date = new Date(/[Z]|[+-]\d{2}:?\d{2}$/.test(raw) ? raw : raw + "Z");
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(l === "fr" ? "fr-MA" : "ar-MA", {
        timeZone: "Africa/Casablanca",
        dateStyle: "short",
        timeStyle: "short",
      }).format(date);
}
export type Tracked = {
  status: keyof typeof statuses;
  tracking: string;
};
export type Order = Tracked & {
  id: string;
  total: number;
  fee: number;
  discount: number;
  subtotal: number;
  shipping: Contact;
  created_at: string;
  items: {
    product: string;
    name: ProductLabel;
    grams: number;
    quantity: number;
    price: number;
  }[];
};
export type Profile = {
  id: string;
  name: string;
  phone: string;
  is_admin: boolean;
  email: string;
};
export type SavedAddress = {
  id: string;
  city: string;
  address: string;
  postalCode: string;
  notes: string;
  isDefault: boolean;
};
export type Account = {
  profile: Partial<Omit<Profile, "id">>;
  addresses: SavedAddress[];
  orders: Order[];
  favorites: string[];
};
export const fields = {
  ingredients: ["Ingrédients", "المكونات"],
  allergens: ["Allergènes", "مسببات الحساسية"],
  origin: ["Origine", "المنشأ"],
  preparation: ["Préparation", "طريقة التحضير"],
  dishes: ["Suggestions", "أطباق مقترحة"],
  storage: ["Conservation", "التخزين"],
  expiry: ["Durée de conservation", "مدة الصلاحية"],
} as const;
export const price = (v: Variant) => v.sale ?? v.price;
export function whatsapp(phone: string, message: string) {
  return (
    "https://wa.me/" +
    phone.replace(/\D/g, "") +
    "?text=" +
    encodeURIComponent(message)
  );
}
export const shopTitle = (l: Lang) =>
  tr(l)("Produits Jawda Yadaouia", "منتوجات الجودة اليدوية للتوابل والكسكس");
