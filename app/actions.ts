"use server";
import { z } from "zod";
import { cookies } from "next/headers";
import { query, demo } from "@/lib/db";
import { identity, previewToken, supabase } from "@/lib/auth";
import { contact, slug } from "@/lib/model";
import { revalidatePath } from "next/cache";
const code = z.string().trim().toUpperCase().max(40);
const quoteInput = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1).max(120),
        qty: z.int().min(1).max(99),
        price: z.int().positive().max(10000000),
      }),
    )
    .min(1)
    .max(50),
  city: z.union([slug, z.literal("")]),
  code,
});

// One snapshot for the basket, delivery threshold, zone and coupon.
// checkout() takes the row locks and recomputes these at confirmation.
export async function quote(input: unknown) {
  const parsed = quoteInput.safeParse(input);
  if (!parsed.success) return null;
  const { items, city, code } = parsed.data;
  if (new Set(items.map((i) => i.id)).size !== items.length) return null;
  const [row] = await query<{
    subtotal: number;
    valid: boolean;
    fee: number | null;
    threshold: number | null;
    percent: number | null;
  }>(
    `select sum(coalesce(v.sale,v.price)::bigint * i.qty)::float8 subtotal,
    bool_and(p.active and v.stock >= i.qty and coalesce(v.sale,v.price)=i.price) valid,
    (select fee from delivery_zones where id=$2) fee,
    (select free_at from settings where id=1) threshold,
    (select percent from coupons where id=$3 and active) percent
    from jsonb_to_recordset($1::jsonb) i(id text, qty int, price int)
    join product_variants v on v.id=i.id join products p on p.id=v.product
    having count(*)=$4`,
    [JSON.stringify(items), city, code, items.length],
  );
  if (!row?.valid || (city && row.fee === null)) return null;
  const { subtotal, threshold, percent } = row;
  const discount = code && percent ? Math.round((subtotal * percent) / 100) : 0;
  const fee = !city
    ? null
    : threshold && subtotal - discount >= threshold
      ? 0
      : row.fee;
  const total = fee === null ? null : subtotal - discount + fee;
  if (subtotal + (fee ?? 0) > 2147483647) return null;
  return { subtotal, discount, fee, total, invalidCode: !!code && !percent };
}
export async function availableNow(id: string, qty: number, expected: number) {
  return !!(await quote({
    items: [{ id, qty, price: expected }],
    city: "",
    code: "",
  }));
}
const checkout = z.object({
  contact,
  basket: z
    .array(
      z.object({ id: z.string().min(1).max(120), qty: z.int().min(1).max(99) }),
    )
    .min(1)
    .max(50),
  ticket: z.uuid(),
  code,
  total: z.int().nonnegative(),
});
export async function place(input: unknown) {
  const result = checkout.safeParse(input);
  if (!result.success) return null;
  const data = result.data;
  const user = await identity();
  try {
    const [row] = await query<{ ref: string }>(
      "select checkout($1,$2,$3,$4,$5,$6) ref",
      [
        data.ticket,
        user?.id ?? null,
        JSON.stringify({
          ...data.contact,
          phone: data.contact.phone.replace(/^\+?212/, "0"),
        }),
        JSON.stringify(data.basket),
        data.code,
        data.total,
      ],
    );
    revalidatePath("/", "layout");
    return row.ref;
  } catch {
    return null;
  }
}
export async function review(input: unknown) {
  const person = await identity();
  const parsed = z
    .object({
      id: z.uuid(),
      product: slug,
      lang: z.enum(["ar", "fr"]),
      body: z.string().trim().min(3).max(1500),
      author: z.string().trim().min(2).max(60),
      rating: z.int().min(1).max(5),
    })
    .safeParse(input);
  if (!parsed.success || !person) return false;
  const r = parsed.data;
  const rows = await query(
    `insert into reviews(order_id,product,author,body,rating)
select o.id,p.id,$3,$4,$5 from orders o join products p on p.id=$2
where o.id=$1 and o.owner=$6 and o.status='delivered' and exists(select from order_items i where i.order_id=o.id and i.product=p.id)
on conflict do nothing returning id`,
    [
      r.id,
      r.product,
      r.author,
      JSON.stringify({ [r.lang]: r.body }),
      r.rating,
      person.id,
    ],
  );
  return rows.length === 1;
}
export async function subscribe(email: string, website: string) {
  const parsed = z.string().trim().max(250).pipe(z.email()).safeParse(email);
  if (website !== "" || !parsed.success) return false;
  try {
    await query(
      "insert into newsletter(email) values($1) on conflict do nothing",
      [parsed.data.toLowerCase()],
    );
    return true;
  } catch {
    return false;
  }
}
export async function login(
  email: string,
  password: string,
  register: boolean,
) {
  if (
    !z.email().max(250).safeParse(email).success ||
    !z.string().min(8).max(128).safeParse(password).success
  )
    return "error";
  if (demo) {
    const token = previewToken();
    if (
      !token ||
      register ||
      password !== process.env.DEMO_ADMIN_PASSWORD ||
      email !== "admin@example.test"
    )
      return "error";
    (await cookies()).set("preview", token, {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 3600,
    });
  } else {
    const auth = await supabase();
    const { data, error } = register
      ? await auth.auth.signUp({ email, password })
      : await auth.auth.signInWithPassword({ email, password });
    if (error) return "error";
    if (!data.session) return "verify";
  }
  revalidatePath("/", "layout");
  return "ok";
}
export async function logout() {
  if (demo) (await cookies()).delete("preview");
  else await (await supabase()).auth.signOut();
  revalidatePath("/", "layout");
}
export async function saveProfile(data: unknown) {
  const u = await identity();
  if (!u) return false;
  const r = contact
    .pick({ name: true, phone: true })
    .extend({ city: z.string().max(80), address: z.string().max(400) })
    .safeParse(data);
  if (!r.success) return false;
  const { name, phone, city, address } = r.data;
  await query("update profiles set name=$1,phone=$2 where id=$3", [
    name,
    phone,
    u.id,
  ]);
  if (city && address)
    await query(
      "insert into addresses(owner,city,address) values($1,$2,$3) on conflict do nothing",
      [u.id, city, address],
    );
  revalidatePath("/", "layout");
  return true;
}
export async function removeAddress(id: string) {
  const u = await identity();
  if (u)
    await query("delete from addresses where owner=$1 and id=$2", [
      u.id,
      z.uuid().parse(id),
    ]);
  revalidatePath("/", "layout");
}
export async function favorite(id: string, add: boolean) {
  const u = await identity();
  if (u)
    await query(
      add
        ? "insert into wishlists(owner,product) values($1,$2) on conflict do nothing"
        : "delete from wishlists where owner=$1 and product=$2",
      [u.id, slug.parse(id)],
    );
  revalidatePath("/", "layout");
}
export async function track(id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  return (
    (
      await query<{ status: keyof typeof import("@/lib/model").statuses }>(
        "select status from orders where id=$1",
        [id],
      )
    )[0]?.status ?? null
  );
}
