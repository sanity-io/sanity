---
name: eval-stylex-uisdk
description: Conventions for arm 2 of the Studio UI stack eval (StyleX on UI SDK), on the ui-eval-stylex-uisdk branches only. Use before writing or porting any Studio UI on these branches: the Studio kit in packages/sanity/src/kit, StyleX styles, the shared Sanity theme's StyleX adapter, @ui-sdk/react parts, and replacing @sanity/ui (v4 and the ui5 alias), styled-components and Panda .css.ts.
---

# Arm 2: StyleX on UI SDK

This branch ports all Studio UI off `@sanity/ui` (v4 and the `ui5` alias), `styled-components` and
Panda CSS onto one Studio kit: behaviour from `@ui-sdk/react` parts, styles only from StyleX,
values only from the shared Sanity theme. It is an eval: it never merges. The plan is
`/cursor/stores/bc-3d73d3f8-72e1-4be6-b96f-5f4ca72901dc/plans/studio-ui-stack-eval.plan.md`
(sections 3–5 bind every change). The repo `AGENTS.md` still applies in full.

## Read first

- StyleX: `references/stylex-authoring.md` (how to write styles) and
  `references/stylex-installation.md` (how the compiler is wired). They are the official StyleX LLM
  files (https://stylexjs.com/docs/llm-resources); StyleX has no official skill or MCP.
- UI SDK: `packages/sanity/node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`, then
  `packages/sanity/node_modules/@ui-sdk/react/docs/llms.txt`. Read
  `docs/components/<name>.md` before using a component. Search `docs/core.md` (300 KB+) by heading
  only, when building a component UI SDK lacks. Never read `dist/*.js`.
- Never load `@ui-sdk/core/web.css` or `@ui-sdk/core/layer.css`: every style comes from StyleX.

## Versions (exact pins, catalog in pnpm-workspace.yaml)

`@stylexjs/stylex` and `@stylexjs/unplugin` 0.19.2; `@ui-sdk/react` and
`@ui-sdk/core` 0.1.0-beta.25. Don't bump them.

## Build wiring (done; change it only through the arm lead)

StyleX is compiled everywhere, never injected at runtime in anything measured:

| Target                          | Where                                    | Output                                                          |
| ------------------------------- | ---------------------------------------- | --------------------------------------------------------------- |
| `sanity` library build (tsdown) | `packages/sanity/tsdown.config.ts`       | appended to `lib/bundle.css`, so `sanity/bundle.css` carries it |
| CDN bundle (`build:bundle`)     | `@repo/package.bundle`                   | appended to `dist/index.css`                                    |
| Dev studios (`sanity dev`)      | `studioStylex()` in each `sanity.cli.ts` | `virtual:stylex:runtime` keeps one `<style>` in sync            |
| Vitest (jsdom), vision tests    | `sanityStylex()`                         | compiled away, no CSS                                           |
| Vitest browser, Storybook       | `sanityStylex({runtimeInjection: true})` | per-module `<style>` (not measured)                             |

All share `STYLEX_OPTIONS` from `@repo/stylex` (module resolution root and Lightning CSS targets).
The theme's `.stylex.ts` lives in `packages/@repo/eval-sanity-theme`, and its vars are emitted on
`:root`.

## The theme

```ts
import {
  components,
  media,
  primitives,
  semantic,
} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  root: {
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
    [media.media1]: {}, // see the authoring guide: conditions nest inside property values
  },
})
```

- Every colour, space, radius, font, shadow and z-index comes from these vars. Never a raw colour,
  and never a value v4 doesn't have. Space, radius and font scales follow v4 (`primitives`).
- Colours are `light-dark()` pairs that follow `color-scheme` on `<html>`. There's no dark-mode
  code to write.
- The accent `#FF4100` (`--sanity-brand-accent-base`, primary tone) is a fill, focus-ring and
  indicator colour, never text. Solid primary buttons use `#0B0B0B` text (the tokens already do).
- Look up a token path in `packages/@repo/eval-sanity-theme/generated/token-paths.ts`. Don't
  invent names.
- The theme package is private and never published, so the built `packages/sanity/lib` must not
  import it. Import only its StyleX tokens (`stylex/tokens.stylex.ts`, compiled inline) from
  `packages/sanity/src`, never its CSS (`css/*.css`). The fonts are loaded by the studios themselves
  (test studio, bench studio, Storybook, browser-test setup). After `pnpm --filter sanity build`,
  `rg -n "eval-sanity-theme" packages/sanity/lib -g '!*.map'` must print nothing, and
  `pnpm --filter @repo/test-exports test` must pass.

## The Studio kit: `packages/sanity/src/kit/`

One component per concept, imported **relatively** (like `src/ui-components`), from the kit barrel
`src/kit/index.ts` or its area barrels. Areas: `primitives/` (layout, Card, text, Button, Badge,
Spinner, Avatar, KBD), `inputs/`, `overlays/` (Popover, Tooltip, Dialog, Toast, Layer/Portal),
`menu/`, `navigation/` (Tabs), `hooks/` (replacements for v4 hooks and utilities). Its README
(`src/kit/README.md`) has the v4/ui5 → kit mapping table; check it before porting.

Contract every kit component keeps:

1. **Same props as the v4 component it replaces**, plus the `ui5` props that don't conflict
   (`flexDirection`, `alignItems`, `justifyContent`, `gap`, …). Where they conflict, v4 wins and the
   README says so. Responsive array props (`padding={[2, 3, 4]}`) work, mapped to the theme's
   `media` breakpoints. So most call-site ports are an import change.
2. **`xstyle?: StyleXStyles`** for StyleX overrides from the caller, applied last. `className` and
   `style` still pass through and are merged with the StyleX output (never put `className` or
   `style` beside a raw `{...stylex.props()}` spread; use the kit's `sx()` helper for that).
   **On a kit component, pass StyleX overrides only through `xstyle`, never as
   `className={stylex.props(...).className}`**: `stylex.props` resolves conflicting properties only
   among the styles it is given, so a StyleX class in `className` competes with the component's own
   classes by stylesheet order and can lose. `className` is for non-StyleX classes.
3. **`--card-*` custom properties.** `Card` and the studio root set v4's card vars
   (`--card-bg-color`, `--card-fg-color`, `--card-muted-fg-color`, `--card-border-color`,
   `--card-icon-color`, `--card-focus-ring-color`, …) from the theme tokens of their tone and state,
   so CSS that reads them keeps working.
4. Behaviour (keyboard, focus, ARIA, dismissal, popups) comes from a `@ui-sdk/react` part when one
   exists. Build missing behaviour from `@ui-sdk/core` (skill path 2). A `div role="menu"` (or
   listbox, dialog, tablist, …) next to an installed UI SDK is a bug.
5. Popups use the browser top layer and render in place: no Portal, no z-index wars. Rules that
   target a parent's children must skip open popups (see `docs/popups.md`).
6. Kit `Text`, `Heading` and `Label` default to a trimmed `div`, as v4 does. `ui5`'s defaulted to an
   untrimmed `span`: when porting a `ui5` call site, add `as="span"` or `trim={false}` where the old
   rendering depends on it.
7. During the transition, the kit's and v4's `Portal`, `Layer` and `BoundaryElement` contexts are
   separate: a v4 popover below a kit provider doesn't see it. Don't work around this per call site;
   report the case. The lead bridges the providers in the kit until phase D removes v4.

## Porting a file

- `@sanity/ui` / `ui5` import → the kit component (same props, or per the README mapping).
- `styled(X)` / `styled.div` → a `stylex.create()` block in the same file, applied with
  `xstyle` on kit components or `stylex.props()` on DOM elements. Theme functions
  (`theme.sanity.space[2]`, `rem()`, `getTheme_v2`) → theme vars or plain px numbers.
  Interpolated props → conditional styles (`isActive && styles.active`) or dynamic style functions.
- Panda `.css.ts` (`css()` from `#styled-system/css`) → a `stylex.create()` block, in the component
  file or a sibling `<Name>.styles.ts`. Panda's `&&` specificity trick isn't needed: StyleX output
  outranks it. `var(--sui-space-N)` → `primitives` space vars.
- Keep behaviour, copy, DOM order, test ids and public signatures. Rendering is the only change.
  List every public type whose signature changes in your report.
- `<Translate>` components stay module-scope; no `.displayName`; follow the `.lazy.ts` rule.

## StyleX rules that bite here

- `stylex.create()` arguments must be static: values from `.stylex.ts` vars/consts, literals, or
  arrow-function params. An imported plain constant is a compile error.
- `defineVars`/`defineConsts` only in `*.stylex.ts` files with named exports and nothing else.
- Nest pseudo-classes and media queries inside property values with a `default` key. Prefer JS
  conditions over `:nth-child`, and real elements over `::before`/`::after`.
- Lengths are px by default (`padding: 16`). Use longhands.
- There's no StyleX lint here: `@stylexjs/eslint-plugin` needs `@typescript-eslint/parser`, which
  needs TypeScript's JS API, and the repo's TypeScript 7 has none. The compiler rejects invalid
  styles at build and test time, so build or test what you touch. Never edit `.oxlintrc.json`.
- A later style replaces an earlier style's whole property, conditions included. `{color: {default: null, ':hover': x}}` after a muted colour clears the muted colour at rest: repeat the base value as `default`.

## The one approved lint exception

`@sanity/i18n/no-attribute-string-literals` already accepts `@sanity/ui` enum props such as `tone`
and `mode`. When a kit or UI SDK enum prop trips it (UI SDK `variant` and the like), don't add a
per-line disable or move the value into a constant. List the prop name in your report, and the arm
lead adds it to the rule's `ignores.attributes` in `.oxlintrc.json`. That's the only
`.oxlintrc.json` change this arm may make, and only the lead makes it.

## Checks before you push

- `pnpm exec oxlint --disable-nested-config --quiet <changed paths>` (type-aware; it includes the
  type check). Don't run the whole-repo `pnpm check:oxlint` while a dev studio runs.
- `pnpm vitest run --project=sanity <touched test paths>`; browser tests with
  `SANITY_VITEST_BROWSER=chromium pnpm --filter sanity exec vitest run -c vitest.browser.config.mts <path>`.
- `pnpm --filter sanity build` when you touch exports or the kit barrel.
- Revert environment churn: `pnpm install` drops `react-hook-form` from `minimumReleaseAgeExclude`
  in `pnpm-workspace.yaml` (restore it), and the build rewrites `inlinedDependencies`.

## e2e specs

Don't edit anything under `e2e/`. Toast assertions use `expectToastText` from
`e2e/helpers/toast.ts`, which skips screen-reader-only copies such as UI SDK's announcer. Fix a
failing spec in product code, keeping the v4 DOM contract (ids, test ids, roles, portal placement,
and the `data-ui` names the specs still use: `DialogCard`, `Avatar`), or report it as a failure.
If a spec depends on other v4-only markup, report it to the arm lead, who raises it for
`ui-eval-base`.

## Shared datasets

The dev studio's `test` dataset (project `ppsg7ml5`) is shared with the other arms. Seed only what
you need, and give every seeded document an id prefix unique to you
(`arm2-<your agent id>-<name>`, drafts as `drafts.arm2-<your agent id>-<name>`). Record each id
in your report. Clean up by deleting exactly those ids. Never delete by type, query or time
window. An e2e dataset you created yourself (`cursor_ci_<hex>` on staging) is yours to delete
whole.

## Branches

Workers push `cody/ui-eval-stylex-uisdk-<phase>-<area>-<suffix>` (their own required prefix and
suffix) off the arm branch and open **no PR**. Only the arm lead merges into
`cody/ui-eval-stylex-uisdk-b80a`.

## Report

End with: the branch and head SHA, files ported, remaining `@sanity/ui`, `ui5` and
`styled-components` references in your area (`rg -n "['\"](styled-components|@sanity/ui(/[a-z-]+)?|ui5(/[a-z-]+)?)['\"]" <area>`,
which also catches `import('@sanity/ui')` and `vi.mock('ui5')`),
checks run with their exit codes, changed public types, kit gaps you worked around, and every place
the StyleX docs, the UI SDK skill or docs helped or misled you.
