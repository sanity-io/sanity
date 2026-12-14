# Studio UI kit (Studio UI stack eval, arm 3: Panda CSS on Base UI)

> **Eval only.** This kit exists on the `ui-eval-panda-baseui` arm of the Studio UI stack eval. It
> will never be merged.

The kit replaces every component, hook and utility the studio takes from `@sanity/ui` v4 and from
the `ui5` alias (`@sanity/ui` 5). Styling is **Panda CSS only** (`.css.ts` files, `css()`,
`cva()`/`sva()` recipes, extracted at build time into `bundle.css`). Behaviour comes from
**Base UI** (`@base-ui/react` 1.9.0, pinned) wherever a component needs focus management,
positioning, dismissal, roving focus or typeahead. Colours, spacing, radii, fonts and shadows
come only from the shared Sanity theme (`@repo/eval-sanity-theme`, wired as the preset in
`packages/sanity/panda.config.ts`).

## Rules (binding for every kit and port worker)

1. **Read first:** `.agents/skills/migrate-styled-components-to-panda-css/SKILL.md` (how styles
   are written: `.css.ts` only, `#styled-system/css`, literal style objects, the cascade model,
   data attributes for parent state), `.agents/skills/panda-css/SKILL.md`,
   `.agents/skills/panda-css-theming/SKILL.md`, `packages/@repo/pandacss/README.md`, and
   https://base-ui.com/llms.txt plus each Base UI component page before using it.
2. **Tokens, never raw values.** Use theme tokens in `css()`: `'{spacing.2}'`, `'{radii.2}'`,
   `'{colors.surface.default.bg}'`, `'{colors.solid.primary.enabled.bg}'`, `'{fonts.sans}'`,
   `'{fontSizes.text.1}'`, `'{shadows.elevation.2}'`, `'{zIndex.popover}'`. The full list is in
   `packages/sanity/styled-system/tokens/index.js` (or the Panda MCP `get_tokens` /
   `get_semantic_tokens`, cwd `packages/sanity`). Never invent a token name, never hard-code a
   colour. `hash: true` hashes the CSS variable names too, so never write `var(--sanity-…)` by
   hand: reference tokens through `{…}` or `token()` from `#styled-system/tokens`.
3. **`panda.config.ts` is frozen** except for theme tokens. No `staticCss`, no config recipes, no
   new conditions. Responsive values use literal `@media screen and (min-width: …px)` keys.
4. **No Panda runtime.** Every `css()`/`cva()`/`sva()` call must be statically resolvable (the
   build warns otherwise). Prop-driven variants are objects of literal `css()` calls (see
   `props/`), or custom properties set inline and read by one static class.
5. **Contexts live in `src/_singletons`** (lint rule). Put each kit context in
   `src/_singletons/context/<Name>Context.ts` like the existing ones, add it to
   `src/_exports/_singletons.ts`, and import it from `'sanity/_singletons'` as the existing code
   does. Then regenerate the exports snapshot:
   `pnpm vitest run --project=sanity packages/sanity/test/exports.test.ts -u`.
6. React 19: `ref` is a prop, no `forwardRef`, no `displayName`, no `useContext` (use `use()`).
7. `className` and `style` always merge, never clobber. Every component renders a `data-ui`
   attribute with its v4/v5 name (`data-ui="Card"`) because existing `.css.ts` selectors and tests
   key on it.
8. Do not weaken the linter, do not edit `.oxlintrc.json`.

## API: drop-in for the call sites

The kit keeps the props the studio's call sites already pass, so porting a call site is mostly an
import change. Measured prop usage across the repo decides the shape:

| Kit export                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | API it follows                       | Notes                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Box`, `Flex`, `Grid`, `VStack`, `HStack`, `Container`, `Text`, `Heading`, `Code`, `Eyebrow`, `Icon`, `IconButton`, `Link`, `PressArea`, `Spinner`, `VisuallyHidden`, `TooltipGroup`                                                                                                                                                                                                                                                                                                                                                                     | `ui5` (v5), as used in the repo      | Also accept the v4 spellings the v4 call sites use (`Flex` `align`/`justify`/`direction`/`wrap`, `Text` `muted`/`accent`/`textOverflow="ellipsis"`) so both kinds of call site port by import only                                                              |
| `Card`, `Stack`, `Inline`, `Badge`, `Button`, `TextInput`, `TextArea`, `Select`, `Checkbox`, `Switch`, `Radio`, `Label`, `Avatar`, `AvatarStack`, `AvatarCounter`, `Skeleton`, `TextSkeleton`, `KBD`, `Hotkeys`, `Breadcrumbs`, `Popover`, `Tooltip`, `TooltipDelayGroupProvider`, `Dialog`, `DialogProvider`, `Menu`, `MenuItem`, `MenuDivider`, `MenuGroup`, `MenuButton`, `Tab`, `TabList`, `TabPanel`, `Autocomplete`, `Layer`, `LayerProvider`, `Portal`, `PortalProvider`, `BoundaryElementProvider`, `ErrorBoundary`, `useToast`, `ToastProvider` | `@sanity/ui` v4, as used in the repo | `Button` also accepts v5's `iconStart`/`iconEnd`. Responsive arrays and the 0–9 space scale everywhere                                                                                                                                                          |
| `useClickOutsideEvent`, `useGlobalKeyDown`, `useMediaIndex`, `useElementSize`, `usePrefersDark`, `usePrefersReducedMotion`, `useLayer`, `usePortal`, `useBoundaryElement`, `focusFirstDescendant`, `focusLastDescendant`, `isHTMLElement`, `rem`                                                                                                                                                                                                                                                                                                         | `@sanity/ui` v4                      | Plain TypeScript                                                                                                                                                                                                                                                |
| `KitProvider`, `useKitTheme`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | new                                  | Replaces `ThemeProvider`/`useTheme_v2`/`studioTheme`/`buildTheme` for the studio: sets `data-scheme` and `color-scheme`, the root `--card-*` variables, and gives JS a mirror of the numeric scales (space, radius, media, container, font sizes, avatar sizes) |

Where Studio's own wrappers exist (`src/ui-components`: `Button`, `Dialog`, `MenuItem`, `Popover`,
`Tooltip`, `Tab`, `MenuButton`, `MenuGroup`, …), they keep their API and are reimplemented on the
kit; call sites keep importing the wrapper.

Native elements stay native where v4 rendered native elements and behaviour must not change:
`TextInput`, `TextArea`, `Select` (a styled native `<select>`), `Checkbox`, `Radio` and `Switch`
keep `onChange(event)` with `event.currentTarget.checked`/`value`. Base UI supplies the behaviour
of `Popover`, `Tooltip` (+ delay group), `Dialog`, `Menu`/`MenuButton`, `Tabs`, `Autocomplete`
(Combobox) and `Toast`.

## Theme surface: `--card-*` variables

About 140 existing `.css.ts` files read v4's card variables (`--card-bg-color`,
`--card-fg-color`, `--card-border-color`, `--card-muted-fg-color`, `--card-muted-bg-color`,
`--card-icon-color`, `--card-accent-fg-color`, `--card-link-color`, `--card-link-fg-color`,
`--card-code-bg-color`, `--card-code-fg-color`, `--card-focus-ring-color`,
`--card-backdrop-color`, `--card-skeleton-color-from`/`-to`, `--card-shadow-{outline,umbra,penumbra,ambient}-color`,
`--card-hairline-{soft,hard}-color`, `--card-badge-<tone>-{bg,fg,dot,icon}-color`,
`--card-avatar-<hue>-{bg,fg}-color`). `KitProvider` sets them for the default tone on the root and
`Card` re-sets them for its `tone`, from the theme's `colors.surface.<tone>.*`, `colors.badge.*`
and palette tokens. These names are literal (not Panda tokens), so they survive `hash: true`.
Interactive Cards and Buttons switch their own `bg`/`fg`/`border` on hover, pressed, selected and
disabled from `colors.selectable.*` / `colors.solid|ghost|bleed.*`.

`--sui-*` variables (from `ui5/styles.css`) are not provided: port them to tokens.

## Layering

`Layer`/`LayerProvider`/`useLayer` keep v4's z-offset stacking (`zOffset`, `isTopLayer` for
Escape handling). Base UI popups render into the element from `usePortal()` (`PortalProvider`),
falling back to `document.body`, and take their z-index from the layer context, so popovers inside
dialogs stack above the dialog.

## Props engine (`props/`)

Responsive layout props compile to static classes, the same model as `ui5`:

- `scripts/generateUiKitProps.mjs` writes `props/{space,layout,shape,free}.css.ts`: an array per
  prop with one record of class names per breakpoint (index 0 = base, then 360, 600, 900, 1200,
  1800 px), keyed by value. Free-valued props (`flexBasis`, `width`, `gridTemplateColumns`, …) get
  one class per breakpoint reading `--kit-<prop>[-bpN]`, which the component sets inline.
- `props/defs.ts` groups them (`boxDefs`, `paddingDefs`, `gapDefs`, `flexParentDefs`,
  `gridParentDefs`, `shapeDefs`, …) and exports the prop types.
- `resolveProps(props, defs)` in `props/resolve.ts` returns `{className, style, rest}`.

To add a value or a prop, edit the generator and re-run it; never edit the generated files.

## Layout

One directory per area, each with an `index.ts` that the top-level `index.ts` re-exports (add the
line when the area gets its first export; empty files fail lint):
`theme/`, `layout/`, `typography/`, `display/`, `controls/`, `overlays/`, `layer/`, `menu/`,
`tabs/`, `autocomplete/`, `toast/`, `hooks/`, `utils/`. Every component sits in its own folder
with its `.tsx` and `.css.ts`. Inside `packages/sanity`, import the kit relatively
(`../../ui-kit`), never through a package entry.
