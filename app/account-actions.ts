"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { identity, supabase } from "@/lib/auth";
import { demo, query } from "@/lib/db";
import { contact, postalCode } from "@/lib/model";

const delivery = contact
  .pick({ city: true, address: true, notes: true })
  .extend({
    postalCode,
    makeDefault: z.boolean().optional(),
  });
const details = contact.pick({ name: true }).extend({
  phone: z
    .string()
    .max(32)
    .transform((value) => value.replace(/[\s.-]/g, ""))
    .pipe(contact.shape.phone),
});
const request = z.discriminatedUnion("operation", [
  z.object({
    operation: z.literal("profile"),
    target: z.uuid().nullable(),
    payload: z.union([details.extend(delivery.shape), details.strict()]),
  }),
  z.object({
    operation: z.literal("address"),
    target: z.uuid().nullable(),
    payload: delivery,
  }),
  z.object({
    operation: z.enum(["default", "delete"]),
    target: z.uuid(),
    payload: z.object({}).strict(),
  }),
]);

export async function saveCustomer(input: unknown) {
  const u = await identity();
  const r = request.safeParse(input);
  if (!u || !r.success) return "invalid";
  const { operation, target, payload } = r.data;
  try {
    await query("select save_customer_details($1,$2,$3,$4)", [
      u.id,
      operation,
      target,
      JSON.stringify(payload),
    ]);
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "23505")
      return "duplicate";
    return "failed";
  }
  revalidatePath("/", "layout");
  return "saved";
}

const password = z.string().min(8).max(128);
const credentials = z.discriminatedUnion("field", [
  z.object({
    field: z.literal("email"),
    current: password,
    email: z.email().max(250),
  }),
  z.object({
    field: z.literal("password"),
    current: password,
    password,
    confirm: password,
  }),
]);

export async function updateCredentials(input: unknown) {
  const parsed = credentials.safeParse(input);
  if (!parsed.success || demo) return "invalid";
  const fields = parsed.data;
  if (
    fields.field === "password" &&
    (fields.password !== fields.confirm || fields.password === fields.current)
  )
    return "invalid";
  const owner = await identity();
  if (!owner?.email) return "failed";
  const client = await supabase();
  const verified = await client.auth.signInWithPassword({
    email: owner.email,
    password: fields.current,
  });
  if (verified.error || verified.data.user?.id !== owner.id) return "denied";
  const { data, error } = await client.auth.updateUser(
    fields.field === "email"
      ? { email: fields.email }
      : { password: fields.password },
  );
  if (error || data.user?.id !== owner.id) return "failed";
  revalidatePath("/", "layout");
  return fields.field === "email" && data.user.email !== fields.email
    ? "verify"
    : "saved";
}
