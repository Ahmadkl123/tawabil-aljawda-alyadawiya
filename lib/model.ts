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
export const weight = (g: number, l: Lang) =>
  g >= 1000 ? g / 1000 + tr(l)(" kg", " كغ") : g + tr(l)(" g", " غ");
export const slug = z.string().regex(/^[a-z0-9-]{1,80}$/);
export const contact = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^(?:0|\+?212)[567]\d{8}$/),
  city: slug,
  address: z.string().trim().min(5).max(400),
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
  name: Text;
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
export type Zone = { id: string; name: Text; fee: number };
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
} as const;
export type Order = {
  id: string;
  status: keyof typeof statuses;
  total: number;
  fee: number;
  discount: number;
  subtotal: number;
  shipping: Contact;
  created_at: string;
  items: {
    product: string;
    name: Text;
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
export type Account = {
  profile: Partial<Omit<Profile, "id">>;
  addresses: { city: string; address: string; id: string }[];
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
