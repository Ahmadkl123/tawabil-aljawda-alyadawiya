import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createHmac } from "node:crypto";
import { demo, query } from "./db";
import type { Profile } from "./model";
export async function supabase() {
  const jar = await cookies();
  return createServerClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => jar.getAll(),
        setAll: (items) => {
          try {
            for (const { name, value, options } of items)
              jar.set(name, value, options);
          } catch {
            /* Proxy handles refresh in Server Components. */
          }
        },
      },
    },
  );
}
export function previewToken() {
  const secret = process.env.DEMO_ADMIN_PASSWORD;
  if (demo && secret && secret.length >= 16)
    return createHmac("sha256", secret)
      .update("local-shop-admin")
      .digest("hex");
}
export async function identity(): Promise<Profile | null> {
  let id: string,
    email = "";
  if (demo) {
    const token = previewToken();
    if (!token || (await cookies()).get("preview")?.value !== token)
      return null;
    id = "00000000-0000-4000-8000-000000000001";
    email = "admin@example.test";
  } else {
    const {
      data: { user },
    } = await (await supabase()).auth.getUser();
    if (!user) return null;
    id = user.id;
    email = user.email ?? "";
  }
  const [profile] = await query<Profile>("select * from profiles where id=$1", [
    id,
  ]);
  if (!profile)
    await query("insert into profiles(id) values($1) on conflict do nothing", [
      id,
    ]);
  return {
    ...(profile ?? { id, name: "", phone: "", is_admin: false }),
    email,
  };
}
export async function staff() {
  const person = await identity();
  if (!person?.is_admin) throw Error("Forbidden");
  return person;
}
