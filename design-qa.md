# Design QA — Sorriso Clean visual direction

- Source visual truth: `C:\Users\User\Downloads\ChatGPT Image 29 de ago. de 2026, 12_41_35.png`
- Desktop implementation screenshot: `C:\Users\User\Documents\Landing-page-Odonto\odonto-prime\design-implementation-desktop.png`
- Mobile implementation screenshot: `C:\Users\User\Documents\Landing-page-Odonto\odonto-prime\design-implementation-mobile.png`
- Full comparison evidence: `C:\Users\User\Documents\Landing-page-Odonto\odonto-prime\design-comparison-full.jpg`
- Focused hero comparison: `C:\Users\User\Documents\Landing-page-Odonto\odonto-prime\design-comparison-hero.jpg`
- Source pixels: 1536 × 1024 at 1×.
- Desktop capture: 1440 × 6654 pixels, 1440 × 1000 CSS viewport, device scale factor 1.
- Mobile capture: 390 × 9748 pixels, 390 × 844 CSS viewport, device scale factor 1.
- State: home page, light theme, mobile menu closed, FAQ closed for screenshots.

## Full-view comparison evidence

The source is a brand/application board rather than a full-page website, so it is not a one-to-one page-length target. The complete implementation uses the board's visual system consistently across the existing content: deep navy foundations, cyan actions and accents, white content surfaces, rounded containers, Poppins typography, dental line icons, premium clinical photography, and a strong left-copy/right-subject hero composition.

## Focused region comparison evidence

The hero comparison confirms the same information hierarchy, photographic crop, palette, headline emphasis, pill CTA, navigation treatment, and three-benefit row. The implementation intentionally uses editable HTML copy and the requested header name “Sorriso Clean”. Focused comparison was most important above the fold; lower sections extrapolate the board's system onto the pre-existing product content rather than cloning a single board tile.

## Required fidelity surfaces

- Fonts and typography: Poppins is self-hosted in Latin weights 400–800. Display hierarchy, weight contrast, wrapping, and small navigation text follow the reference.
- Spacing and layout rhythm: 1280 px container, responsive 64/80/96 px section rhythm, consistent 16 px radii, aligned card grids, and no horizontal overflow at 390 px.
- Colors and visual tokens: navy `#002b5b`, cyan `#00c6d7`, pale cyan surfaces, white cards, and subdued blue-gray body copy map to the board.
- Image quality and asset fidelity: generated hero, reception, dentist, and transparent dental mark share the reference's campaign art direction. Photos are optimized WebP assets (65–100 KB) and are not placeholders or CSS drawings.
- Copy and content: the approved services, trust points, testimonials, FAQ, contacts, and conversion flow were preserved while the full brand was updated to “Sorriso Clean”.

## Interaction and browser checks

- Desktop navigation reaches the services anchor.
- Mobile menu opens, exposes navigation, and closes after navigation.
- FAQ accordion opens successfully.
- Hero image loads successfully.
- No browser console errors or page errors were recorded.
- No horizontal overflow at 390 px.
- Automated result: 2 Playwright tests passed.

## Comparison history

### Iteration 1

- [P2] Header signature was too small relative to the reference.
  - Fix: increased the responsive logo mark and stacked wordmark sizing and increased desktop header height.
- [P2] Generated photo assets were too heavy for a conversion landing page.
  - Fix: converted the three photos to quality-preserving WebP, reducing each from roughly 1.7 MB to 65–100 KB.

### Iteration 2

Fresh desktop and mobile captures confirm the larger Sorriso Clean header signature, stable hero proportions, successful responsive stacking, consistent section rhythm, and no remaining actionable P0/P1/P2 differences.

## Follow-up polish

- [P3] Replace placeholder address, phone, Instagram URL, CRO, and email when the final corporate details are available.
- [P3] Replace the provisional Sorriso Clean email domain after the final corporate domain is registered.

final result: passed
