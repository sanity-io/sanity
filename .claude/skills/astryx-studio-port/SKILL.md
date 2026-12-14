---
name: astryx-studio-port
description: "How to port Studio UI off @sanity/ui (v4 and the ui5 alias), styled-components and Panda CSS onto Astryx + StyleX on the Studio UI stack eval's Astryx arm. Read it before porting any file on a ui-eval-astryx branch."
---

# Porting Studio UI to Astryx (eval arm 1)

This branch is one arm of the Studio UI stack eval. It never merges. The goal is **zero imports of
`@sanity/ui` (any subpath), `ui5` and `styled-components`**, with every Panda `.css.ts` converted to
StyleX, while the studio looks and behaves the same. Read `.agents/skills/astryx-project/SKILL.md`
(Astryx's own agent skill) and the root `AGENTS.md` too.

## Rules

1. **Behaviour stays the same.** Only rendering changes. No new features, no copy changes, no
   redesigns. Keep props, test ids, aria attributes, keyboard behaviour and focus handling.
2. **Read before use.** Run `pnpm --filter sanity exec astryx component <Name>` (add `--dense` to
   save tokens) before using an Astryx component, and `... astryx hook <name>` for a hook. Never
   guess prop names: Astryx uses `label` for button/badge text, `is*`/`has*` booleans, and
   `value` + `onChange(value)` for inputs.
3. **No raw colours or px from v4.** Colours, radii, spacing, font sizes and shadows come from the
   shared theme tokens (below) or Astryx props. Never hand-pick a colour.
4. **Public API stays.** Exported names and prop types of `sanity`, `sanity/structure` etc. keep
   their signatures. If a public type re-exports a `@sanity/ui` type, replace it with a local type
   of the same shape and list it in your report as a changed public type.
5. **Lint:** run `pnpm exec oxlint --disable-nested-config --quiet <your paths>` (type-aware) and
   fix everything; commit normally, never with `LEFTHOOK=0`. On this branch only, the user approved
   listing Astryx's string-enum props (`shade`, `variant`, `color`, `hAlign`, …) in the
   `ignores.attributes` of `@sanity/i18n/no-attribute-string-literals` in `.oxlintrc.json`. If that
   rule flags another Astryx prop whose type is a union of string literals (check with
   `astryx component <Name>`), don't change `.oxlintrc.json` yourself: name the prop in your report
   and the lead adds it. Props that can carry text (`ReactNode`, free strings) stay checked.
6. Never edit `.oxlintrc.json` (see above), `AGENTS.md`, CODEOWNERS, versions or release config.
7. Tests: build first if the test needs built packages, then
   `pnpm vitest run --project=sanity <path>`. Update tests that asserted on `@sanity/ui` internals
   to assert on behaviour, roles and `data-testid`.
8. **Shared datasets** (`test` on ppsg7ml5, the staging e2e project): give every document you seed
   an id prefix unique to you (your branch suffix, e.g. `drafts.ui-eval-astryx-b12-<name>`), record
   the ids in your report, and clean up by deleting only those exact ids. Never delete by type,
   query or time window: other workers share these datasets.
9. **Never edit `e2e/` specs.** Toast-text assertions go through `expectToastText` in
   `e2e/helpers/toast.ts` (it skips screen-reader-only copies, Astryx's live region included).
   Fix a failing spec in product code (for example, map Astryx's built-in strings to the studio
   locale so a dialog's close button reads "Close dialog"), or report it as a failure. A few specs
   still need v4 `data-*` attributes (listed in the eval README); product code may emit them. If
   another spec depends on v4-only markup (`data-ui`, v4 classes), name the spec and selector in
   your report: the fix goes on the shared base, identical for every arm.

## Styling: StyleX

Astryx components ship prebuilt CSS. Studio-own styles are StyleX, compiled into `sanity/bundle.css`
by the package build and injected at runtime in dev, Storybook and Vitest (`@repo/stylex`).

Cascade layers, in this order: `reset, sui, astryx-base, astryx-theme` (`@repo/stylex/layers.css`).
Studio StyleX is unlayered and beats them all. Astryx's own global reset (`reset.css`) is **not**
loaded until `ui5` leaves in phase D: alongside `ui5`'s reset it re-lays out unported parts of the
studio (root line height, block-level `svg`). Don't rely on it, and don't import it.

```tsx
import {primitives, semantic, components} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  root: {
    padding: primitives['--sanity-space-3'],
    borderRadius: primitives['--sanity-radius-2'],
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
    color: semantic['--sanity-color-surface-default-fg'],
  },
})

<div {...stylex.props(styles.root, isActive && styles.active)} />
// on an Astryx component: <HStack xstyle={styles.root}>
```

- `stylex.create` lives in the component file (StyleX's convention). Delete the `.css.ts` (Panda)
  or `styled()` definition you replace. Dynamic values: a function style
  (`size: (px: number) => ({width: px})`) or a CSS custom property set through `style`.
- Token groups (literal CSS variable names, identical to the theme's `--sanity-*` variables):
  - `primitives`: `--sanity-space-0…9`, `--sanity-radius-0…6`, `--sanity-palette-*`,
    `--sanity-font-{text,label,heading,code}-{0…}-{font-size,line-height,…}`, `--sanity-font-*-family`,
    `--sanity-container-0…5`, `--sanity-motion-*`.
  - `semantic`: colours. `--sanity-color-surface-<tone>-{bg,fg,border,icon,link,backdrop}`,
    `--sanity-color-selectable-<tone>-<state>-{bg,fg,border,icon}`,
    `--sanity-color-{solid,ghost,bleed}-<tone>-<state>-…` (button modes),
    `--sanity-color-input-{default,invalid}-<state>-…`, `--sanity-color-badge-<tone>-…`,
    `--sanity-elevation-1…5` (box shadows), `--sanity-color-focus-ring`, syntax colours.
    Tones: `default primary positive caution critical suggest` (surface also `transparent`); states:
    `enabled hovered pressed selected disabled`.
  - `components`: `--sanity-navbar-*`, `--sanity-field-gap`, `--sanity-layer-*`.
  - `media`: `media0…media5` breakpoints for `@media` keys.
  - The full list: `packages/@repo/eval-sanity-theme/generated/astryx/tokens.stylex.ts`. TypeScript
    rejects a key that does not exist, so a wrong guess fails lint.
- Dark mode is automatic: colours are `light-dark()` pairs.
- Selectors StyleX cannot express (descendant/child selectors, `&:hover > svg`) become a style on
  the child itself, a `data-*` attribute + a style on the parent with a `stylex` pseudo key, or a
  CSS custom property the child reads. StyleX has no descendant selectors by design.
- Reference conversion: `packages/sanity/src/core/components/loadingBlock/LoadingBlock.tsx`
  (Panda `.css.ts` + ui5 `Spinner`/`Text` + v4 `Layer` → StyleX + Astryx).

## Mapping: @sanity/ui v4 and ui5 → Astryx

Astryx gap steps are ×4px (`0 0.5 1 1.5 2 3 4 5 6 8 10`). v4 space index → Astryx step:
`0→0, 1→1, 2→2, 3→3, 4→5, 5→8`. For v4 space 6+ (52px, 84px…) use StyleX with
`primitives['--sanity-space-6']`.

| v4 / ui5                                                                                                                                                                  | Astryx (import `@astryxdesign/core/<Name>`)                                                           | Notes                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Box`                                                                                                                                                                     | `VStack` (or a plain element + `stylex.props`)                                                        | `padding`/`paddingX`/`paddingY` → `padding`/`paddingInline`/`paddingBlock` steps. `flex`, `overflow`, `display` → `xstyle`                                                                                                                                                                                                                                                                                            |
| `Flex`                                                                                                                                                                    | `HStack` (`direction="column"` → `VStack`)                                                            | `align` → cross-axis `align`, `justify` → `justify` (`space-between` → `between`), `gap` step, `wrap="wrap"`                                                                                                                                                                                                                                                                                                          |
| `Stack` / ui5 `VStack`                                                                                                                                                    | `VStack`                                                                                              | `space` → `gap`                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Inline`                                                                                                                                                                  | `HStack wrap="wrap"`                                                                                  | `space` → `gap`                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Grid`                                                                                                                                                                    | `Grid`                                                                                                | `columns={n}`, `gap`; `autoFlow`/spans → `GridSpan` or `xstyle`                                                                                                                                                                                                                                                                                                                                                       |
| `Container`                                                                                                                                                               | `VStack` + `maxWidth` from `primitives['--sanity-container-N']`                                       |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Card`                                                                                                                                                                    | `StudioCard` (local, see gaps)                                                                        | Astryx `Card` is a fixed-variant surface; Studio's tone/border/selected/pressed card is local                                                                                                                                                                                                                                                                                                                         |
| `Text`                                                                                                                                                                    | `Text`                                                                                                | size 0 → `size="xsm"`, 1 → `type="supporting"` (400) or `type="label"` (500), 2 → `type="body"`, 3 → `type="large"`, 4 → `xstyle` with `--sanity-font-text-4-*`. `muted` → `color="secondary"`. `weight` → `weight`. `textOverflow="ellipsis"` → `maxLines={1}`. `align` → `justify`. `accent` → `color="accent"`                                                                                                     |
| `Heading`                                                                                                                                                                 | `Heading`                                                                                             | `level` from the outline; v4 heading `size` → `type`/`xstyle`                                                                                                                                                                                                                                                                                                                                                         |
| `Label`                                                                                                                                                                   | `Text type="label"` (or Astryx `FieldLabel` inside a `Field`)                                         |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Code`                                                                                                                                                                    | `Code` (inline) / `CodeBlock`                                                                         |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Button` (v4, ui5)                                                                                                                                                        | `Button` / `IconButton`                                                                               | Text goes in `label`. `mode="ghost"` → `variant="ghost"`, `mode="bleed"` → `variant="ghost"`, `tone="primary"` default mode → `variant="primary"`, `tone="critical"` → `variant="destructive"`, `icon` → `icon={<Icon icon={MyIcon} />}`, `disabled` → `isDisabled`, `loading` → `isLoading`, `selected` → `ToggleButton`. Inside `packages/sanity` use the studio wrapper `ui-components/button` (ported in phase A) |
| `Badge`                                                                                                                                                                   | `Badge`                                                                                               | `tone` → `variant` (`positive→success`, `caution→warning`, `critical→error`, `primary→info`, `default→neutral`), text → `label`                                                                                                                                                                                                                                                                                       |
| `Spinner`                                                                                                                                                                 | `Spinner`                                                                                             | `muted` → `shade="subtle"`                                                                                                                                                                                                                                                                                                                                                                                            |
| `Avatar`, `AvatarStack`, `AvatarCounter`                                                                                                                                  | `Avatar`, `AvatarGroup`, `AvatarGroupOverflow`                                                        | user colours stay from `UserColorManager` via `style`/StyleX                                                                                                                                                                                                                                                                                                                                                          |
| `Icon` (ui5) / `@sanity/icons`                                                                                                                                            | `Icon icon={SomeIcon}` or the `@sanity/icons` element directly                                        | keep `@sanity/icons` as the icon set                                                                                                                                                                                                                                                                                                                                                                                  |
| `TextInput`                                                                                                                                                               | `TextInput`                                                                                           | `onChange(value)`; needs `label` (use `isLabelHidden`-style prop per `astryx component TextInput` when there is no visible label)                                                                                                                                                                                                                                                                                     |
| `TextArea`, `Select`, `Checkbox`, `Switch`, `Radio`                                                                                                                       | `TextArea`, `Selector`, `CheckboxInput`, `Switch`, `RadioList`                                        |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Autocomplete`                                                                                                                                                            | `Typeahead` / `BaseTypeahead`                                                                         |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Menu`, `MenuButton`, `MenuItem`, `MenuDivider`, `MenuGroup`                                                                                                              | `DropdownMenu`, `DropdownMenuItem`, `DropdownMenuDivider`, `DropdownMenuSubMenu`, `DropdownMenuGroup` | inside `packages/sanity` use `ui-components/menu*` (ported in phase A)                                                                                                                                                                                                                                                                                                                                                |
| `Popover`                                                                                                                                                                 | `Popover` (native popover, top layer)                                                                 |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Tooltip`, `TooltipDelayGroupProvider`                                                                                                                                    | `Tooltip` (or a component's `tooltip` prop)                                                           | inside `packages/sanity` use `ui-components/tooltip`                                                                                                                                                                                                                                                                                                                                                                  |
| `Dialog`                                                                                                                                                                  | `Dialog` / `AlertDialog`                                                                              | inside `packages/sanity` use `ui-components/dialog`                                                                                                                                                                                                                                                                                                                                                                   |
| `TabList`, `Tab`, `TabPanel`                                                                                                                                              | `TabList`, `Tab`                                                                                      | panels: render the active one with `role="tabpanel"`                                                                                                                                                                                                                                                                                                                                                                  |
| `useToast().push({status,title,description})`                                                                                                                             | `useStudioToast()` (local adapter on Astryx `useToast`)                                               |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ToastProvider`                                                                                                                                                           | none (Astryx toasts need no provider)                                                                 |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Skeleton`, `TextSkeleton`                                                                                                                                                | `Skeleton`                                                                                            |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Hotkeys`                                                                                                                                                                 | `Kbd`                                                                                                 |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Breadcrumbs`                                                                                                                                                             | `Breadcrumbs`                                                                                         |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `VisuallyHidden`                                                                                                                                                          | `VisuallyHidden`                                                                                      |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Link` (ui5)                                                                                                                                                              | `Link`                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Eyebrow` (ui5)                                                                                                                                                           | `Text type="label"` + `xstyle` (uppercase, letter-spacing)                                            |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `PressArea` (ui5)                                                                                                                                                         | plain `<button>` + StyleX, or `ClickableCard`                                                         |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ThemeProvider`, `useTheme`, `useTheme_v2`, `getTheme_v2`, `studioTheme`, `buildTheme`, `rgba`, `rem`                                                                     | tokens                                                                                                | read values from the StyleX tokens; `rem(n)` → `${n / 16}rem`                                                                                                                                                                                                                                                                                                                                                         |
| `useClickOutsideEvent`, `useGlobalKeyDown`, `useElementSize`, `useMediaIndex`, `usePrefersDark`, `usePrefersReducedMotion`, `focusFirstDescendant`, `focusLastDescendant` | local hooks (see gaps)                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Layer`, `LayerProvider`, `useLayer`, `Portal`, `PortalProvider`, `usePortal`, `BoundaryElementProvider`, `useBoundaryElement`                                            | local (see gaps)                                                                                      | Astryx overlays use the top layer, so most z-index layering goes away                                                                                                                                                                                                                                                                                                                                                 |
| `styled(X)` / `styled.div` / `css` from styled-components                                                                                                                 | StyleX on the element, or on the Astryx component's `xstyle`                                          |                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Panda `css()` in `*.css.ts`                                                                                                                                               | `stylex.create` in the component file                                                                 |                                                                                                                                                                                                                                                                                                                                                                                                                       |

## Gaps: local pieces built in phase A

Import them relatively from `packages/sanity/src/core/astryx/` (the barrel `index.ts`, or the file
itself). Every export is `@internal`. Until a gap piece exists, do not invent your own copy: tell
the lead.

### Gap kit API

**`StudioCard`** (`card/StudioCard.tsx`): replaces v4 `Card`. Polymorphic: `as` takes an element name
or a component, and its props and `ref` type follow.

- `tone`: `'default'` (the default, as in v4) `| 'transparent' | 'primary' | 'positive' | 'caution' |
  'critical' | 'suggest' | 'neutral' | 'inherit'`. `neutral` renders like `default`. `inherit` keeps
  the colours of the nearest `StudioCard` (what v4's `tone="inherit"` did).
- `border`, `borderTop`, `borderRight`, `borderBottom`, `borderLeft`: booleans, 1px in the card's
  border colour. A side prop wins over `border`.
- `radius` (v4 radius index 0 to 6), `shadow` (0 to 5, from `--sanity-elevation-N`), `padding`,
  `paddingX`, `paddingY`, `paddingTop`, `paddingRight`, `paddingBottom`, `paddingLeft` (v4 space index
  0 to 9). Each can be an array, as in v4: entry 0 below the first breakpoint, entry N from the Nth
  theme breakpoint (`media0` to `media5`). Precedence is v4's: `padding`, then `paddingX` / `paddingY`,
  then the single sides.
- `selected`, `pressed`, `disabled`: set `data-selected` / `data-pressed` and the matching
  `selectable` colours. `disabled` sets `disabled` on a `button` and `aria-disabled` + `data-disabled`
  on anything else.
- `muted`: background is `--card-muted-bg-color`. `focusRing`: v4's `__unstable_focusRing`, an inset
  ring on `:focus-visible`. `overflow`: `auto | clip | hidden | scroll | visible`.
- `scheme`: `'light' | 'dark'` forces a colour scheme for the subtree (a nested Astryx `Theme` plus
  `color-scheme`). Descendant cards inherit it.
- `xstyle` (StyleX styles, applied last), `className`, `style`, `ref`, `children`, and every
  attribute of the rendered element.
- No `flex`, `height`, `width`, `display` or `margin*` props (v4 had them): lay the card out with an
  Astryx stack or `xstyle`.
- It is interactive (hover, press, `selectable-<tone>-enabled|hovered|pressed` tokens) when `as` is
  `'button'`, `'a'` or a component. `selected`, `pressed` and `disabled` use the selectable tokens on
  any element.
- It renders `data-ui="Card"`, `data-tone` (the effective tone), `data-scheme` (when forced),
  `data-as`, as v4 did, so existing tests and CSS keep working.
- Descendants read the card's colours as CSS custom properties, like v4's `var(--card-fg-color)`:
  `--card-bg-color`, `--card-muted-bg-color`, `--card-fg-color`, `--card-muted-fg-color` (also
  `--card-fg-muted-color`), `--card-border-color`, `--card-icon-color`, `--card-link-color` (also
  `--card-link-fg-color`), `--card-accent-fg-color`, `--card-code-bg-color`, `--card-code-fg-color`,
  `--card-backdrop-color`, `--card-focus-ring-color`. v4's `--card-badge-*` and `--card-shadow-*` are
  not set: use `semantic['--sanity-color-badge-<tone>-…']` and `semantic['--sanity-elevation-N']`.
- `useStudioCardTone()` returns `{tone, scheme}` of the nearest card (`tone` is `'default'`, `scheme`
  `undefined` outside one). It replaces `useRootTheme().tone` / `.scheme`.

**Layering** (`layer/`), shaped like v4:

- `LayerProvider` (`zOffset?: number | number[]`, default 0) starts a layer. Its `zIndex` is the
  parent's plus `zOffset`. `useLayer()` returns `{zIndex, isTopLayer, level, size, registerChild,
  version}` and **throws outside a `LayerProvider`**, like v4. `isTopLayer` is `false` while a nested
  provider is mounted below it.
- `Layer` (`as?`, `zOffset?` default 1, `onActivate?`, plus `div` props) renders an element with the
  layer's `z-index`.
- `PortalProvider` (`element?`, `__unstable_elements?`), `usePortal()` returns `{element, elements,
  boundaryElement}`, `Portal` (`__unstable_name?`) renders into `element` (or the named one). Without
  a provider the element is a `<div data-portal>` on `document.body`, as in v4; a provider with no
  `element` uses `document.body`. The deprecated `boundaryElement` prop is dropped.
- `BoundaryElementProvider` (`element`), `useBoundaryElement()` returns `{element}`, `null` outside.
- These are not Astryx's `LayerProvider`. Astryx overlays use the top layer and need no z-index.
  Astryx toasts want Astryx's own `LayerProvider` near the root (see `useStudioToast`).

**Hooks** (`hooks/`), same signatures as v4:

- `useClickOutsideEvent(listener | false | undefined, elementsGetter?, boundaryGetter?)`
- `useGlobalKeyDown(handler, options?)` (keep `options` referentially stable)
- `useElementSize(element | null)` returns `{content, border}` (`{width, height}` each) or `null`;
  `useElementRect(element | null)` returns a content rect or `null`
- `useMediaIndex()` (0 to 6, from the theme breakpoints 360, 600, 900, 1200, 1800, 2400),
  `usePrefersDark(getServerSnapshot?)`, `usePrefersReducedMotion(getServerSnapshot?)`
- `focusFirstDescendant(el)`, `focusLastDescendant(el)`, `rem(px)` (`0` stays `0`)

**`useStudioToast()`** (`toast/`): returns `{push(params)}`, stable across renders. `params` is v4's
`{id, status, title, description, closable, duration}`; `push` returns the id. `error` is an Astryx
`error` toast, every other status an `info` toast. `id` updates a visible toast in place.
`duration` defaults to 5000, `Infinity` never closes, `0.01` removes the toast with that `id`.
Without `closable` the toast has no close button. Add Astryx's `LayerProvider` near the app root,
or the first toast mounts a fallback viewport and warns once in development.

## What to report

Ported files, files you could not port and why, remaining `@sanity/ui`/`ui5`/`styled-components`/
Panda imports in your slice (`rg -n "from '(@sanity/ui[^']*|ui5[^']*|styled-components)'" <paths>`),
changed public types, lint result (and any Astryx enum prop the i18n rule still flags), tests run, and every place the
Astryx CLI docs, skill or StyleX docs helped or misled you.
