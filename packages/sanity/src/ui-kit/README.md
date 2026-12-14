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
   `'{fontSizes.text.1}'`, `'{shadows.elevation.2}'`, `'{zIndex.popover}'`. The names and values
   are in `@repo/eval-sanity-theme/generated/panda/preset.ts` and
   `@repo/eval-sanity-theme/generated/resolved.json` (or the Panda MCP `get_tokens` /
   `get_semantic_tokens`, cwd `packages/sanity`). Do not read them from
   `packages/sanity/styled-system/tokens/index.js`: under `hash: true` it holds empty values for
   the semantic colours and shadows, and hashed `var()`s for the spacing. Never invent a token
   name, never hard-code a colour. `hash: true` hashes the CSS variable names too, so never write `var(--sanity-…)` by
   hand: reference tokens through `{…}` or `token()` from `#styled-system/tokens`.
3. **`panda.config.ts` is frozen** except for theme tokens. No `staticCss`, no config recipes, no
   new conditions. Responsive values use literal `@media screen and (min-width: …px)` keys.
   A nested selector key must start or end with `&` (`'& > span'`, `'[data-open] &'`): a key
   Panda cannot place relative to the class is dropped with a warning.
4. **No Panda runtime.** Every `css()`/`cva()`/`sva()` call must be statically resolvable (the
   build warns otherwise). Prop-driven variants are objects of literal `css()` calls (see
   `props/`), or custom properties set inline and read by one static class.
5. **Contexts live in `src/_singletons`** (lint rule). Put each kit context in
   `src/_singletons/context/Kit<Name>Context.ts` (every kit context is named `Kit*`), add it to
   `src/_exports/_singletons.ts`, and import it from `'sanity/_singletons'`, never relatively.
   `ui-kit/index.ts` keeps its single `oxc/no-barrel-file` line disable for that reason. Then
   build the workspace dependencies (`pnpm --filter "sanity^..." run build`) and regenerate the
   exports snapshot: `node_modules/.bin/vitest run --project=sanity packages/sanity/test/exports.test.ts -u`.
   The test fails to load without those dependencies built.
6. React 19: `ref` is a prop, no `forwardRef`, no `displayName`, no `useContext` (use `use()`).
7. `className` and `style` always merge, never clobber. Every component renders a `data-ui`
   attribute with its v4/v5 name (`data-ui="Card"`) because existing `.css.ts` selectors and tests
   key on it.
8. Do not weaken the linter, do not edit `.oxlintrc.json`.
9. **Call binaries as `node_modules/.bin/<bin>`** (`oxlint`, `oxfmt`, `vitest`, `tsc`, `panda`).
   `pnpm exec` and `pnpm vitest` run an install first, which rewrites `pnpm-workspace.yaml`:
   `git checkout pnpm-workspace.yaml` after any `pnpm` command.
10. **Never double a kit rule (`&&`) to beat another kit rule.** The migrate skill's `&&` is how a
    call site beats a kit rule, so it has to meet nothing of equal specificity in the kit. Kit-internal
    precedence comes from rules that exclude each other (a data attribute, `:not()`), one class per
    rule, or `:where()` for a reset. `typography/__tests__/CallSiteOverride.browser.test.tsx` checks
    it for `Link`, `Text` and `Button`.

11. **No `!important`, and no `!` suffix, in a `css()` value.** With `hash: true`, `@pandacss/transformer`
    (2.6.0) rewrites such a call to a class name it hashed together with the `!` and wrote without
    one (`color: 'red !important'` becomes `sanity-qDfwn`), where `panda cssgen` and the bundle have
    the rule as `.sanity-hihALq\!`. The rule is in `bundle.css` and no element has its class, so the
    declaration silently never applies (checked with `panda cssgen` and with `pnpm --filter sanity
    build`: the runtime `css()` returns `sanity-hihALq!`, only the static rewrite is wrong).
    `panda.config.ts` is frozen, so win by specificity instead: `&&`, an id or `:is()`. The kit's
    rules sit at one class (see 10), which is why `&&` is enough. `__tests__/noImportant.test.ts`
    fails on a `.css.ts` in `ui-kit` or `ui-components` that has one.

## API: drop-in for the call sites

The kit keeps the props the studio's call sites already pass, so porting a call site is mostly an
import change. Measured prop usage across the repo decides the shape:

| Kit export                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | API it follows                       | Notes                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Box`, `Flex`, `Grid`, `VStack`, `HStack`, `Container`, `Text`, `Heading`, `Code`, `Eyebrow`, `Icon`, `IconButton`, `Link`, `PressArea`, `Spinner`, `VisuallyHidden`, `TooltipGroup`                                                                                                                                                                                                                                                                                                                                                                     | `ui5` (v5), as used in the repo      | Also accept the v4 spellings the v4 call sites use (`Flex` `align`/`justify`/`direction`/`wrap`, `Text` `muted`/`accent`/`textOverflow="ellipsis"`) so both kinds of call site port by import only                                                              |
| `Card`, `Stack`, `Inline`, `Badge`, `Button`, `TextInput`, `TextArea`, `Select`, `Checkbox`, `Switch`, `Radio`, `Label`, `Avatar`, `AvatarStack`, `AvatarCounter`, `Skeleton`, `TextSkeleton`, `KBD`, `Hotkeys`, `Breadcrumbs`, `Popover`, `Tooltip`, `TooltipDelayGroupProvider`, `Dialog`, `DialogProvider`, `Menu`, `MenuItem`, `MenuDivider`, `MenuGroup`, `MenuButton`, `Tab`, `TabList`, `TabPanel`, `Autocomplete`, `Layer`, `LayerProvider`, `Portal`, `PortalProvider`, `BoundaryElementProvider`, `ErrorBoundary`, `useToast`, `ToastProvider` | `@sanity/ui` v4, as used in the repo | `Button` also accepts v5's `iconStart`/`iconEnd`. Responsive arrays and the 0–9 space scale everywhere                                                                                                                                                          |
| `useClickOutsideEvent`, `useGlobalKeyDown`, `useMediaIndex`, `useElementSize`, `usePrefersDark`, `usePrefersReducedMotion`, `useLayer`, `usePortal`, `useBoundaryElement`, `focusFirstDescendant`, `focusLastDescendant`, `isHTMLElement`, `rem`                                                                                                                                                                                                                                                                                                         | `@sanity/ui` v4                      | Plain TypeScript                                                                                                                                                                                                                                                |
| `KitProvider`, `useKitTheme`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | new                                  | Replaces `ThemeProvider`/`useTheme_v2`/`studioTheme`/`buildTheme` for the studio: sets `data-scheme` and `color-scheme`, the root `--card-*` variables, and gives JS a mirror of the numeric scales (space, radius, media, container, font sizes, avatar sizes) |

### Porting notes

- A port of v4 `<Text>` adds `trim` and `as="div"`: v4's `Text` is a trimmed block, the kit's follows
  ui5's, an untrimmed `span`.
- A port of a ui5 `Button` passes `padding` and `density` (or `level`) explicitly. The kit `Button`
  guesses v4 or ui5 spacing from which props are present (padding 3 for v4, 2 for ui5), and a call
  that passes none of the ui5 props gets v4's.
- Stories and tests render under `KitProvider` (`theme/__tests__/KitStory.tsx` has the light and
  dark surfaces, with a `LayerProvider` and a portal element inside the provider).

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
disabled from `colors.selectable.*` / `colors.solid|ghost|bleed.*`. In a `primary` card (the accent's
surface) the theme's `muted-fg` and `code-fg` are shades of the accent, which is never text:
`--card-muted-fg-color` is the default surface's, `--card-code-fg-color` the card's own `fg`
(`NO_ACCENT_TEXT` in `theme/generateTokens.mjs`). A `Button` with no tone of its
own takes the tone of the `Card` it is in, as v4's does (a ghost button in a caution card is a
caution button); in a `transparent` (neutral) card it takes the `transparent` colours of
`buttonColors`, a ghost button one step off the card and a bleed button the card itself, because
the theme has no button colours for that surface. The states of a button sit at the specificity of
one class (`:where()`), so a call site's `&&` overrides any of them, hovered included. A Card is interactive when its
effective `data-as` is `button` or `a`: a pane row that passes a link component as `as` also passes
`data-as="a"`, and gets the same colours and focus ring as a native anchor. The pressed and
selected states also set `--card-link-color`, `--card-link-fg-color`, `--card-accent-fg-color` and
the muted colour to what reads on the painted background (`theme/contrast.mjs` picks theme tokens
for 4.5:1; `theme/__tests__/stateContrast.test.ts` checks every tone in both schemes). A Card that
has the scheme and tone of the Card above, and is not below an interactive one, declares nothing
again; `data-scheme` is only rendered on a Card that flips the scheme.

A popup that renders in a portal (`Popover`, `Tooltip`, `Dialog`, `Menu`, `Autocomplete`, `Toast`)
carries a theme boundary of its own, `usePortalTheme()` in `theme/portalTheme.tsx`: `data-scheme`,
`data-tone` and the whole contract above (the tone's variables, the scheme's focus ring, shadows,
badges and avatars, `color-scheme`), resolved from the `scheme` and `tone` props or from the
`Card` or `KitProvider` the popup is declared in. `portal={false}` renders a popup in place instead
of in a portal. A `Popover` renders in place unless `portal` is set, as in `@sanity/ui`: `portal`
(or a name) portals it. `Tooltip`, `Dialog`, `Menu` and `Autocomplete` portal by default.

A `Popover` takes the first of `placement` and `fallbackPlacements` that fits, as v4's Floating UI
`flip` does (`overlays/fallbackPlacement.ts`, because Base UI can only flip to the opposite side).
Without `fallbackPlacements` it tries v4's defaults for its placement (`DEFAULT_FALLBACK_PLACEMENTS`),
so a `bottom-start` popover at the right edge opens to the left of its reference, not shifted below.
Base UI is given the placement that fits and only shifts it. A `Popover` whose child is a `Tooltip`
(or the `ui-components` `LazyTooltip`) is anchored to the element the tooltip wraps: the popover hands
the tooltip a `ref` made by `createReferenceRef` (`overlays/referenceRef.ts`), which the tooltip
answers with the element of its own child instead of attaching it to its popup.

A `Tooltip` resolves its placement the same way (`useFallbackPlacement`), with v4's tooltip defaults
(`DEFAULT_TOOLTIP_FALLBACK_PLACEMENTS`: the other ends of its side first, then the opposite side).

A `Card` with no `tone` is `default`, as in v4 and `ui5`: it takes the colours of the default
surface, whatever the card above is. `tone="inherit"` keeps the tone above (v4's `inherit`). A `Button`
declares the surface it is on as interactive, so a `Card` inside a button sets its own `--card-*`
variables and does not take the button's state colours.

Like v4's `Box`, the layout primitives (`Box`, `Flex`, `Grid`, `Stack`, `Inline`, `Container`, `Card`)
and `TabPanel` set `min-width: 0` and `min-height: 0`: a flex or grid item made of them may shrink
below its content (`ui5` sets it on `Box`, `Flex` and `Grid` only). A `Card` is a `display: block`
whatever its element (`as="span"`, `ins` or `del` included), as in v4, where only a `styled(Card)`
given an `as` loses it because the `as` replaces the Card; an inline Card sets `display` itself. v4's
`Badge`, `Skeleton` and `MenuItem` are `Box`es too and have no `min-width: 0` here.

A `Card` renders one tree whatever its tone does: the context provider is always there, so a tone
that flips between `inherit` and an explicit one (or a scheme that flips) never remounts what is
inside it.

`--sui-*` variables (from `ui5/styles.css`) are not provided: port them to tokens.

An `Icon` is painted with `color` (the foreground of the card, or `muted`, or its `tone`): it does not
read `--card-icon-color` or `--sui-icon-color`. The icon of a `Text`, a `Button` or a `MenuItem` (an
`@sanity/icons` component, which carries `data-sanity-icon`) does read `--card-icon-color`. A call
site that wants a kit `Icon` in the icon colour of its card or button sets
`style={{color: 'var(--card-icon-color)'}}`, as it set `--sui-icon-color` on a `ui5` icon.

v4's `color.muted.<tone>.<state>.{bg,fg,border,icon}` (a muted tone's hovered, pressed, selected and
disabled colours, such as the hover of a Portable Text annotation) has no `--card-*` variable. The
same values are in the theme as `colors.ghost.<tone>.<state>.{bg,fg,border,icon}`, for the `default`,
`positive`, `caution` and `critical` tones (`suggest` too), light and dark
(`theme/__tests__/mutedTokens.test.ts` compares them with `studioTheme`). Read them with
`'{colors.ghost.caution.hovered.bg}'` in a `.css.ts`. They differ for `primary`, which is the accent
in this theme (v4: blue), and the theme has no ghost colours for `neutral`/`transparent`.

## Layering

`Layer`/`LayerProvider`/`useLayer` keep v4's z-offset stacking (`zOffset`, `isTopLayer` for
Escape handling). `useLayer()` throws without a `LayerProvider`, as v4's does: the studio mounts one
at its root, and so must a story or a test that renders a bare `Menu`. Base UI popups render into
the element from `usePortal()` (`PortalProvider`), falling back to `document.body`, inside a
`LayerProvider` of their own (`zOffset` 400 for a popover or a menu, 600 for a dialog, 200 for a
tooltip). So a menu in a dialog stacks above the dialog, a submenu above its menu, and Escape
and outside presses only reach the layer that is on top (`isTopLayer`).

**Transitional (until phase D removes the v4 providers from the studio root):** while a v4
`ThemeProvider` is above, every kit `LayerProvider` (so every `Dialog`, `Popover`, `Menu`, `Tooltip`
and `LegacyLayerProvider` of a pane, a dialog or a footer) also provides the context of a
`@sanity/ui` v4 `LayerProvider` (`layer/LegacyLayerBridge.tsx`), with the z-index and level the kit
layer resolved. A v4 `useLayer()` or `Popover` in a custom input of a plugin therefore stacks above
the pane or dialog it is in, instead of at the z-index of the v4 root. The bridge sets the v4 layer
context value itself instead of rendering v4's provider, which registers with its parent on mount
and listens to the media queries per instance: it registers with the v4 layer above only while the
kit layer is `active`, so closed tooltips do not stop a v4 dialog from being the top layer, and it
has no listener. A v4 layer opened in a kit layer registers with the bridge but the kit does not
count it, so Escape still reaches the kit layer first. Delete the file with the last v4 provider.

Closed overlays keep their content mounted, as `@sanity/ui` does, under a hidden `<Activity>`:
a `Tooltip` renders it from the first render, a `Popover` and the popup of a `MenuButton` or
`MenuGroup` from the first time they open or their reference gets focus or the pointer (`focusin`,
`pointerenter`, `pointerdown`), which is when `@sanity/ui` mounts them. A hidden `Activity` runs the
cleanup of every effect below it, so a closed overlay holds no Escape or outside press listener, and
its layer is inactive (`LayerProvider active={false}`): it takes no part in the layer stack and has no
z-index registered. The content stays visible while the exit transition plays. A `disabled`
`Tooltip` renders its child only. A `Popover` with no reference (`referenceElement` and `children`
both missing) is not positioned by Base UI: it renders `position: absolute` at the place its own
`style` gives it. A popover reports the placement it ended up in as `data-placement`, and hides
while its reference is out of `referenceBoundary`.

Popups that do not trap focus (popover, menu, autocomplete) are anchored to a plain element, with no
Base UI trigger. The focus guards Base UI renders for them would leave dead Tab stops, so
`layer/Portal.css.ts` (`popupPortal`) and `KitProvider` hide them. A modal `Dialog` keeps its guards.

The login graph: Base UI is about a hundred modules that nothing before sign-in renders, and the
`sanity` entry's static imports are downloaded before the login screen (see `AGENTS.md`). The kit
modules built on it (`Dialog`, `Tooltip`, `Popover`, `Menu`, `Tabs`, `Toast`, `Autocomplete`) must
not be reachable from that graph. Code the entry imports statically (the `ui-components` `Button`
with `tooltipProps`, `UserAvatar`, `MediaPreview`, the not-authenticated and request error screens)
uses `LazyTooltip` and `LazyDialog` from `ui-components` instead of `Tooltip` and `Dialog`: they
render the child, or nothing, until the implementation has loaded. `scripts/__tests__/cdnBundle.test.ts`
builds the CDN bundle and fails when a Base UI module is in the static closure of `index.mjs`.

Fonts: the Inter and IBM Plex Mono `@font-face` rules are the first rules of the built
`lib/bundle.css` (the woff2 files are in `lib/fonts/`, referenced relative to it), put there by
`bundledFonts()` in `scripts/bundledFonts.ts`, which the CDN bundle (`package.bundle.ts`) uses too
for its `index.css` and `fonts/`. No JS file imports a font stylesheet: a bare `.css` file
cannot be `require()`d. Apps that resolve the package to its sources get the same rules from
`@repo/pandacss/panda.css`, which imports the theme's `generated/css/fonts.css` by relative path.

Labels: the kit's own accessible names (`Close dialog`, `Clear`, `Open`, `Loading...`) are studio
locale keys (`ui-kit.*` in the `studio` namespace), with the English text as the default value so
that a component renders in a test without a `LocaleProvider`.

## Metrics and behaviour measured against the baseline

- **Text metrics.** `Text`, `Code`, `Heading` and `Eyebrow` render with `ui5`'s line heights (1.5, 1.5,
  1.25 and 1.15 of the font size) and trim, because the studio's own call sites used `ui5`'s: text
  of size 1 is 19.5px high and 9.5px trimmed. `Label` and the text of controls (`Button`, `MenuItem`
  text, `Dialog` title) keep `@sanity/ui` v4's (19px, 9px). The scales are in
  `typography/generate.mjs` (`UI5_SCALES`); the theme's `font.*` tokens give the font size, the
  letter spacing and, for `Text` and `Code`, the trim. `typography/__tests__/TextMetrics.browser.test.tsx`
  and `menu/__tests__/MenuItemMetrics.browser.test.tsx` pin them.
- **Icons** in a control's text take `--card-icon-color`, as v4's `Text` does, so bleed and ghost
  button icons are lighter than their label. An `Icon` is `display: block` with a rule as specific
  as the `&&` of a call site's mark (`:not([hidden])`), which is how `ui5`'s icon wins over it.
- **Tooltip.** It opens on hover and on focus, as `@sanity/ui`'s does, except for the focus a
  dialog moves into itself on open (its first button, often the close button):
  `overlays/tooltip/focusSuppression.ts`. Base UI would open a tooltip for that focus, which matches
  `:focus-visible` while no pointer was used. `element.focus()` still opens a tooltip, as the
  call sites' tests expect.
- **Neutral tone.** A neutral `Card` is the theme's `transparent` surface and a solid neutral
  `Button` a gray from it. v4's neutral badge and menu row are the default ones, and so are the
  kit's. v4's dark neutral card is `surface.default.muted-bg` (#191a24); the theme's `transparent`
  surface is darker (#0d0e12), until the theme has a neutral surface of its own.
- **Menu rows** paint their hotkeys with `--card-kbd-*` set from the row's state, and the icon of
  the selected row in its text color. A `Menu` renders its rows in a `data-ui="Stack"`, which call
  sites select (`DocumentNavigationMenu.css.ts`).

## Props engine (`props/`)

Responsive layout props compile to static classes, the same model as `ui5`:

- `scripts/generateUiKitProps.mjs` writes `props/{space,layout,shape,free,spaceTokens}`: an array
  per prop with one record of class names per breakpoint, keyed by value, for the props with a few
  values (`display`, `overflow`, `radius`, …). Free-valued props (`flexBasis`, `width`,
  `gridTemplateColumns`, …) and the space props (`padding*`, `margin*`, `gap`, `inset`, `top`, …)
  get one class per breakpoint reading `--kit-<prop>[-bpN]`, which the component sets inline: the
  space props set the CSS variable of the space step (`spaceTokens.ts`, read from
  `styled-system/tokens`, so run `panda codegen` first), `calc(-1 * var(…))` for a negative one.
  **A class and its custom property go together**: an element that has a space class has to have
  the `style` that `resolveProps` returns (`props/__tests__/spaceInline.test.tsx` checks it).
- The breakpoints are the theme's `media` plus the base value, 7 entries: `theme/breakpoints.mjs`
  (read from the theme) for every generator, `kitScales.media` for `resolveProps()` and
  `useMediaIndex()`.
- A component sets `display` only through this engine (`Box` `block`, `Flex` `flex`, …), never in
  its own `.css.ts` too: the element gets one display class, and `hidden` still hides it.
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
