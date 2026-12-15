# Brand

The mark: a stag in profile, built from a triangular lattice. Mint is the body, gold marks the antler tips and the eye, and the neck fades into the page.

| File | What it is |
| --- | --- |
| `broaderthings-mark.svg` | Full mark. Switches colors with the system light/dark setting. |
| `broaderthings-mark-light.svg`, `broaderthings-mark-dark.svg` | Full mark with fixed colors, for use outside the site. |
| `broaderthings-mark-small*.svg` | Solid version for 32px and below: no facet gaps, two tines, no back tine, cropped neck. |
| `card.html` | Source for the social card `static/images/card.png`; the regenerate command is at the top of the file. |

Where the site uses them:

- **Header:** `assets/brand/mark.svg`, the full mark inlined by `layouts/_partials/header.html`. Its colors come from the theme's CSS custom properties (`.mark` rules in `assets/css/main.css`), so it follows the light/dark switch. The antler stroke is drawn a little heavier there (2 instead of 1.5) so it holds up at header size.
- **Favicons:** `static/favicon.svg` is the small mark. `favicon.ico` (16/32/48) and `apple-touch-icon.png` (180) are rendered from `broaderthings-mark-small-light.svg`.
- **Social card:** `static/images/card.png`.

If you change the mark, regenerate all of these together. Use `rsvg-convert` for the PNGs and ICO sizes, and headless Chromium for the card. Neither tool is needed to build the site.
