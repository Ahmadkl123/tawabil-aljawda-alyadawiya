# Brand Identity

## Logo

- **File:** `public/images/jawda.webp`
- Round tagine illustration with both Arabic script (منتوجات الجودة اليدوية للتوابل والكسكس) and French script (Produits Jawda Yadaouia) arranged around the central motif.
- Palette: forest green and cream — matches the site color system.
- **Preservation rule (strict):** Never crop, resize, regenerate, retouch, recolor, stretch, rename or replace this file without explicit owner authorization. Use it verbatim wherever a logo appears.

---

## Color system

| Name | Hex | Usage |
|---|---|---|
| Forest green | `#174C2D` | Primary buttons, headings, nav background, borders |
| Cream | `#F7F7E8` | Card backgrounds, secondary button background |
| Page background | `#FFFEF9` | HTML body background |
| Clay / terracotta | `#AA512D` | Accent, category highlights, decorative details |
| Saffron gold | `#D69A28` | Sale prices, promotional labels, decorative accents |
| Ink | `#241E1B` | Body text, dark overlays |
| Border | `#DEDED1` | Input borders, dividers, card outlines |

All colors are defined as CSS custom properties in `app/style.css`.

---

## Typography

| Font | Variable package | Usage |
|---|---|---|
| Playfair Display | `@fontsource-variable/playfair-display` | French headings (`h1`–`h3`), editorial titles |
| DM Sans | `@fontsource-variable/dm-sans` | Body text in both languages, labels, navigation |
| Tajawal | `@fontsource/tajawal` | All Arabic text, RTL content |

Sizes, weights and line heights are defined in `app/style.css`. Fonts are served locally via Fontsource — no external font CDN requests.

---

## Design language

Inspired by [Twin Fragrance](https://twinfragrance.shop/) for navigation structure, collection layout and shopping interaction patterns, but adapted entirely for Moroccan food products. The cooperative's visual identity must remain recognizably Moroccan, not a perfume brand.

Key principles:
- Premium editorial layout with large immersive hero sections
- Warm natural product photography with no background removal or artificial staging
- Generous white space; avoid dense grids and excessive cards
- Subtle Moroccan decorative details (geometric motifs, traditional patterns) used sparingly
- Smooth Framer Motion transitions and scroll-triggered entrance animations
- Full mobile responsiveness; mobile-first approach
- Keyboard focus visible at all times; accessible contrast ratios

---

## Product card structure

Every product card must present elements in this exact order:

1. Original product photograph (preserved, never cropped or recolored)
2. Bold localized product name
3. Format / size (e.g. "100 g", "250 ml", "2 × 250 ml")
4. Price in DH (sale price when active, with original struck through)
5. **BUY** button (primary)
6. **AJOUTER AU PANIER** button (secondary)

### BUY button specification

| Property | Value |
|---|---|
| Width | Full width of the card |
| Height | 56 px |
| Background | Forest green `#174C2D` |
| Text color | White |
| Icon | White shopping bag (Lucide) |
| Border radius | 10 px |
| Label (FR) | **BUY** |
| Label (AR) | **اشتر الآن** |
| Hover | Subtle brightness increase, no layout shift |

### AJOUTER AU PANIER button specification

| Property | Value |
|---|---|
| Width | Full width of the card |
| Height | 50 px |
| Background | Ivory / cream |
| Border | 1 px solid `#174C2D` |
| Text color | Forest green `#174C2D` |
| Border radius | 10 px |
| Label (FR) | **AJOUTER AU PANIER** |
| Label (AR) | **أضف إلى السلة** |
| Hover | Subtle background darkening, no layout shift |

**These button labels are non-negotiable.** Do not rename, reorder or redesign them to fix behavior issues.

---

## Contact defaults

Defaults are hardcoded in `lib/contact.ts` and `lib/business.ts`. All values are overridable by the owner through the admin dashboard Settings tab.

| Channel | Default value |
|---|---|
| WhatsApp | +212 697 002 018 |
| Telephone | +212 666 503 562 |
| Telephone display | 06 66 50 35 62 |
| Instagram handle | @hanane_t_j_l |
| Instagram URL | https://www.instagram.com/hanane_t_j_l/ |
| Facebook URL | https://www.facebook.com/twabl.aljwdt.alydwyt/ |

---

## Language and direction

| Locale | Direction | Route prefix |
|---|---|---|
| French | LTR | `/fr/*` |
| Arabic | RTL | `/ar/*` |

The language switcher preserves the current page path and basket contents. The active locale is encoded in the URL — there is no cookie-based locale default. Forms and validation messages display in the active language. The admin dashboard has a language link in its top-right corner (`/fr/admin` ↔ `/ar/admin`).

---

## Currency display

- Stored as: integer centimes (e.g. 1500 = 15 MAD)
- Displayed as: `"X DH"` using `Intl.NumberFormat('fr-MA', { maximumFractionDigits: 2 })`
- Admin dashboard input: DH (converted to centimes on save)
- JSON import format: centimes (see `docs/import-example.json`)

---

## Content rules

- Never invent products, prices, certifications, reviews, nutritional claims or business policies.
- Never publish unconfirmed product identities or unverified commercial data.
- Campaign photos and editorial assets must be approved by the owner before use.
- All copy (product descriptions, recipe content, about page text) must come from the owner.
- Demo values in `demo/fixtures.sql` are for local testing only and must never reach hosted Supabase.
