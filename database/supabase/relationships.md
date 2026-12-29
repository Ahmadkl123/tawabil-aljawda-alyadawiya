# Entity Relationships

## Mermaid ERD

```mermaid
erDiagram
    auth_users {
        uuid id PK
    }
    profiles {
        uuid id PK
        text name
        text phone
        boolean is_admin
    }
    addresses {
        uuid id PK
        uuid owner FK
        text city FK
        text address
        text postal_code
        text instructions
        boolean is_default
    }
    categories {
        text id PK
        jsonb name
        text image
        int position
    }
    products {
        text id PK
        jsonb name
        jsonb description
        jsonb details
        text category FK
        boolean active
        boolean featured
        timestamptz created_at
    }
    product_variants {
        text id PK
        text product FK
        int grams
        int price
        int sale
        int stock
    }
    product_images {
        text product FK
        text url
        int position
    }
    product_drafts {
        text id PK
        jsonb name
        text category FK
        int catalog_no
        text image
        text storage_url
        boolean requires_confirmation
    }
    wishlists {
        uuid owner FK
        text product FK
    }
    customers {
        uuid id PK
        text phone
        text name
        text email
        text notes
    }
    coupons {
        text id PK
        int percent
        boolean active
    }
    delivery_zones {
        text id PK
        jsonb name
        int fee
        boolean active
        jsonb eta
    }
    settings {
        int id PK
        jsonb data
        int free_at
    }
    orders {
        uuid id PK
        uuid request_id
        uuid owner FK
        uuid customer FK
        timestamptz created_at
        text status
        jsonb shipping
        int subtotal
        int fee
        int discount
        int total
        text tracking
    }
    order_items {
        uuid order_id FK
        text variant
        text product
        jsonb name
        int grams
        int quantity
        int price
    }
    reviews {
        uuid id PK
        text product FK
        uuid order_id FK
        text author
        jsonb body
        int rating
        boolean verified
    }
    recipes {
        text id PK
        jsonb name
        text image
        int minutes
        jsonb ingredients
        jsonb steps
        jsonb products
    }
    instagram {
        text id PK
        text image
        text url
    }
    banners {
        text id PK
        jsonb name
        text image
        text category FK
    }
    contact_messages {
        uuid id PK
        text name
        text email
        text body
        text lang
    }
    newsletter {
        text email PK
    }

    auth_users ||--o| profiles : "has profile"
    profiles ||--o{ addresses : "owns"
    profiles ||--o{ wishlists : "saves"
    profiles ||--o{ orders : "places (nullable)"
    addresses }o--|| delivery_zones : "city matches"
    categories ||--o{ products : "contains"
    categories ||--o{ banners : "features"
    categories ||--o{ product_drafts : "groups"
    products ||--o{ product_variants : "has variants"
    products ||--o{ product_images : "has images"
    products ||--o{ wishlists : "saved in"
    products ||--o{ order_items : "appears in"
    products ||--o{ reviews : "reviewed through"
    customers ||--o{ orders : "has"
    orders ||--o{ order_items : "contains"
    orders ||--o{ reviews : "enables"
```

## Key relationship notes

**profiles → orders (nullable owner)**  
Guest orders have owner = NULL. Signed-in orders reference the customer's profile.
On profile deletion, owner is set to NULL (order preserved for business records).

**product_variants (grams)**  
The `grams` column stores the quantity in the product's selling unit:
- For weight products: grams (100, 500, 1000)
- For volume products: millilitres (250, 500)
- For count products: unit count (1)
The `products.name.unit` field tells the display layer how to interpret it.

**order_items (snapshots)**  
Order items store a snapshot of name, grams and price at the time of purchase.
This ensures historical orders remain readable even if product data changes later.

**product_drafts**  
Drafts are the pre-publication catalog. They are hidden from the storefront.
When a draft is promoted via the editor, a matching `products` row is created.
The draft remains and `lib/db.ts` queries exclude drafts whose product ID already exists in products.

**delivery_zones (active flag)**  
Only active zones appear in `quote()` and `checkout()`. Deactivated zones remain
in the database so historical orders still reference valid zone data.
