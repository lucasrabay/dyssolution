# The logo

**The mark:** a heavy D, the first letter of Dyssolution, with an eye inside it looking ahead, the way a reader's eyes move along a line. The team chose it on 2026-11-28 from five directions, all in [`logo-concepts.html`](logo-concepts.html).

It replaces the four per-direction marks. Those were a value in its reference range, a route, lines of text and a pulse. `brands.html` still shows them as they were.

## Construction

- **Grid:** 32 units, three shapes.
  - **The D:** text colour.
  - **The eye:** cut out of the D in the surface colour.
  - **The pupil:** accent colour. It sits right of the eye's centre (x 18 of 10–24), so the eye is reading, not staring.
- **One source:** `apps/web/src/ui/brands/mark.ts`. The app header (`BrandMark`), the favicon (`apps/web/public/favicon.svg`) and the PDF report all draw from it. `mark.test.ts` fails if the favicon drifts.
- **Light and dark:**
  - the colours follow the brand tokens, so each visual direction keeps its palette (Sinal: yellow pupil);
  - the favicon switches to a light D with a bright teal pupil when the system is dark.
- **Type:** the name beside it is the direction's display font. The PDF uses Helvetica Bold in capitals.

## Rules

- **Shape:** keep it as is. Don't mirror, rotate or redraw the D. Letter reversal is a myth about dyslexia, so don't play on it.
- **Simplicity:** no gradients, shadows or outlines. The mark has to read at 16 px.
- **The pupil:** always looks right. Centred or looking left, the eye stares at you instead of reading.
- **Space:** leave at least half the mark's height clear around it.

## Why this one

- **Small sizes:** it is the strongest of the five at 16 px and as an app icon.
- **Owns the name:** it owns the letter D, like the monograms of large health and education brands.
- **On message:** it still says "eyes".

The runner-up, an eye sitting on a line of text, said "reading" more literally but blurred at tab size.

What the research found, with sources, is at the end of `logo-concepts.html`.
