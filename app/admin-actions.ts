"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { staff, supabase } from "@/lib/auth";
import { query, demo } from "@/lib/db";
import { businessFields } from "@/lib/business";
import {
  PhotoAssociationError,
  transferPhoto,
} from "@/lib/official-upload.mjs";
import { slug, statuses } from "@/lib/model";
import catalogPhotos from "@/lib/catalog-photos.json";
import type { Editable } from "@/lib/admin";
const plain = z.string().trim().min(1).max(4000);
export async function orderCount() {
  await staff();
  const [row] = await query<{ count: number }>(
    "select count(*)::int as count from orders",
  );
  return row.count;
}
const bilingual = z.object({ fr: plain, ar: plain });
const image = z
  .string()
  .max(2000)
  .refine((value) => {
    if (catalogPhotos.some(([, , , name]) => value === "/images/products/" + name + ".webp") ||
        ["/images/products/orge-grille-autre.webp", "/images/products/assortiment-epices.webp"].includes(value))
      return true;
    if (demo && /^(spices|blends|collections):[0-5]$/.test(value)) return true;
    try {
      const u = new URL(value);
      return (
        u.protocol === "https:" &&
        !u.username &&
        !u.password &&
        !/["<>]/.test(value)
      );
    } catch {
      return false;
    }
  });
const variant = z
  .object({
    grams: z.int().positive().max(100000),
    price: z.int().positive().max(10000000),
    sale: z.int().positive().nullable().default(null),
    stock: z.int().min(0).max(1000000),
  })
  .refine((v) => v.sale === null || v.sale < v.price);
const product = z.object({
  ownerConfirmed: z.boolean().default(false),
  id: slug,
  name: bilingual.extend({
    unit: z.enum(["g", "ml", "unit"]).optional(),
    pack: z.int().min(1).max(999).optional(),
  }),
  category: slug,
  description: bilingual,
  images: z
    .array(image)
    .min(demo ? 0 : 1)
    .max(15),
  variants: z.array(variant).min(1).max(30),
  active: z.boolean().default(false),
  featured: z.boolean().default(false),
  details: z.record(slug, bilingual).default({}),
});
const json = JSON.stringify;
function refresh() {
  revalidatePath("/", "layout");
  return true;
}
export async function save(
  section: Editable,
  input: unknown,
  previous?: Record<string, number>,
  editingId?: string,
) {
  await staff();
  // Only explicit edits may update an existing record. A stale edit must
  // never recreate an item that another administrator has removed.
  async function write(
    insert: string,
    update: string,
    values: (string | number | boolean)[],
  ) {
    if (editingId !== undefined && editingId !== values[0])
      throw Error("ID mismatch");
    const rows = await query(
      (editingId === undefined ? insert : update) + " returning id",
      values,
    );
    if (!rows.length) throw Error("Record missing");
  }
  try {
    switch (section) {
      case "products": {
        const batch = z
          .array(product)
          .min(1)
          .max(100)
          .parse(Array.isArray(input) ? input : [input]);
        if (previous && batch.length !== 1) return false;
        // Apply the same draft gate to both the editor and bulk imports.
        if (!previous) {
          const pending = await query<{
            id: string;
            name: { fr: string; ar: string };
            catalog_no: number;
          }>(
            "select id,name,catalog_no from product_drafts where requires_confirmation",
          );
          for (const p of batch) {
            const draft = pending.find((d) => d.id === p.id);
            if (
              draft &&
              (!p.ownerConfirmed ||
                ((draft.catalog_no === 12 || (draft.catalog_no >= 81 && draft.catalog_no <= 90)) &&
                  (p.name.fr === draft.name.fr ||
                    p.name.ar === draft.name.ar ||
                    p.category === "a-identifier")))
            )
              return false;
          }
        }
        await query("select write_products($1,$2)", [
          json(batch),
          previous ? json(z.record(z.string(), z.int()).parse(previous)) : null,
        ]);
        break;
      }
      case "categories": {
        const v = z
          .object({ id: slug, name: bilingual, image, position: z.int() })
          .parse(input);
        await write(
          "insert into categories values($1,$2,$3,$4)",
          "update categories set name=$2,image=$3,position=$4 where id=$1",
          [v.id, json(v.name), v.image, v.position],
        );
        break;
      }
      case "coupons": {
        const v = z
          .object({
            id: z
              .string()
              .trim()
              .toUpperCase()
              .regex(/^[A-Z0-9_-]{1,40}$/),
            percent: z.int().min(1).max(100),
            active: z.boolean(),
          })
          .parse(input);
        await write(
          "insert into coupons values($1,$2,$3)",
          "update coupons set percent=$2,active=$3 where id=$1",
          [v.id, v.percent, v.active],
        );
        break;
      }
      case "delivery_zones": {
        const v = z
          .object({
            id: slug,
            name: bilingual,
            fee: z.int().nonnegative(),
            active: z.boolean().default(true),
            eta: bilingual.optional(),
          })
          .parse(input);
        await write(
          "insert into delivery_zones(id,name,fee,active,eta) values($1,$2,$3,$4,$5)",
          "update delivery_zones set name=$2,fee=$3,active=$4,eta=$5 where id=$1",
          [v.id, json(v.name), v.fee, v.active, json(v.eta ?? {})],
        );
        break;
      }
      case "recipes": {
        const v = z
          .object({
            id: slug,
            name: bilingual,
            image,
            minutes: z.int().positive(),
            ingredients: bilingual,
            steps: bilingual,
            products: z.array(slug),
          })
          .parse(input);
        await write(
          "insert into recipes values($1,$2,$3,$4,$5,$6,$7)",
          "update recipes set name=$2,image=$3,minutes=$4,ingredients=$5,steps=$6,products=$7 where id=$1",
          [
            v.id,
            json(v.name),
            v.image,
            v.minutes,
            json(v.ingredients),
            json(v.steps),
            json(v.products),
          ],
        );
        break;
      }
      case "banners": {
        const v = z
          .object({ id: slug, name: bilingual, image, category: slug })
          .parse(input);
        await write(
          "insert into banners values($1,$2,$3,$4)",
          "update banners set name=$2,image=$3,category=$4 where id=$1",
          [v.id, json(v.name), v.image, v.category],
        );
        break;
      }
      case "instagram": {
        const v = z
          .object({
            id: slug,
            image,
            url: z.url().regex(/^https:\/\/(www\.)?instagram\.com\//),
          })
          .parse(input);
        await write(
          "insert into instagram values($1,$2,$3)",
          "update instagram set image=$2,url=$3 where id=$1",
          [v.id, v.image, v.url],
        );
        break;
      }
      case "settings": {
        const { free, ...v } = z
          .object({
            logo: image.optional(),
            team: image.optional(),
            hero: image.optional(),
            announcement: bilingual.optional(),
            history: bilingual.optional(),
            process: bilingual.optional(),
            ...businessFields,
            email: z.email().optional(),
            free: z.int().positive().nullable(),
          })
          .parse(input);
        await query("update settings set data=$1,free_at=$2 where id=1", [
          json(v),
          free,
        ]);
        break;
      }
      default:
        return false;
    }
    return refresh();
  } catch {
    return false;
  }
}
export async function erase(section: string, id: string) {
  await staff();
  if (
    ![
      "categories",
      "products",
      "coupons",
      "delivery_zones",
      "recipes",
      "instagram",
      "banners",
    ].includes(section)
  )
    return false;
  try {
    await query("delete from " + section + " where id=$1", [id]);
    return refresh();
  } catch {
    return false;
  }
}
export async function setStatus(id: string, status: string) {
  await staff();
  if (!Object.hasOwn(statuses, status)) return false;
  try {
    await query("select update_status($1,$2)", [z.uuid().parse(id), status]);
    return refresh();
  } catch {
    return false;
  }
}
// OzonExpress tracking numbers are typed manually by staff only.
export async function setTracking(id: string, value: string) {
  await staff();
  try {
    await query("select set_tracking($1,$2)", [
      z.uuid().parse(id),
      z
        .string()
        .trim()
        .regex(/^[A-Za-z0-9._/-]{0,64}$/)
        .parse(value),
    ]);
    return refresh();
  } catch {
    return false;
  }
}
export async function moderate(id: string, visible: boolean) {
  await staff();
  await query("update reviews set verified=$1 where id=$2", [
    z.boolean().parse(visible),
    z.uuid().parse(id),
  ]);
  return refresh();
}
export async function notes(id: string, value: string) {
  await staff();
  await query("update customers set notes=$1 where id=$2", [
    z.string().max(2000).parse(value),
    z.uuid().parse(id),
  ]);
  return refresh();
}
export async function uploadOfficial(
  id: string,
): Promise<"verified" | "mismatch" | "failed"> {
  await staff();
  if (demo || !slug.safeParse(id).success) return "failed";
  try {
    const [draft] = await query<{
      id: string;
      image: string;
      storage_url: string | null;
      catalog_no: number;
      sources: number[];
    }>(
      "select id,image,storage_url,catalog_no,sources from product_drafts where id=$1",
      [id],
    );
    if (!draft) return "mismatch";
    const client = await supabase();
    await transferPhoto(draft, client.storage.from("shop"), query);
    return "verified";
  } catch (error) {
    if (error instanceof PhotoAssociationError) return "mismatch";
    return "failed";
  }
}

export async function upload(data: FormData) {
  await staff();
  const file = data.get("image");
  if (
    demo ||
    !(file instanceof File) ||
    file.size > 8388608 ||
    !["image/webp", "image/png", "image/jpeg", "image/avif"].includes(file.type)
  )
    return null;
  const client = await supabase();
  const bucket = client.storage.from("shop");
  const path = crypto.randomUUID() + "." + file.type.split("/")[1];
  const { error } = await bucket.upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return null;
  return bucket.getPublicUrl(path).data.publicUrl;
}
