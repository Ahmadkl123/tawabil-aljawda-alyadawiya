# Localization

## Locales

| Locale | Language | Direction | Route prefix |
|---|---|---|---|
| `fr` | French | LTR | `/fr/*` |
| `ar` | Arabic | RTL | `/ar/*` |

Both locales are explicit. There is no default-locale redirect — every URL must carry `/fr` or `/ar`. The `Lang` type is defined in `lib/model.ts` as `type Lang = "fr" | "ar"`.

---

## Route structure

All public routes follow the prefix pattern:

| Path | Page |
|---|---|
| `/[lang]/produits` | Product catalog |
| `/[lang]/produits?categorie=<slug>` | Category filter |
| `/[lang]/produits?q=<query>` | Search results |
| `/[lang]/produit/<id>` | Product detail |
| `/[lang]/produit/<id>?poids=<variantId>` | Product detail with preselected variant |
| `/[lang]/favoris` | Wishlist |
| `/[lang]/panier` | Cart page |
| `/[lang]/commande` | Checkout |
| `/[lang]/confirmation/<ref>` | Order confirmation |
| `/[lang]/compte` | Customer account |
| `/[lang]/contact` | Contact form |
| `/[lang]/a-propos` | About page |
| `/[lang]/recettes` | Recipes list |
| `/[lang]/recettes/<id>` | Recipe detail |
| `/[lang]/admin` | Staff dashboard |

---

## Translation pattern

Translations are inline, not in separate JSON files. The `tr` function in `lib/model.ts`:

```typescript
export const tr = (lang: Lang) =>
  (...words: [string, string]) =>
    words[lang === "fr" ? 0 : 1];
```

Usage throughout the codebase:

```typescript
const t = tr(lang);
t("Ajouter au panier", "أضف إلى السلة")
t("Produits", "المنتجات")
```

This pattern means every translatable string is co-located with its use. There is no translation file to keep in sync.

---

## Layout and direction

`app/[lang]/layout.tsx` sets `<html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>` for every page. This propagates direction to all CSS logical properties, Flexbox row reversal and text alignment.

Additional RTL handling:
- `dir="auto"` is set on individual product name elements that may contain mixed Arabic/French text.
- `dir="rtl"` is explicitly set on Arabic-language textareas.
- CSS uses logical properties (`inset-inline-start`, `margin-inline-end`, etc.) where direction-aware spacing is needed.
- Framer Motion animations account for direction; slide-in directions are mirrored for RTL.

---

## State persistence across language switches

When the user switches locale, the application:
1. Navigates to the equivalent path in the new locale (e.g. `/fr/produits` → `/ar/produits`).
2. Preserves the Zustand cart state — the cart key (`jawda-cart-1` or `jawda-demo-cart-1`) is locale-independent.
3. Preserves favorites and recently viewed products.
4. Preserves the selected delivery city and applied coupon code.

The language preference is encoded in the URL, not in a cookie, so sharing a URL preserves the locale for the recipient.

---

## Fonts

| Font | Usage | Locale |
|---|---|---|
| Playfair Display | Headings (`h1`–`h3`), editorial titles | French (LTR) |
| DM Sans | Body text, navigation, labels, buttons | Both |
| Tajawal | All Arabic text, RTL content | Arabic (RTL) |

All fonts are served from local Fontsource packages. No external font CDN requests are made. Font loading is configured in `app/[lang]/layout.tsx`.

---

## Currency

- **Storage:** integer centimes (e.g. 1500 = 15.00 MAD)
- **Display:** `money()` function in `lib/model.ts` formats as `"X DH"` using `Intl.NumberFormat('fr-MA', { maximumFractionDigits: 2 })`
- **Admin input:** DH values, converted to centimes on save by the editor
- **JSON import:** centimes (documented in `docs/import-example.json`)
- Both locales use the same DH display — there is no locale-specific currency symbol

---

## Timestamps

`moment()` in `lib/model.ts` formats dates using `Intl.DateTimeFormat` with `timeZone: 'Africa/Casablanca'`. Order timestamps, dashboard listings and customer order history all display in Casablanca local time.

---

## Units

The `weight()` function in `lib/model.ts` formats variant sizes with locale-aware units:

| Unit | French | Arabic |
|---|---|---|
| Grams (< 1000) | `100 g` | `100 غ` |
| Kilograms (≥ 1000) | `1 kg` | `1 كغ` |
| Millilitres | `250 ml` | `250 مل` |
| Units (singular) | `1 unité` | `1 وحدة` |
| Units (plural) | `2 unités` | `2 وحدات` |
| Pack multiplier | `2 × 250 ml` | `2 × 250 مل` |

---

## Form validation

Zod validation errors are surfaced in the active language. The error messages are localized using the same `tr(lang)()` pattern. The contact form, checkout form, profile form and address form all display errors in the language the user is currently viewing.

---

## WhatsApp messages

Order summary messages generated for WhatsApp are localized:
- Item names use the product's bilingual `name` field, displaying the active locale's value.
- Units use the locale-aware `weight()` output.
- Totals use the `money()` formatter.
- The message header and labels (subtotal, delivery fee, discount, total) are translated via `tr(lang)`.
- The message is clearly labeled as a test when generated from the demo environment.

---

## Admin dashboard

The admin dashboard supports both locales. The language switcher in the top-right corner links `/fr/admin` ↔ `/ar/admin`. All dashboard text, status labels, form labels and error messages are translated. Product editors show both `name.fr` and `name.ar` fields side by side.

---

## Pluralization

Plurals are handled inline with ternary expressions rather than a plural library:

```typescript
t(
  count === 1 ? "1 article" : `${count} articles`,
  count === 1 ? "١ منتج" : `${count} منتجات`
)
```

This keeps the logic close to the usage and avoids a dependency for a small set of plural cases.
