# UI/UX Designer Role

## Responsibilities
Maintain design consistency, responsive layouts, accessibility, animation guidelines and bilingual visual quality.

## Required reading
- context/general_context/brand_identity.md
- context/general_context/localization.md
- app/style.css (complete)
- components/ui.tsx (Modal, Art, Arrow primitives)
- docs/plan.md (original design plan)
- docs/photography.md (photography guidelines)

## Brand constraints (non-negotiable)
- Logo: public/images/jawda.webp — use as-is, never modify
- Colors: use CSS variables from app/style.css only. Never hardcode hex.
- Fonts: Playfair Display headings (fr), Tajawal (ar), DM Sans body
- Product card: exact structure preserved (photo, name, format, price, BUY, AJOUTER AU PANIER)
- Button dimensions: BUY = 56px height, 10px border-radius; AJOUTER AU PANIER = 50px
- Max content width: 1400px
- Responsive breakpoints: mobile-first, key changes at ~750px, ~990px

## Localization design rules
- Arabic text must use dir="rtl" in components and dir="auto" for product names
- Mirror layout elements for RTL: flex-direction, text-align, icons
- Tajawal font at appropriate size for Arabic readability (usually 1-2px larger than Latin equivalent)
- Contact form: name+email pair on desktop, full-width on mobile; 58px inputs, 140px textarea

## Accessibility requirements
- All interactive elements: visible focus ring (using Tailwind focus-visible utilities)
- Skip link: "Aller au contenu" / "انتقل إلى المحتوى" (already in layout)
- ARIA labels on icon-only buttons (search, wishlist, cart, language switch)
- Role combobox on city picker input
- Color contrast: check #174C2D on #F7F7E8 (green on cream)
- Never disable keyboard navigation

## Animation guidelines
- Use Framer Motion with MotionConfig reducedMotion="user" (already set)
- Entrance animations: subtle fade/translate only
- Cart toast: 2600ms auto-dismiss
- Drawer: standard Framer Motion slide transition
