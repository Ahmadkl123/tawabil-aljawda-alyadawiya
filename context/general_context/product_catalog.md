# Product Catalog

## Status summary

- **Total catalog entries:** 20 (defined in `supabase/migrations/20261221224557_bilingual_catalog.sql`)
- **Demo variants:** 20 active (defined in `demo/fixtures.sql`)
- **Live hosted products:** 0 (zero promoted from drafts)
- **Hosted product drafts:** 20 (all present in `product_drafts` table)
- **Distinct product photographs:** 18 (sources 17 and 18 share one photograph)
- **Catalog entries without photographs:** 2 (entries 10 and 18)

## Image file status (OPEN ISSUE)

The original `NN.webp` files (`public/images/official/02.webp` through `20.webp`, excluding `18.webp`) are **deleted from disk** — they appear as `D` (deleted, unstaged) in `git status`. They have been replaced by **94 untracked UUID-named `.webp` files** in `public/images/official/` (e.g. `017cce52-c2e9-4035-b82a-9f79cd57bda4.webp`).

**Owner decision required before proceeding:**
- Determine which UUID-named file corresponds to which product draft (NN.webp mapping).
- Decide whether to restore the original NN.webp naming convention, adopt UUID naming permanently, or handle the mapping another way.
- Do not delete, rename or modify any of the 94 UUID files without explicit owner instruction.
- Do not commit the deletion of the NN.webp files without resolving the replacement mapping first.

---

## Full catalog

| No. | Draft ID | Photo file | French name | Arabic name | Category | Owner confirmed | Demo size | Demo MAD | Commercial status |
|---:|---|---|---|---|---|---|---|---:|---|
| 1 | `photo-02` | `02.webp` | Cumin moulu | الكمون المطحون | epices | **Yes** | 100 g | 15 | Draft — requires confirmation |
| 2 | `photo-03` | `03.webp` | Poivre noir moulu | الإبزار المطحون | epices | **Yes** | 100 g | 25 | Draft — requires confirmation |
| 3 | `photo-04` | `04.webp` | Paprika moulu | التحميرة | epices | **Yes** | 100 g | 15 | Draft — requires confirmation |
| 4 | `photo-05` | `05.webp` | Gingembre moulu | سكينجبير | epices | **Yes** | 100 g | 15 | Draft — requires confirmation |
| 5 | `photo-06` | `06.webp` | Curcuma moulu | الخرقوم | epices | **Yes** | 100 g | 12 | Draft — requires confirmation |
| 6 | `photo-07` | `07.webp` | Cannelle moulue | القرفة المطحونة | epices | **Yes** | 100 g | 20 | Draft — requires confirmation |
| 7 | `photo-08` | `08.webp` | Eau de rose distillée | ماء الورد المقطر | eaux-florales | No | 250 ml | 25 | Draft — pending owner identity confirmation |
| 8 | `photo-09` | `09.webp` | Vinaigre de cidre | خل التفاح | vinaigres | No | 250 ml | 30 | Draft — pending owner identity confirmation |
| 9 | `photo-10` | `10.webp` | Eau de fleur d'oranger distillée | ماء الزهر المقطر | eaux-florales | No | 250 ml | 25 | Draft — pending owner identity confirmation |
| 10 | `catalog-10` | *(no photo)* | Duo eau de rose et fleur d'oranger | ماء الورد وماء الزهر | eaux-florales | **Yes** | 2 × 250 ml | 45 | Draft — requires confirmation. Bundle identity pending owner approval. |
| 11 | `photo-11` | `11.webp` | Noix de muscade | الكوزة | epices | No | 50 g | 25 | Draft — pending owner identity confirmation |
| 12 | `photo-12` | `12.webp` | Produits en tubes à identifier | منتوجات خاص تحديدها | a-identifier | **Yes** | 1 unit | 20 | Draft — tubes require identification. For testing only. |
| 13 | `photo-13` | `13.webp` | Sel rose de l'Himalaya 500 g | ملح الهيمالايا الوردي | sels | No | 500 g | 25 | Draft — pending owner identity confirmation. Label shows 500 g. |
| 14 | `photo-14` | `14.webp` | Graines de fenouil | النافع | graines | **Yes** | 100 g | 12 | Draft — requires confirmation |
| 15 | `photo-15` | `15.webp` | Graines Boustani | البستاني | graines | **Yes** | 100 g | 15 | Draft — requires confirmation |
| 16 | `photo-16` | `16.webp` | Lentilles | العدس | legumineuses | No | 500 g | 15 | Draft — pending owner identity confirmation |
| 17 | `photo-17` | `17.webp` ¹ | Anis vert | حبة حلاوة | graines | **Yes** | 100 g | 15 | Draft — requires confirmation |
| 18 | `catalog-18` | *(no photo)* | Fèves sèches décortiquées | الفول المقشر | legumineuses | No | 500 g | 18 | Draft — pending owner identity confirmation |
| 19 | `photo-19` | `19.webp` | Haricots blancs | اللوبيا البيضاء | legumineuses | No | 500 g | 20 | Draft — pending owner identity confirmation |
| 20 | `photo-20` | `20.webp` | Pois chiches | الحمص | legumineuses | No | 500 g | 18 | Draft — pending owner identity confirmation |

¹ Sources 17 and 18 show the same photograph. It is stored once as `17.webp`. `photo-17` is the single draft record for both source numbers. There is no `18.webp`.

---

## Photo notes

- Original photo files were attached by the owner as source attachments numbered 02–20 (skipping 01 which is the logo).
- Attachment numbering: source 01 = `public/images/jawda.webp` (logo), sources 02–20 = product photos.
- Sources 11 and 12 show the products without surrounding phone editor UI controls — preserved exactly.
- Catalog entries 10 (`catalog-10`) and 18 (`catalog-18`) have no corresponding photograph.
- Photo numbering: `NN.webp` where NN is the two-digit source number (02, 03, … 17, 19, 20). `18.webp` does not exist.
- **Storage key convention:** `official/photo-NN-<sha256>.webp` in the Supabase `shop` bucket (used by `lib/official-upload.mjs`).

---

## Demo variant structure

Each demo product has one active variant. Variant IDs follow the pattern `<draft-id>-<amount>`:

- Example: `photo-02-100` for Cumin moulu, 100 g
- Exception: Duo (`catalog-10`) uses `catalog-10-1` (1 unit = 2 × 250 ml bottles)
- Exception: Tubes (`photo-12`) uses `photo-12-1` (1 unit)

`product_variants.grams` stores the numeric quantity in the product's selling unit (g, ml or unit as declared in the variant label). Prices stored as integer centimes.

---

## Categories

| Slug | French | Arabic |
|---|---|---|
| `epices` | Épices | التوابل |
| `eaux-florales` | Eaux florales | المياه الزهرية |
| `vinaigres` | Vinaigres | الخل |
| `sels` | Sels | الأملاح |
| `graines` | Graines | البذور |
| `legumineuses` | Légumineuses | البقوليات |
| `a-identifier` | À identifier | قيد التحديد |

---

## Rules

- Keep draft IDs exactly when promoting to live products. Do not invent new IDs.
- Never manufacture a price, format, allergen claim, certification or nutritional value.
- Do not seed the hosted catalog with fixture or test data.
- Staff replace commercial data through the dashboard editor — no source code changes required.
- The two entries without photos (`catalog-10`, `catalog-18`) display a placeholder until photos are provided.
- Confirm every sellable format, packaging quantity and size with the owner before publication.
- Entries 1–6, 10, 12, 14, 15, 17 require the `ownerConfirmed` checkbox in the editor before they can be published.
