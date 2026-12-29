# Master Prompt — Original Owner Brief

This document preserves the original owner specification verbatim.
It is the founding intent of the project. All subsequent decisions in ahmed.md
refine or supplement it. Where conflicts exist, the latest owner decisions
recorded in ahmed.md and context/history/decisions.md take precedence.

## How to use this document
- Reference when in doubt about original intent
- Never delete or modify the text below
- Add new decisions as amendments in ahmed.md, not here

---

The original specification was given in multiple parts. The full text is preserved
in ahmed.md under the `## Original Master Prompt` section and the
`## Subsequent catalog instructions` section.

The key commitments from the original brief:

1. **Brand**: Produits Jawda Yadaouia — منتوجات الجودة اليدوية للتوابل والكسكس
2. **Stack**: Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Lucide,
   Supabase PostgreSQL/Auth/Storage, Zustand, React Hook Form, Zod
3. **Design reference**: https://twinfragrance.shop/ — for layout and interaction
   patterns only. The Moroccan identity, typography, colors and products are original.
4. **Logo**: The supplied jawda.webp round tagine illustration. Never redesign.
5. **Languages**: French (LTR) and Arabic (RTL) throughout. All interface elements translated.
6. **Currency**: MAD displayed as DH. Cash on delivery.
7. **Products**: 20 items from the owner's bilingual catalog. No invented products.
8. **Photographs**: Owner-supplied originals only. Never modify, crop or replace.
9. **No invented data**: No prices, descriptions, certifications, reviews or policies
   that the owner has not explicitly approved.
10. **Admin dashboard**: Full product, order, delivery, coupon, recipe and settings
    management with bilingual support.
11. **Deployment**: Never deploy publicly without explicit owner approval.

## Catalog additions (second prompt)
The owner provided bilingual names for all 20 products and specified:
- Product card structure: photo → name → format → price → BUY → AJOUTER AU PANIER
- BUY = direct checkout, AJOUTER AU PANIER = add to cart drawer
- Both buttons must be fully functional, not decorative

## Demo additions (third prompt)
The owner approved temporary commercial values for testing only:
- 20 demo products with test prices (15–45 MAD)
- 11 demo delivery zones with test fees (25–45 MAD)
- Coupon DEMO10 (10% discount)
- Free shipping from 500 MAD
- These values exist ONLY in demo/fixtures.sql and must NEVER reach the live database

## See also
- Full verbatim text: ahmed.md § Original Master Prompt
- Subsequent decisions: context/history/decisions.md
- Current status: context/history/current_state.md
