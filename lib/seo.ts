import "server-only";
import { demo } from "./db";

export const site = (process.env.SITE_URL || "http://localhost:3000").replace(
  /\/+$/,
  "",
);
export const indexable =
  !demo &&
  site.startsWith("https://") &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
