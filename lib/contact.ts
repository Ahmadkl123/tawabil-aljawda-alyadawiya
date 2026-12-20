import { z } from "zod";
import type { Lang } from "./model";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .max(120)
    .regex(/^[^\r\n]*$/u),
  email: z.string().trim().max(254).pipe(z.email()),
  phone: z
    .string()
    .trim()
    .max(32)
    .refine((value) => !value || /[0-9٠-٩]/.test(value))
    .transform((value) =>
      value
        .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
        .replace(/[\s().-]/g, ""),
    )
    .pipe(z.string().regex(/^(?:\+?\d{8,15})?$/)),
  message: z.string().trim().min(3).max(4000),
  website: z.string().max(0),
  locale: z.enum(["fr", "ar"]),
});
export type ContactMessage = {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  phone: string;
  message: string;
  locale: Lang;
};
export const contactWhatsApp = "+212697002018";
export const contactPhone = "+212666503562";
