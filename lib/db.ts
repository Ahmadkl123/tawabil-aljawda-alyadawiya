import "server-only";
import postgres from "postgres";
import { readFileSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import type { PGlite } from "@electric-sql/pglite";
import { cache } from "react";
import { businessDefaults } from "./business";
import catalogPhotos from "./catalog-photos.json";
import type {
  Store,
  Product,
  Account,
  Order,
  Settings,
  Profile,
} from "./model";
export const demo =
  !process.env.DATABASE_URL &&
  !process.env.VERCEL &&
  (process.env.NODE_ENV === "development" || process.env.LOCAL_PREVIEW === "1");
function connect(url: string) {
  return postgres(url, {
    prepare: false,
    max: 3,
    // Supavisor transaction mode can stall with pipelined queries.
    max_pipeline: 1,
    connect_timeout: 10,
    query_timeout: 15,
    idle_timeout: 15,
    ssl: {
      ca: readFileSync(process.cwd() + "/supabase/prod-ca-2021.crt"),
      rejectUnauthorized: true,
    },
    // Actions pass serialized JSON to both drivers. Preserve it when Postgres
    // identifies a parameter as jsonb, instead of encoding a second time.
    types: {
      jsonText: {
        to: 3802,
        from: [3802],
        serialize: (value: unknown) =>
          typeof value === "string" ? value : JSON.stringify(value),
        parse: JSON.parse,
      },
    },
  });
}
const state = globalThis as typeof globalThis & {
  shopPool?: ReturnType<typeof connect>;
  previewDb?: Promise<PGlite>;
};
async function preview() {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite();
  for (const file of [
    "demo/bootstrap.sql",
    ...(await readdir("supabase/migrations"))
      .filter((name) => name.endsWith(".sql"))
      .sort()
      .map((name) => "supabase/migrations/" + name),
    process.env.REGRESSION_FIXTURES === "1"
      ? "tests/regression.sql"
      : "demo/fixtures.sql",
  ])
    await db.exec(await readFile(process.cwd() + "/" + file, "utf8"));
  return db;
}
export async function query<T>(
  sql: string,
  params: (string | number | boolean | null)[] = [],
): Promise<T[]> {
  if (demo) {
    const db = await (state.previewDb ??= preview());
    return (await db.query<T>(sql, params)).rows;
  }
  if (!process.env.DATABASE_URL) throw Error("Configure DATABASE_URL");
  const pool = (state.shopPool ??= connect(process.env.DATABASE_URL));
  return Array.from(await pool.unsafe(sql, params)) as unknown as T[];
}
export const store = cache(
  async (admin = false, home = false): Promise<Store> => {
    const [
      products,
      photos,
      categories,
      recipes,
      zones,
      settings,
      instagram,
      banners,
      reviews,
    ] = await Promise.all([
      query<Product>(
        `select p.*, p.created_at::text as created_at,
 coalesce((select jsonb_agg(v order by v.grams) from product_variants v where v.product=p.id),'[]') variants,
 coalesce((select jsonb_agg(url order by position) from product_images where product=p.id),'[]') images,
 (select coalesce(sum(quantity),0)::int from order_items i join orders o on o.id=i.order_id where i.product=p.id and o.status='delivered') sold
 from products p where p.active or $1 order by p.created_at desc`,
        [admin],
      ),
      // Only approved package photos. Hide them when their product is created,
      // including inactive products that staff have deliberately withheld.
      query<Store["photos"][number]>(
        `select id, name, grams, sources, category, catalog_no, requires_confirmation,
           search_text, seo, coalesce(storage_url, image, '') as image
         from product_drafts d where (image is not null or $1)
           and not exists (select from products p where p.id=d.id)
           and not exists (select from product_images i where $2 and i.url=d.image)
         order by catalog_no`,
        [admin, demo],
      ),
      query<Store["categories"][number]>(
        "select * from categories order by position,id",
      ),
      query<Store["recipes"][number]>("select * from recipes order by id"),
      query<Store["zones"][number]>(
        "select * from delivery_zones where active or $1 order by id",
        [admin],
      ),
      query<{ data: Settings; free_at: number | null }>(
        "select * from settings",
      ),
      admin || home
        ? query<Store["instagram"][number]>(
            "select * from instagram order by id",
          )
        : [],
      admin || home
        ? query<Store["banners"][number]>("select * from banners order by id")
        : [],
      home
        ? query<Store["reviews"][number]>(
            "select r.author,r.body,r.rating from reviews r join orders o on o.id=r.order_id where verified and o.status='delivered' and exists(select from order_items i where i.order_id=o.id and i.product=r.product) order by o.created_at desc, r.id limit 6",
          )
        : [],
    ]);
    // Older environments can still return the retired numbered URLs until
    // the catalog migration is applied. Always resolve them to the new batch.
    const images = new Map(catalogPhotos.map(([id,,,slug]) =>
      [String(id), "/images/products/" + slug] as const));
    function currentImage(url: string) {
      const old = url.match(/^\/images\/official\/(\d\d)\.webp$/);
      return old ? images.get("photo-" + old[1]) ?? "" : url;
    }
    for (const p of products) p.images = p.images.map(currentImage).filter(Boolean);
    for (const photo of photos) photo.image = currentImage(photo.image);
    const present = new Set([...products, ...photos].map((p) => p.category));
    return {
      demo,
      products,
      photos,
      categories: admin ? categories : categories.filter((c) => present.has(c.id)),
      recipes,
      zones,
      settings: {
        ...businessDefaults,
        ...settings[0].data,
      },
      free: settings[0].free_at,
      instagram,
      banners,
      reviews,
    };
  },
);
export async function orders(owner?: string) {
  return query<Order>(
    `select o.id,o.status,o.tracking,o.shipping,o.total,o.subtotal,o.fee,o.discount,o.created_at::text,
(select jsonb_agg(i) from order_items i where i.order_id=o.id) items from orders o ${owner ? "where o.owner=$1" : ""} order by created_at desc`,
    owner ? [owner] : [],
  );
}
export async function account(
  profile: Profile | null,
  page?: string,
): Promise<Account | null> {
  if (!profile) return null;
  const needsContact = page === "compte" || page === "commande";
  const [addresses, history, likes] = await Promise.all([
    needsContact
      ? query<Account["addresses"][number]>(
          `select id,city,address,postal_code as "postalCode",instructions as notes,
            is_default as "isDefault" from addresses where owner=$1
            order by is_default desc,id`,
          [profile.id],
        )
      : [],
    page === "compte" ? orders(profile.id) : [],
    query<{ product: string }>("select product from wishlists where owner=$1", [
      profile.id,
    ]),
  ]);
  return {
    profile: needsContact
      ? {
          name: profile.name,
          phone: profile.phone,
          email: profile.email,
          is_admin: page === "compte" ? profile.is_admin : undefined,
        }
      : {},
    addresses,
    orders: history,
    favorites: likes.map((x) => x.product),
  };
}
