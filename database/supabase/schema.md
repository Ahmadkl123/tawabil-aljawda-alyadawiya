# Database Schema

19 public tables, all with RLS enabled. Application connects as `jawda_backend`.
Monetary values stored as INTEGER centimes (1 MAD = 100 centimes).

---

## public.profiles
References auth.users (Supabase Auth managed).
| Column | Type | Default | Notes |
|---|---|---|---|
| id | uuid PK | — | References auth.users on delete cascade |
| name | text NOT NULL | '' | Display name |
| phone | text NOT NULL | '' | Normalized to 0XXXXXXXXX |
| is_admin | boolean NOT NULL | false | Set only by owner via SQL editor |

---

## public.addresses
| Column | Type | Default | Notes |
|---|---|---|---|
| id | uuid PK | gen_random_uuid() | |
| owner | uuid NOT NULL | — | References profiles on delete cascade |
| city | text NOT NULL | — | Must match a delivery_zones.id |
| address | text NOT NULL | — | Street address |
| postal_code | text NOT NULL | '' | Optional 5-digit code. CHECK regex |
| instructions | text NOT NULL | '' | Delivery notes ≤ 500 chars |
| is_default | boolean NOT NULL | false | UNIQUE index on (owner) WHERE is_default |

---

## public.categories
| Column | Type | Default | Notes |
|---|---|---|---|
| id | text PK | — | Slug: ^[a-z0-9-]+$ |
| name | jsonb NOT NULL | — | {fr: ..., ar: ...} |
| image | text NOT NULL | — | URL or demo sprite key |
| position | int NOT NULL | 0 | Sort order |

---

## public.products
| Column | Type | Default | Notes |
|---|---|---|---|
| id | text PK | — | Slug: ^[a-z0-9-]+$ |
| name | jsonb NOT NULL | — | {fr, ar, unit?: g/ml/unit, pack?: int} |
| description | jsonb NOT NULL | — | {fr, ar} |
| details | jsonb NOT NULL | {} | Bilingual food info (ingredients, allergens, origin, preparation, dishes, storage, expiry) |
| category | text NOT NULL | — | References categories |
| active | boolean NOT NULL | true | false = hidden from storefront |
| featured | boolean NOT NULL | false | Shows in featured sections |
| created_at | timestamptz NOT NULL | now() | |

Indexes: by_collection (category, active)

---

## public.product_variants
| Column | Type | Default | Notes |
|---|---|---|---|
| id | text PK | — | Format: {product_id}-{grams} |
| product | text NOT NULL | — | References products on delete cascade |
| grams | integer NOT NULL | — | CHECK > 0. Quantity in selling unit (g, ml, count). UNIQUE per product. |
| price | integer NOT NULL | — | Centimes. CHECK > 0. |
| sale | integer | NULL | Centimes. CHECK > 0 AND < price. |
| stock | integer NOT NULL | — | CHECK >= 0 |

---

## public.product_images
| Column | Type | Default | Notes |
|---|---|---|---|
| product | text NOT NULL | — | References products on delete cascade |
| url | text NOT NULL | — | Storage HTTPS URL or local /images/ path |
| position | int NOT NULL | — | Sort order |
| PK | (product, position) | | |

---

## public.product_drafts
| Column | Type | Default | Notes |
|---|---|---|---|
| id | text PK | — | Photo slug e.g. photo-02 |
| name | jsonb NOT NULL | — | Bilingual draft name |
| category | text NOT NULL | — | Category slug |
| catalog_no | int | — | 1–20 original catalog number |
| grams | int | NULL | Optional default weight |
| sources | int[] | — | Source attachment numbers e.g. [17,18] |
| image | text | NULL | Local path /images/official/NN.webp |
| storage_url | text | NULL | Supabase Storage URL after import |
| requires_confirmation | boolean | — | Owner must confirm identity |
| search_text | text | — | Full-text search |
| seo | jsonb | — | {fr, ar} SEO descriptions |

---

## public.wishlists
| Column | Type | Notes |
|---|---|---|
| owner | uuid | References profiles on delete cascade |
| product | text | References products on delete cascade |
| PK | (owner, product) | |

---

## public.customers
| Column | Type | Default | Notes |
|---|---|---|---|
| id | uuid PK | gen_random_uuid() | |
| phone | text UNIQUE NOT NULL | — | Normalized Moroccan phone |
| name | text NOT NULL | — | From checkout contact |
| email | text | NULL | Optional |
| notes | text NOT NULL | '' | Internal staff notes ≤ 2000 chars |

---

## public.coupons
| Column | Type | Default | Notes |
|---|---|---|---|
| id | text PK | — | Uppercase ^[A-Z0-9_-]{1,40}$ |
| percent | integer NOT NULL | — | CHECK 1–100 |
| active | boolean NOT NULL | true | |

---

## public.delivery_zones
| Column | Type | Default | Notes |
|---|---|---|---|
| id | text PK | — | Slug |
| name | jsonb NOT NULL | — | {fr, ar} |
| fee | integer NOT NULL | — | Centimes. CHECK >= 0. |
| active | boolean NOT NULL | true | Inactive = excluded from checkout |
| eta | jsonb NOT NULL | {} | {fr, ar} estimated delivery time |

---

## public.settings
| Column | Type | Default | Notes |
|---|---|---|---|
| id | integer PK | 1 | CHECK id=1 (singleton row) |
| data | jsonb NOT NULL | {} | logo, brand, whatsapp, phone, instagram, facebook, email, announcement, history, process, hero, team |
| free_at | int | NULL | Free shipping threshold in centimes |

---

## public.orders
| Column | Type | Default | Notes |
|---|---|---|---|
| id | uuid PK | gen_random_uuid() | Customer-facing reference |
| request_id | uuid NOT NULL UNIQUE | — | Idempotency ticket |
| owner | uuid | NULL | References profiles on delete set null (NULL for guest) |
| customer | uuid NOT NULL | — | References customers |
| created_at | timestamptz NOT NULL | now() | UTC — displayed in Africa/Casablanca |
| status | text NOT NULL | 'pending' | CHECK IN ('pending','confirmed','preparing','sent','delivered','cancelled','returned') |
| shipping | jsonb NOT NULL | — | {name, phone, email, city, address, postalCode, notes} |
| subtotal | int NOT NULL | — | Centimes. CHECK > 0. |
| fee | int NOT NULL | — | Delivery fee centimes. CHECK >= 0. |
| discount | int NOT NULL | — | Coupon discount. CHECK BETWEEN 0 AND subtotal. |
| total | int GENERATED | — | ALWAYS AS (subtotal+fee-discount) STORED |
| coupon | text | NULL | Coupon code used |
| payment | text NOT NULL | 'cod' | CHECK = 'cod' currently |
| tracking | text NOT NULL | '' | OzonExpress tracking number (manual). CHECK regex. |

Indexes: customer_history (owner, created_at desc), order_queue (status, created_at desc), customer_orders (customer)

---

## public.order_items
| Column | Type | Notes |
|---|---|---|
| order_id | uuid | References orders on delete cascade |
| variant | text NOT NULL | Snapshot of variant ID |
| product | text NOT NULL | Snapshot of product ID |
| name | jsonb NOT NULL | Snapshot of bilingual name at order time |
| grams | int NOT NULL | Snapshot of weight |
| quantity | int NOT NULL | CHECK 1–99 |
| price | int NOT NULL | Centimes at order time. CHECK > 0. |
| PK | (order_id, variant) | |

Index: sales (product)

---

## public.reviews
| Column | Type | Default | Notes |
|---|---|---|---|
| id | uuid PK | gen_random_uuid() | |
| product | text NOT NULL | — | References products on delete cascade |
| order_id | uuid NOT NULL | — | References orders |
| author | text NOT NULL | — | Customer pseudonym |
| body | jsonb NOT NULL | — | {fr?, ar?} |
| rating | integer NOT NULL | — | CHECK 1–5 |
| verified | boolean | false | Staff-moderated |
| UNIQUE | (order_id, product) | | One review per product per order |

---

## public.recipes
| Column | Type | Notes |
|---|---|---|
| id | text PK | Slug |
| name | jsonb NOT NULL | {fr, ar} |
| image | text NOT NULL | URL |
| minutes | integer NOT NULL | CHECK > 0 |
| ingredients | jsonb NOT NULL | {fr, ar} newline-separated list |
| steps | jsonb NOT NULL | {fr, ar} newline-separated steps |
| products | jsonb NOT NULL | JSON array of product IDs |

---

## public.instagram
| Column | Type | Notes |
|---|---|---|
| id | text PK | Slug |
| image | text NOT NULL | Image URL |
| url | text NOT NULL | Instagram post URL |

---

## public.banners
| Column | Type | Notes |
|---|---|---|
| id | text PK | Slug |
| name | jsonb NOT NULL | {fr, ar} |
| image | text NOT NULL | URL |
| category | text | References categories on delete cascade |

---

## public.contact_messages
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| name | text NOT NULL | |
| email | text NOT NULL | Normalized lowercase |
| phone | text | |
| body | text NOT NULL | |
| lang | text | 'fr' or 'ar' |
| source | text | Rate-limiting key (hashed Vercel source) |
| created_at | timestamptz | DEFAULT now() |

---

## public.newsletter
| Column | Type | Notes |
|---|---|---|
| email | text PK | Normalized lowercase |
| created_at | timestamptz | DEFAULT now() |
