import { type Text, type Store, type Order, type Product } from "./model";
export type AdminData = {
  officialIds: string[];
  s: Store;
  orders: Order[];
  reviews: {
    id: string;
    product: string;
    author: string;
    body: Partial<Text>;
    rating: number;
    verified: boolean;
  }[];
  coupons: { id: string; percent: number; active: boolean }[];
  customers: {
    id: string;
    name: string;
    email: string;
    phone: string;
    notes: string;
  }[];
};
export const tabs = {
  overview: ["Vue générale", "نظرة عامة"],
  products: ["Produits", "المنتجات"],
  reviews: ["Avis", "الآراء"],
  orders: ["Commandes", "الطلبات"],
  customers: ["Clients", "العملاء"],
  messages: ["Messages", "الرسائل"],
  newsletter: ["Abonnés", "المشتركون"],
  categories: ["Collections", "المجموعات"],
  coupons: ["Codes promo", "رموز الخصم"],
  delivery_zones: ["Livraison", "التوصيل"],
  recipes: ["Recettes", "الوصفات"],
  banners: ["Bannières", "اللافتات"],
  instagram: ["Instagram", "إنستغرام"],
  settings: ["Paramètres", "الإعدادات"],
} as const;
export type Section = keyof typeof tabs;
export type Editable = Exclude<
  Section,
  "overview" | "orders" | "customers" | "reviews" | "messages" | "newsletter"
>;
export type Entry = {
  draft?: Store["photos"][number];
  id?: string;
  name?: Text;
  image?: string;
  category?: string;
  position?: number;
  percent?: number;
  active?: boolean;
  fee?: number;
  eta?: Text;
  url?: string;
  ingredients?: Text;
  steps?: Text;
  minutes?: number;
  products?: string[];
} & Partial<Product>;
