# Reading design · 2026-12-08

[文档导航](../README.md)

## Approved direction

- Product: help computational learners connect biological objects, measurements and evidence.
- Character: calm, concrete, warm.
- World: textbook pages and experimental records.
- Moments: the existing six-layer evidence ladder and biological mechanism diagrams.
- Signature: object → measurement → evidence, with explicit boundaries between levels.

This is a polish pass. The navy/orange home identity, paper reading surfaces, English technical terms, chapter IDs, learning sequence, stored progress, data and interactive experiments stay in place. The existing scientific figures serve the visual direction; generated decorative imagery is unnecessary.

## Audit and nine passes

1. Spacing: consistent 24/32/40/48px grouping and 44px navigation targets.
2. Color: retain navy/orange; use a light primary action on the dark hero and sufficient contrast for orange text.
3. Icons: no added icon library or decorative symbols; native disclosure chevrons.
4. Copy: keep all learning destinations. The hero shows start/resume and course order; its existing lab/project shortcuts are grouped directly below it.
5. Type: explicit Chinese serif/sans families, no synthetic italic; smaller headings and analogy text; 16px / 1.7 reading text.
6. Layout: retain the split hero, six-layer ladder and original section order. The textbook sidebar is 264px, the reading article at most 880px. Every page with site navigation has the same destinations available in a native mobile disclosure.
7. Details: consistent controls, visible keyboard focus, tabular numbers, larger outline and figure labels.
8. Visuals: retain every mechanism diagram, plot and local table/figure scroll container.
9. Motion: preserve explanatory playback, parameter updates and reduced-motion support; no decorative entrance effects added.

The shared refinement lives in `assets/css/reading-design.css`, linked after each page's existing styles. Numerical JavaScript and scientific datasets are untouched.

## Verification

- `node scripts/check.mjs` passed all 18 repository checks, including all 245 chapters, 779 terms, learning routes, numerical experiments and local references.
- All 14 non-redirect pages were checked at 1280px and 390px (28 page/width cases). Home and textbook also passed 320px and 768px document-width checks.
- Home, textbook and Single-cell/Spatial screenshots were reviewed. Mobile navigation exposes the same destinations as desktop with 44px or larger link rows.
- The mobile textbook outline opens and closes; its top aligns with the new 64px header. Chapter selection and existing focus handling stay intact.
- In the Spatial graph lab, increasing radius from 1.1 to 4.5 and advancing one smoothing step changed edges/crossing from 8/0 to 28/16 and the region mean difference from 10.00 to 4.29. The controls, graph, intermediate table and formula still update together.
- Wide graphs and tables scroll inside their existing containers. Browser console checks reported no application errors.
- Biological text, chapter data, numerical JavaScript, SVG figures, IDs and progress keys were not changed. No animation was removed or replaced.

## Attribution

Process adapted from **unslop**, by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The approved direction builds on this site's established teaching material.
