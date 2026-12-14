---
name: ui-eval-ui5-port
description: Eval-only port guide for arm 4 of the Studio UI stack eval (branch cody/ui-eval-ui5-5f15). Use when porting any Studio file off @sanity/ui v4 and styled-components onto @sanity/ui 5 (imported as `ui5` until phase D) plus Panda CSS. Holds the v4 → v5 mapping table, the local replacements for v5 gaps, the rules and the done check for a slice.
---

# Arm 4 port guide: `@sanity/ui` 5, fully migrated (EVAL ONLY)

This branch is one arm of an eval. It is never merged. The goal is **zero traces** of
`styled-components` and `@sanity/ui` v4 in `packages/`, `dev/`, `e2e/`, `perf/`, `examples/`, with
the Studio looking and behaving the same, themed by the shared Sanity theme.

## Read first

1. `/agent/repos/sanity/AGENTS.md` in full. It is binding (lazy entrypoints, login graph, React,
   locale and test rules, never edit `.oxlintrc.json`, VM memory safety).
2. `packages/sanity/node_modules/ui5/skills/sanity-ui-5/SKILL.md` and the reference files your
   slice needs (`migrating-from-v3.md`, `silent-failures.md`, `forms-and-accessibility.md`). Where it
   says `node_modules/@sanity/ui/`, read `packages/sanity/node_modules/ui5/`. Before using a v5
   component, read `ui5/docs/components/<id>/<id>.dsds.yaml`. The installed package wins over docs:
   the real export list is `ui5/dist/index.d.ts`.
3. `.agents/skills/migrate-styled-components-to-panda-css/SKILL.md` for every `styled()` you
   remove. One change from that skill: **never read theme values in JS** (`useTheme_v2`,
   `getTheme_v2`, `rgba(theme…)`). Use CSS custom properties instead (see "Colours" below).

## Hard rules

- Import v5 as `ui5` (`import {Box, Flex, Text} from 'ui5'`). Phase D renames the alias to
  `@sanity/ui`; do not do it in a slice.
- A file you touch ends with **no** import of `@sanity/ui`, `@sanity/ui/*` or `styled-components`.
- No new `styled-components`, no runtime CSS-in-JS, no `style` objects for static styling. Studio's
  own styles go in a colocated `.css.ts` (Panda, `#styled-system/css`). Dynamic values go through a
  custom property set in `style`.
- Behaviour stays the same: no new features, copy changes or redesigns; Studio logic (form state,
  presence, actions, routing) is untouched. Only rendering changes.
- Public API: exports keep their names. If a public prop or type was a v4 type, replace it with the
  local type below and note it in your report as a **changed public type**.
- Keep `.lazy.ts` entrypoints and the login-page static graph rules from AGENTS.md.
- Icons: keep the existing `@sanity/icons` imports as they are.
- Don't edit `.oxlintrc.json`, `ui-eval-base` files outside your slice, versions or CODEOWNERS.
  **One approved exception:** if a `@sanity/ui` 5 prop that v4 didn't have (for example `level`,
  `density`, `flexDirection`, `justifyContent`) trips `@sanity/i18n/no-attribute-string-literals`,
  add that prop name to the rule's `ignores.attributes` list in `.oxlintrc.json` and nothing else.
  No per-line disables, no constants to dodge the rule. List every name you add in your report.
- `core/studio/transitional/V4ThemeBridge.tsx` keeps the v4 theme, layer and toast contexts alive
  for components that aren't ported yet. Never import it in new code; phase D deletes it.

## Mapping table: v4 → v5 / local

"Local" means `packages/sanity/src/ui-components/…` (import relatively from inside
`packages/sanity`). Outside `packages/sanity`, use `ui5` directly or write a small local helper in
that package; never import `sanity` source paths from another package.

### Layout and text

| v4                                                                                                                | Port to                                                                               | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Box`, `Flex`, `Grid`, `Container`, `Text`, `Heading`, `Code` from `@sanity/ui`                                   | same names from `ui5`                                                                 | Prop renames per `migrating-from-v3.md`: `direction/align/justify/wrap` → `flexDirection/alignItems/justifyContent/flexWrap`; `flex={1}` → `flexGrow={1}` (+ `flexShrink`/`flexBasis` if needed); `gapX/gapY` → `columnGap/rowGap`; `columns={n}` → `gridTemplateColumns="repeat(n, minmax(0, 1fr))"`; `height="fill"` → `height="100%"`; `sizing="border"` → drop (v5 is border-box); `textOverflow="ellipsis"` → `truncate={1}`; Heading needs `as`. Old prop names are silent no-ops: check every one.                                |
| `Stack space={n}`                                                                                                 | `VStack gap={n}`                                                                      | VStack takes only `as` and `gap`. With padding, margin, flex or overflow props use `Flex flexDirection="column" gap={n}`.                                                                                                                                                                                                                                                                                                                                                                                                                |
| `Inline space={n}`                                                                                                | `HStack gap={n}`, or `Flex gap={n} flexWrap="wrap" alignItems="center"`               | `Inline` wraps; HStack does not. Pick `Flex … flexWrap="wrap"` to keep wrapping.                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `Label` (small caps text)                                                                                         | `Eyebrow` from `ui5` (`as="div"` for a block)                                         | A form-field label is `Text as="label" htmlFor`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `Card` (non-interactive surface)                                                                                  | `Box` from `ui5` with `tone`, `padding`, `radius`, `border*`, `shadow`, `overflow`, … | v4 Card defaulted to `tone="default"` and painted the surface, so a bare `<Card>` becomes `<Box tone="default">` (or `Flex`/`Grid` when it was laid out). Tones v5 lacks: spread `{...toneProps('primary')}` / `toneProps('transparent')` from `ui-components/tones/tones` (adds the studio `sanity-tone-*` class). `muted` → `className={toneClassName(tone, {muted: true})}`. `tone="inherit"` → no tone. `scheme` → drop and report. v5 `Card` is a bordered density surface: use it only where the design really is a bordered card. |
| `Card` interactive (`as="button"`/`as="a"`/`as={Link}`, `selected`, `pressed`, `onClick`, `__unstable_focusRing`) | `SelectableCard` from `ui-components/selectableCard/SelectableCard` (phase A)         | Same tone/selected/pressed states, keyboard focus ring, built on v5 `PressArea`.                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `CardTone`, `BadgeTone`, `ButtonTone`, `SelectableTone`, `ThemeColorToneKey` types                                | `ui-components/tones/tones`                                                           | Local unions with the v4 values.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

### Controls

| v4                                                  | Port to                                                             | Notes                                                                                                                                                                                                                    |
| --------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button` (raw `@sanity/ui`)                         | studio `ui-components/button/Button` wrapper (already preferred)    | Wrapper is ported to v5 in phase A; keep its API. Icon-only buttons: `IconButton` from `ui5` or the wrapper.                                                                                                             |
| `TextInput`                                         | studio `ui-components/textInput/TextInput` (phase A)                | v5 TextInput is a plain input; the wrapper adds `icon`, `iconRight`, `prefix`, `suffix`, `clearButton`/`onClear`, `customValidity` (→ `hasError` + `setCustomValidity`). Plain inputs can use v5 `TextInput` directly.   |
| `TextArea`, `Select`, `Checkbox`, `Switch`, `Radio` | same names from `ui5`                                               | `customValidity` → `hasError` (render the message yourself); `fontSize/padding/radius/space/weight/border` → drop, use `density`; Switch `indeterminate` → Checkbox. Check/Radio/Switch have no `label` prop.            |
| `Badge`                                             | `Badge` from `ui5`                                                  | `tone="default"` → omit (neutral). `tone="primary"` → `{...toneProps('primary')}`. `mode`, `radius`, `padding`, `fontSize` → drop; `density="compact"` for small badges. Children text → `text` prop when it's a string. |
| `Avatar`, `AvatarStack`, `AvatarCounter`            | same names from `ui5`                                               | v5 `Avatar` needs `name`, colours are names, size 0–2. Presence status rings/arrows stay in the studio's `UserAvatar` (ported in phase A).                                                                               |
| `Hotkeys keys={…}`                                  | `Hotkeys` from `ui5`                                                | experimental in v5.                                                                                                                                                                                                      |
| `Spinner`                                           | `Spinner` from `ui5`                                                | `muted`/`tone` dropped.                                                                                                                                                                                                  |
| `Tab`, `TabList`, `TabPanel`                        | studio `ui-components/tab/Tab`, `…/tabList`, `…/tabPanel` (phase A) | v5 `Tabs` is value-based; the wrappers keep v4's `selected`/`aria-controls` call sites working.                                                                                                                          |
| `Autocomplete` (`@sanity/ui/autocomplete`)          | studio `ui-components/autocomplete/Autocomplete` (phase A)          | v5 has none.                                                                                                                                                                                                             |

### Overlays

| v4                                                                               | Port to                                                               | Notes                                                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Popover` (controlled, `open`, `referenceElement`)                               | studio `ui-components/popover/Popover`                                | Phase A rebuilds it on the native Popover API (`popover="manual"`) with v5's anchor-placement classes; keeps `open`, `content`, `referenceElement`, `placement`, `portal`, `matchReferenceWidth`, `constrainSize`, `fallbackPlacements`. |
| `Tooltip`, `TooltipDelayGroupProvider`                                           | studio `ui-components/tooltip/Tooltip`, `…/tooltipDelayGroupProvider` | On v5 `Tooltip` / `TooltipGroup`.                                                                                                                                                                                                        |
| `Dialog`, `DialogProvider`                                                       | studio `ui-components/dialog/Dialog`                                  | On v5 `Dialog` (`open` + `onClose`, `Dialog.Content`, `Dialog.Footer`). `DialogProvider` is dropped (the native top layer replaces it).                                                                                                  |
| `Menu`, `MenuButton`, `MenuItem`, `MenuGroup`, `MenuDivider` (`@sanity/ui/menu`) | studio `ui-components/menu*` wrappers                                 | On v5 `Menu.*` (`Trigger`, `Content`, `Button`, `Submenu`, `Divider`). `MenuDivider` → `MenuDivider` from `ui-components/menu/MenuDivider`.                                                                                              |
| `Layer`, `LayerProvider`, `useLayer`                                             | `ui-components/layer/{Layer,LayerProvider,useLayer}`                  | Done. Same `zOffset`, `isTopLayer`, `zIndex`.                                                                                                                                                                                            |
| `Portal`, `PortalProvider`, `usePortal`                                          | `ui-components/portal/{Portal,PortalProvider,usePortal}`              | Done. Same `element`, `__unstable_elements`, `__unstable_name`.                                                                                                                                                                          |
| `BoundaryElementProvider`, `useBoundaryElement`                                  | `ui-components/boundaryElement/…`                                     | Done.                                                                                                                                                                                                                                    |
| `useToast`, `ToastProvider` (`@sanity/ui/toast`)                                 | `ui-components/toast/useToast` (phase A)                              | v4-shaped `push({status, title, description, closable, duration, id})` on v5's Toaster.                                                                                                                                                  |

**Overlay rules (from the phase A review):**

- Port a menu family atomically: trigger, `Menu`, groups and every row in the same change. A v4
  `MenuItem` inside the studio `Menu` wrapper crashes (`useMenu(): missing context value`).
- Inside a modal `Dialog`, everything outside the `<dialog>` element is inert: nested popovers,
  menus and pickers must render inside it (the dialog wrapper provides the portal target).
- For every overlay you touch, check: one Escape closes only the top overlay, focus returns to the
  trigger, ARIA (`aria-expanded`, `aria-controls`) sits on the actual focusable control. Exercise
  Escape with focus on the trigger, inside the overlay and inside a nested overlay, and check the
  portal target of every slot (header, body, footer).
- `toneProps()` can return a `className`: merge it with your own classes (`clsx`), never spread it
  after `className=` (the spread replaces it). Check selected and read-only states in both schemes.
- Keep semantic test assertions (`menuitemradio`, `toBePartiallyChecked()`, …). When a component moves
  to the top layer, replace obsolete DOM-shape checks with interaction and visibility checks; don't
  weaken an assertion to make it pass.

### Hooks, utilities, theme

| v4                                                                                                                                   | Port to                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useClickOutsideEvent`                                                                                                               | `ui-components/hooks/useClickOutsideEvent` (done)                                                                                                                                |
| `useGlobalKeyDown`                                                                                                                   | `ui-components/hooks/useGlobalKeyDown` (done)                                                                                                                                    |
| `useElementSize`                                                                                                                     | `ui-components/hooks/useElementSize` (done; same `{border, content}` shape)                                                                                                      |
| `useMediaIndex`, `usePrefersDark`, `usePrefersReducedMotion`                                                                         | `ui-components/hooks/useMediaQuery` (done; v4 breakpoints)                                                                                                                       |
| `focusFirstDescendant`, `focusLastDescendant`, `isHTMLElement`                                                                       | `ui-components/hooks/focus` (done)                                                                                                                                               |
| `rem`, `_raf2`                                                                                                                       | `ui-components/hooks/units` (`rem`, `raf2`) (done)                                                                                                                               |
| `Skeleton`, `TextSkeleton`                                                                                                           | `ui-components/skeleton/…` (phase A)                                                                                                                                             |
| `ErrorBoundary`                                                                                                                      | studio `ui-components/errorBoundary/ErrorBoundary` (phase A ports its v4 base)                                                                                                   |
| `ElementQuery`                                                                                                                       | CSS container queries in a `.css.ts`                                                                                                                                             |
| `ThemeProvider`, `studioTheme`, `buildTheme`, `useTheme`, `useTheme_v2`, `getTheme_v2`, `useRootTheme`, `ThemeColorProvider`, `rgba` | **Delete.** v5 has no theming API. In tests, drop the `ThemeProvider` wrapper. In styles, read CSS custom properties (below). Studio theme types live in `core/theme` (phase A). |
| `@sanity/ui/theme` types (`RootTheme`, `ThemeColorSchemeKey`, …)                                                                     | `core/theme/types` local types (phase A)                                                                                                                                         |

## v5 DOM facts that break tests and layouts (from phase B)

- `Box tone="x"` renders a `sui-tone-x` **class**, not `data-tone`: assert on the class.
- v5 `Box` accepts `hidden` but doesn't honour it: use `display="none"`.
- A v4 `Card` with `onClick`/`role="button"` is interactive: use `SelectableCard`, not `Box`.
- The studio `Popover`/`Tooltip` wrappers unmount their content while closed: tests open them first.
- The v5 Toaster's live region repeats toast text: in unit tests use `getAllByText(...)[0]` or scope the query; in e2e (Playwright) toast assertions use `.filter({visible: true})`, never `.first()` (the shared base's convention).
- ui5 `Menu.Button` always renders `role="menuitem"` (no `menuitemradio`); selection is `aria-checked`. Don't override the role: the wrappers' arrow-key navigation depends on it.
- v5 `Box` has no `tone="inherit"`: omit `tone`.
- v5 `Box tone` paints ui5's surface; where the studio's own CSS relies on v4's painted surface (`--card-bg-color` on the element itself, muted surfaces), use `className={toneClassName(tone)}` instead.
- `Layer` sets `position: relative` inline; a sticky layer needs `Box position="sticky"` with the layer's z-index (see `StickyLayer` in `structure/components/pane`).
- `PressArea` can't render a `div`: non-interactive surfaces stay `Box`.
- ui5's `Toaster` renders visible toasts in `section[aria-label="Notifications"]` and copies each title and description into a visually hidden announcer (`role="status"` / `role="alert"`). Page-wide toast text queries therefore find two elements. Scope them: `within(screen.getByRole('region', {name: 'Notifications'}))`. Never take `findAllBy…()[0]`, because the first match may be the announcer copy.
- Link-like rows built on v4 `Card as={IntentLink}` move to `PreviewCard`, which takes link-component props; `SelectableCard` can't type the router props.

## Colours, spacing and type in `.css.ts`

- **Specificity against ui5.** ui5 layers only its reset; its component CSS is unlayered, so a
  plain Panda class on a ui5 component loses. Repeat the class (`'&&': {…}`, `'&&&': {…}`) until it
  wins, as `ui-components/button/Button.css.ts` does. ui5 class names carry a hash
  (`sui-Button-752276`): never select them; target `[data-ui="Button"]`, your own class or ui5's
  CSS variables (`--sui-badge-background`, …).

- Colours: `var(--card-fg-color)`, `var(--card-muted-fg-color)`, `var(--card-bg-color)`,
  `var(--card-border-color)` and the other v4 `--card-*` names still work everywhere: the panda
  `globalCss` from `ui-components/tones/cardVars.ts` maps them to the shared theme per tone. For
  anything else use the theme tokens `var(--sanity-color-…)` (names in
  `packages/@repo/eval-sanity-theme/generated/token-paths.ts`, dots → dashes). Never hard-code a
  colour.
- Spacing and radius: v5's `var(--sui-space-N)` and `var(--sui-radius-N)` (v4 values via the theme).
  Fonts: `var(--sui-sans)`, `var(--sui-mono)`.
- Selected/hover states of custom rows: `var(--sanity-color-selectable-<tone>-<state>-<bg|fg|…>)`.

## e2e specs (coordinator rule)

- Don't edit `e2e/` specs. Toast-text assertions use the base's `expectToastText` (`e2e/helpers/toast.ts`).
  Fix a failing spec in product code, or report it as a failure.
- If a spec fails only because it queries v4-only markup (`[data-ui="…"]`, `data-tone`, v4 class names),
  list it in your report. The base keeps six such selectors with no stack-neutral replacement (listed in
  the eval's shared notes); this arm emits the ones it can from product code (`data-ui="DialogCard"`,
  `data-as`, `data-selected`, `data-ui="Avatar"`). Revert any other spec edit.

## Shared datasets (test studio, e2e)

- Create test documents as **drafts** with ids you choose and record (`drafts.ui-eval-ui5.<slice>.<name>`), and
  write every id you create to a file in your working tree as you go.
- Cleanup deletes **only the exact ids you created and recorded**. Never delete by type, query, time window or
  prefix match, and never delete documents you didn't create: the datasets are shared with people and other
  processes.
- Keep tokens out of logs and command lines: read them from the environment inside scripts.

## Done check for a slice

Run only on your own VM, one at a time:

```bash
rg -n "(from |import\()'(styled-components|@sanity/ui(/[a-z-]+)?)'" <your dirs>   # must be empty (catches vi.mock dynamic imports too)
pnpm css:types                                   # once, so .module.css typings exist
pnpm exec oxlint --disable-nested-config --quiet packages/<package>   # lint + types (AGENTS.md); filter output to your dirs
pnpm vitest run --project=sanity <your dirs>     # after a build, see AGENTS.md
```

Commit on your own branch, push it, and report: files ported, anything you could not port and
why, every v5 gap you hit, changed public types, and where the ui5 skill/docs/doctor helped or
misled you.
