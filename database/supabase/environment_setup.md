# New Environment Setup

## Setting up a fresh Supabase project

Use this guide only for creating a new project (staging, testing, etc.).
The existing hosted project already has all 10 migrations applied.

### 1. Create a Supabase project

1. Go to https://supabase.com and create a new project
2. Choose a region close to Morocco (e.g. eu-west-1)
3. Set a strong database password (save it securely — never in Git)
4. Wait for the project to initialize

### 2. Configure the application role

In the Supabase SQL editor, run as the postgres owner:

```sql
-- Create the restricted role
CREATE ROLE jawda_backend NOLOGIN NOINHERIT;

-- Enable login (replace 'strong-password' with a generated password)
ALTER ROLE jawda_backend LOGIN PASSWORD 'strong-password';
```

### 3. Apply migrations in order

Apply each file from `supabase/migrations/` in filename order.
Run each file in the SQL editor with postgres owner credentials — NOT as jawda_backend.

```
20261220150104_jawda_store.sql
20261220150421_jawda_import.sql
20261220150504_jawda_catalog_indexes.sql
20261220150749_jawda_backend.sql
20261220152729_contact_messages.sql
20261220225439_keep_reserved_variant.sql
20261221213324_official_product_drafts.sql
20261221224557_bilingual_catalog.sql
20261222164903_customer_addresses.sql
20261223120000_delivery_orders_tracking.sql
```

After applying all 10 files, record them in the history table:
```sql
INSERT INTO supabase_migrations.schema_migrations(version) VALUES
  ('20261220150104'), ('20261220150421'), ('20261220150504'),
  ('20261220150749'), ('20261220152729'), ('20261220225439'),
  ('20261221213324'), ('20261221224557'), ('20261222164903'),
  ('20261223120000')
ON CONFLICT DO NOTHING;
```

### 4. Configure environment variables

Create `.env.local` (never commit this):
```
DATABASE_URL=postgresql://jawda_backend.PROJECT-REF:PASSWORD@aws-0-eu-west-1.pooler.supabase.com:6543/postgres
SUPABASE_URL=https://PROJECT-REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=eyJ...
SITE_URL=https://yourdomain.com
CONTACT_RATE_SECRET=generate-min-16-chars
```

### 5. Verify connectivity

```bash
npm run check:db
```

This runs a read-only check on the new instance.

### 6. Grant admin to the owner's account

Follow the first admin setup steps in `authentication.md`.

### 7. Run photo import

With admin access configured, run the official photo importer from the admin dashboard.
Ensure `public/images/official/NN.webp` files are present first:
```bash
git checkout HEAD -- public/images/official/
```
