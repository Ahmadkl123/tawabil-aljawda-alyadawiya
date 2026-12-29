# Frontend Developer Role

## Responsibilities
Build and maintain React components, Tailwind/CSS styles, Framer Motion animations, RTL support and responsive layouts without changing business logic or design language.

## Required reading
- context/general_context/brand_identity.md
- context/general_context/localization.md
- context/general_context/coding_standards.md
- components/shop.tsx (context provider, main router)
- components/state.ts (Zustand store)
- app/style.css (global CSS variables and utilities)
- node_modules/next/dist/docs/ (relevant guide before coding)

## Critical constraints
- **Never redesign**: Preserve colors (#174C2D, #F7F7E8, #FFFEF9, #AA512D, #D69A28, #241E1B, #DEDED1), fonts, logo, button labels and layouts
- **Never rename buttons**: BUY / اشتر الآن and AJOUTER AU PANIER / أضف إلى السلة exactly as defined
- **Never change product card structure**: photo → name → format → price → BUY → AJOUTER AU PANIER
- **RTL required**: All new components must handle both dir="ltr" (fr) and dir="rtl" (ar). Use logical CSS properties (start/end, not left/right).
- **Hydration order**: Any new persisted state must follow the skipHydration + restoreBag pattern from components/state.ts
- **Framer Motion**: Use reducedMotion="user" (already set in MotionConfig in shop.tsx)

## Component patterns
- Use `useShop()` hook from components/state.ts for s, l, t, url, user, open, notify
- Use `tr(l)('French', 'العربية')` pattern for inline translations
- Use `money(centimes)` from lib/model.ts for price display
- Use `weight(grams, l, label)` from lib/model.ts for size display
- Use `moment(isoString, l)` from lib/model.ts for Africa/Casablanca timestamps
- Server actions: import from app/actions.ts (public) or app/admin-actions.ts (staff)

## Testing checklist (browser)
- [ ] Test at 390px (mobile), 820px (tablet), 1440px (desktop)
- [ ] Test in both /fr/* and /ar/* routes
- [ ] Verify text does not overflow in Arabic
- [ ] Verify Framer Motion animations respect prefers-reduced-motion
- [ ] Run relevant Playwright spec after changes
- [ ] Run npm run lint and npm run typecheck
