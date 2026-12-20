"use server";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { z } from "zod";
import { contactSchema, type ContactMessage } from "@/lib/contact";
import { query } from "@/lib/db";
import { staff } from "@/lib/auth";

async function networkKey() {
  // Only accept the hosting proxy's trusted header. Never store raw IPs.
  if (!process.env.VERCEL) return null;
  const ip = (await headers())
    .get("x-vercel-forwarded-for")
    ?.split(",")[0]
    .trim();
  if (!ip || !isIP(ip)) return null;
  return createHmac(
    "sha256",
    process.env.CONTACT_RATE_SECRET || process.env.DATABASE_URL!,
  )
    .update("contact-v1:" + ip)
    .digest("hex");
}

export async function submitContact(input: unknown) {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return "invalid" as const;
  const { name, email, phone, message, locale } = parsed.data;
  try {
    const [row] = await query<{ accepted: boolean }>(
      "select public.submit_contact($1,$2,$3,$4,$5,$6) as accepted",
      [name, email, phone, message, locale, await networkKey()],
    );
    return row.accepted ? ("sent" as const) : ("limited" as const);
  } catch {
    return "error" as const;
  }
}

export async function getInbox(page: number) {
  await staff();
  const offset = z.int().min(0).max(1000000).parse(page) * 20;
  const rows = await query<ContactMessage>(
    `select id, created_at::text, full_name, email, phone, message, locale
       from public.contact_messages order by created_at desc,id desc
       limit 21 offset $1`,
    [offset],
  );
  return { messages: rows.slice(0, 20), hasMore: rows.length > 20 };
}

export async function getSubscribers(page: number) {
  await staff();
  const offset = z.int().min(0).max(1000000).parse(page) * 20;
  const rows = await query<{ email: string }>(
    "select email from public.newsletter order by email limit 21 offset $1",
    [offset],
  );
  return {
    emails: rows.slice(0, 20).map((row) => row.email),
    hasMore: rows.length > 20,
  };
}
