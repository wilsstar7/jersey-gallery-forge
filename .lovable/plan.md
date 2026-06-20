
# The Locker Room — Premium Landing Page

A single-page, editorial Swiss-style landing page for a premium original football jersey store. Bahasa Indonesia copy, desktop-first, fully responsive.

## Design System

Set up tokens in `src/styles.css`:
- Colors: field green `#1B5E20`, dark green `#114218`, gold `#D4AF37`, neutral gray `#F7F7F7`, text `#111111`, white (converted to oklch).
- Typography: Inter (via Google Fonts `<link>` in `__root.tsx`) as the Swiss grotesk. Weights 400/500/600/800. Tight tracking on display sizes.
- Scale: hero 64–72, section 40–48, card 22–26, body 18, button 16, small 14.
- Radius: 16–20px on cards, rounded-xl on buttons.
- Subtle shadows, generous whitespace, 12-col grid feel via Tailwind `grid-cols-12`.

## Page Structure (single route `/`)

All sections live as components under `src/components/landing/` and compose in `src/routes/index.tsx`.

1. **StickyNav** — transparent over hero, solid white on scroll (IntersectionObserver). Logo left; centered links (Home, Shop, New Arrival, Vintage, Club, National Team, About, Blog); right icons (Search, Wishlist, Cart, Login) + green CTA "Belanja Sekarang".
2. **Hero** — full viewport, asymmetric split. Left: oversized editorial headline + sub + dual CTA. Right: large jersey photo with floating product card, price tag, gold "100% Original" badge.
3. **TrustStats** — four-column horizontal counters (animated on view).
4. **FeaturedCategories** — 7 large cards in editorial grid (Club, National Team, Vintage, Retro, Player Edition, Fan Version, Accessories) with hover lift.
5. **NewArrival** — 4-up product grid; cards with image zoom on hover, club/season/player/price/discount, Original badge, wishlist + quick view icons.
6. **BestSeller** — editorial split: one large featured product left, three stacked supporting products right. Heading "Paling Dicari Minggu Ini".
7. **VintageCollection** — full-bleed dark green `#114218` band with gold accent. Headline "Legend Never Dies." + CTA.
8. **WhyChooseUs** — 6 cards in 3-col grid with Lucide outline icons.
9. **Authenticity** — split layout (large image left, checklist right) + CTA "Pelajari Keaslian Jersey".
10. **FeaturedClubs** — 12-logo monochrome grid with hover color reveal.
11. **CustomerReviews** — 3 large review cards, avatar + 5-star + quote.
12. **InstagramGallery** — masonry-style asymmetric grid with hover zoom.
13. **Newsletter** — centered minimal section, email input + "Berlangganan".
14. **Footer** — multi-column premium footer (Shop, About, Support, FAQ, Contact, socials, payment methods, shipping partners, copyright).

## Imagery

Generate ~10 premium photo assets via `imagegen` (jersey close-ups, stadium atmosphere, vintage jerseys, locker room, fan lifestyle, fabric detail, etc.) saved under `src/assets/` and hosted via lovable-assets. No stock placeholders.

## Animations

Tailwind + small CSS keyframes only (no new libs): fade-in, slide-up, hover-lift, image-zoom, counter (simple `requestAnimationFrame`), nav background transition. 200–400ms eases.

## SEO & Meta

Update `src/routes/index.tsx` `head()` with title, description, OG/Twitter tags themed to The Locker Room. Semantic `<header>/<main>/<section>/<footer>`, single `<h1>` in hero, alt text on all images.

## Technical Notes

- No backend / Cloud needed — purely presentational.
- All copy in Bahasa Indonesia per brief.
- Icons: `lucide-react` outline only.
- Components small and focused; no hardcoded colors in JSX — only token classes (`bg-primary`, `text-foreground`, `bg-field`, `text-gold`, etc., mapped via `@theme inline`).
- Mobile: nav collapses to sheet; grids stack; hero stacks image below copy.

## Out of Scope

Cart logic, auth, product pages, real search, CMS, i18n switcher — landing only.
