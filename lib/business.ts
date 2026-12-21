import { z } from "zod";
import { contactPhone, contactWhatsApp } from "./contact";
import { shopTitle } from "./model";

export const businessDefaults = {
  brand: { fr: shopTitle("fr"), ar: shopTitle("ar") },
  phone: contactPhone,
  whatsapp: contactWhatsApp,
  instagram: "https://www.instagram.com/hanane_t_j_l/",
  facebook: "https://www.facebook.com/twabl.aljwdt.alydwyt/",
};

const number = z
  .string()
  .trim()
  .transform((v) =>
    v
      .replace(/[\s()-]/g, "")
      .replace(/^0(?=[567]\d{8}$)/, "+212")
      .replace(/^[1-9]/, "+$&"),
  )
  .pipe(z.string().regex(/^\+[1-9]\d{7,14}$/));
const title = z.string().trim().min(1).max(150);
export const businessFields = {
  brand: z.object({ fr: title, ar: title }),
  phone: number,
  whatsapp: number,
  instagram: z
    .string()
    .regex(/^https:\/\/(?:www\.)?instagram\.com\/[\w][\w.]{0,29}\/?$/),
  facebook: z
    .string()
    .regex(/^https:\/\/(?:www\.)?facebook\.com\/[\w][\w.-]{0,99}\/?$/),
};
