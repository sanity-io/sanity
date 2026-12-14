# @repo/eval-sanity-theme

The shared "Sanity theme" for the Studio UI stack eval. Every arm themes its stack from this package
so the comparison is about the stack, not the look.

- `tokens/*.tokens.json` ([DTCG](https://www.designtokens.org/tr/drafts/format/)) are the single
  source of truth: primitives, semantic tokens (each with a light and a dark value) and the few
  component tokens v4 has a bespoke value for.
- `generated/` is derived from them and committed. Never edit it by hand.

## Changing the accent

The accent lives in exactly one token, `brand.accent.base` in `tokens/primitives.tokens.json`. It
is **provisional**. To change it, edit that token's `$value` (`components` and `hex`), then run:

```sh
pnpm --filter @repo/eval-sanity-theme generate
pnpm --filter @repo/eval-sanity-theme test
```

`generate` re-derives the OKLCH ramp `palette.accent.*` (declared once as a `oklchRamp` extension
on the group), and with it every primary, link, selection and focus colour, then rewrites all the
adapters, `resolved.json` and the swatch. The test fails if a pair the accent touches drops below
WCAG 2.2 AA. When that happens, fix the semantic token it names, so the fix lives in the source.

## Accessibility

The accent is a fill, focus ring and indicator colour, never a text colour.

- Solid primary buttons use `palette.accent.500` at rest and `.400` when hovered, pressed or
  selected, with `brand.neutral.text` on top in both schemes. White on `#FF4100` is only 3.5:1.
- Links are `palette.accent.600` in light mode and `.300` in dark mode.
- `test/theme.test.ts` checks every text pair at 4.5:1 and every icon or focus-ring pair at 3:1,
  in both schemes. It covers the default, transparent and primary surfaces, and every default and
  primary button, selectable and badge state. Disabled states are exempt.

Where v4's own muted text missed AA in those tones, the AA fix wins over v4 parity.

## Scripts

| Script         | Needs v4/v5 | What it does                                                                                    |
| -------------- | ----------- | ----------------------------------------------------------------------------------------------- |
| `extract-seed` | yes         | One-time. Reads v4 `buildTheme()`, the v5 design tokens and Astryx defaults into `seed/`.       |
| `seed-tokens`  | no          | One-time. Builds `tokens/` from `seed/`, remapping v4 blue to the accent and applying AA fixes. |
| `generate`     | no          | Builds every adapter, `resolved.json` and the swatch from `tokens/`.                            |
| `test`         | no          | Checks adapter coverage, the single accent source and AA.                                       |

After `seed-tokens`, `tokens/` is edited by hand. Re-running it would overwrite those edits.

## Adapters

| Import                                                           | For                                                                                    |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `@repo/eval-sanity-theme/css/sanity-theme.css`                   | Every token as a `--sanity-*` custom property, dark values via `light-dark()`          |
| `@repo/eval-sanity-theme/css/fonts.css`                          | Inter Variable and IBM Plex Mono                                                       |
| `@repo/eval-sanity-theme/stylex/tokens.stylex.ts`                | `stylex.defineVars` groups `primitives`, `semantic`, `components`, plus `media` consts |
| `@repo/eval-sanity-theme/astryx/{overrides.css,sanity.theme.ts}` | Astryx 0.7.22 token overrides, as CSS and as a `defineTheme` object                    |
| `@repo/eval-sanity-theme/panda/preset.ts`                        | Panda preset: tokens, semantic tokens with `_light` and `_dark`, conditions            |
| `@repo/eval-sanity-theme/ui5/sanity-theme.css`                   | `--sui-*` overrides for `ui5`, imported after `ui5/styles.css`                         |
| `@repo/eval-sanity-theme/swatch`                                 | `<Swatch />`, a React page that renders every token in light and dark side by side     |
| `@repo/eval-sanity-theme/resolved.json`                          | `{version, accent, light, dark}`, every token path mapped to its CSS value per scheme  |

`generated/swatch/index.html` is the same swatch as a static page. It loads the fonts from this
package's `node_modules`.

## Lint safety

This package depends on no stack runtime: no `@sanity/ui`, `ui5`, `styled-components`, StyleX,
Astryx or Panda. The two generated files that import a stack (`@stylexjs/stylex` and
`@astryxdesign/core/theme`) type-check against the minimal declarations in `stubs/`, mapped through
`paths` in `tsconfig.json`. An arm that installs the real package resolves the real types instead.
The Panda preset is a plain object and imports nothing.

The wordmark and logo are not part of the theme. Take them from `@sanity/logos`.
