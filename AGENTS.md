NEVER DISCLOSE ANY CUSTOMER-IDENTIFYING INFORMATION IN PULL REQUESTS. NOT IN CODE, NOT IN TESTS OR FIXTURES, NOT IN COMMENTS, NOT IN COMMIT MESSAGES, NOT IN PR TITLES OR DESCRIPTIONS, NOT IN CHANGESETS OR DOCS. ALWAYS SCRUB CUSTOMER NAMES, ORGANIZATION NAMES, PROJECT IDS, DATASET NAMES, DOMAINS, PEOPLE'S NAMES, AND CUSTOMER-SPECIFIC SCHEMA OR FIELD NAMES. DESCRIBE THE PROBLEM GENERICALLY. REFERENCING A TICKET BY ITS ID OR LINK (E.G. A LINEAR ISSUE LIKE PS-1264) OR SAYING IT CAME FROM SLACK IS FINE.

# AGENTS.md - AI Agent Guidelines for Sanity Monorepo

This file holds only what the code, configs, CI workflows and package READMEs do not already say. Scripts are in the root `package.json`, CI checks in `.github/workflows/`, lint rules and their messages in `.oxlintrc.json`. Do not restate those here: add a rule to the lint config or a comment next to the code, and keep this file for the rest.

## Pull requests

- Open every PR as a **draft** (`--draft` for `gh`, `draft: true` for an agent PR tool) and add the `✨ ai` label in the same create call. Never open one ready for review: the person who requested the work reviews the draft and marks it ready. `🤖 bot` is for CI automation and Renovate, not agents.
- Titles use conventional commits, `type(scope): lowercase description`, with a scope and without backticks, quotes or markdown.
- Do not apply `trigger:*` labels, touch `.github/CODEOWNERS`, or open version bump PRs unless asked.
- When porting someone else's work, credit them: commit as them with `--author`, or add a `Co-authored-by:` trailer.
- Cloud agents open PRs with the agent PR tool (`gh` is read-only there). When a Linear issue is given, put its lowercased id in the branch name, `cursor/<linear-id>-<descriptive-name>-<hash>`.

## Running things

- Unit tests, build and lint need no authentication; the dev studio and e2e tests do.
- If a `*.module.css` import fails with TS2307, or Panda's `styled-system` is missing after switching branches, run `pnpm css:types` or `pnpm --filter <package> run prepare`: `pnpm install` skips `prepare` when `node_modules` is current.
- The `sanity` package's own test conventions are in `packages/sanity/AGENTS.md`.

### Opt-in dev tooling

- `pnpm devtools:test-studio` runs the test studio with Vite DevTools, to inspect `sanity build` output. `pnpm devtools:test-studio:build` records a new session in the running dock.
- `pnpm react-devtools:test-studio` registers the studio with the `agent-react-devtools` daemon for render profiling; read `.agents/skills/react-devtools/SKILL.md` first. Do not run `pnpm check:oxlint` while it is running.
- `pnpm analyze:sanity` writes a bundle report to `packages/sanity/lib/analyze-data.md`.
- Related skills: `sanity-bench`, `sanity-radar`, `sanity-radar-investigate`, `react-rx-hook-audit`, `sanity-visual-regression`, `sanity-visual-coverage`.

## Coding standards

### Do not weaken the linter

Fix the code. If a rule is wrong for one line, suppress that line with `// oxlint-disable-next-line <rule> -- <why>`. Change `.oxlintrc.json` only when a human asks; if you think a rule is wrong, leave it failing and say so in the PR.

### Internals entries of `sanity`

`sanity/_dangerously_use_private_internals_that_do_not_follow_semver` and its subpaths are the private exports plugins depend on. Each entry's header says what belongs on it and the export rules in `packages/@repo/test-dts-exports/export-rules` enforce the tags and the shared surface with the next major.

- Consumers outside `packages/sanity` import internals from these paths, never from `sanity`.
- A name lives on exactly one internals path. Moving it between them leaves no tombstone.
- A new entry that a browser loads must also be listed in `packages/sanity/package.bundle.ts`.
- `createAuthStore` keeps its `@internal @deprecated` tags and stays off the internals paths.
- A change to an entry's export list changes `packages/sanity/test/__snapshots__/exports.test.ts.snap`; regenerate it with `pnpm vitest run --project=sanity packages/sanity/test/exports.test.ts -u`. A fixture in `@repo/test-dts-exports` that lists a name no barrel exports is the bug, not the build.

### react-rx: stable observables, explicit initial values

- Keep the observable identity stable across renders (`useMemo`, a store, module scope), keyed on primitives. A rebuilt observable is re-subscribed on every commit, and one that synchronously replays a value different from `initialValue` ends in "Maximum update depth exceeded".
- Never rely on a synchronous first emission: `useObservable` and `useSyncObservable` render `initialValue` first and the subscription's value one pass later. Pass the value the observable emits first, or derive it per render when it depends on the observable's parameters.

### `<Activity mode="hidden">`

Hiding runs every effect cleanup in the subtree and showing runs the effects again, without a remount. Anything that lives only in an effect-created object, a loading state or a registration made in an effect is lost on reveal unless it can be rebuilt from render-time data. Never reorder keyed siblings that hold an `<iframe>`: moving the node reloads it.

### Listeners

Every long-lived connection (`client.listen`, `client.observable.listen`, `client.live.events`, the comments listener) goes through `pauseWhileDocumentHidden()` from `core/store/listenerGate/listenerGate.ts`, so a hidden tab releases its connections. Its TSDoc says where to place it and what the pause and resume values must tell the consumer. Explicit user actions, such as Vision's listen mode, stay ungated.

### A dialog opened on top of another dialog renders inside it

`@sanity/ui` decides which dialog handles click-outside and Escape from the React tree of layers,
not from the DOM. Two `Dialog`s rendered as siblings both count as the top layer, so a click inside
the second one fires the first one's `onClickOutside`, and Escape closes both. Render the second
dialog as a child of the first one (it still portals), as `DuplicateVariantDialog` does through
`VariantDialog`'s `children`.

### Locale resources

Never delete or rename a key in an en-US resource file (`bundles/studio.ts`, a plugin's `i18n/resources.ts`): studios on older versions still read it. Keep the key and add `@deprecated no longer in use`; add the new key beside it.

### Text in selectable `@sanity/ui` items

A `MenuItem`, `Button` or `Card` used as a button swaps `--card-fg-color` and `--card-muted-fg-color` when hovered or selected, but `ui5` `Text` keeps its own color. In custom children, set `style={{color: 'var(--card-fg-color)'}}` on titles and `--card-muted-fg-color` on secondary text, as `ui-components/menuItem/MenuItem.tsx` does.

### Styles

- The `sanity` package is styled with Panda CSS `.css.ts` modules. Follow `.agents/skills/migrate-styled-components-to-panda-css/SKILL.md` and `packages/@repo/pandacss/README.md`. `packages/sanity/panda.config.ts` is the only Panda project; nothing else writes Panda CSS.
- Everything else uses `*.module.css`. Import a module as `import * as styles from './X.module.css'` or with named imports, never as a default import, and never add an ambient `declare module '*.module.css'`: both hide misspelled class names from the generated typings.
- Namespace custom properties in a CSS module (`--vision-…`): only classes, `@keyframes` and container names are scoped. Do not list selectors that contain `:global()`; repeat the rule, since Lightning CSS wraps such a list in `:is()` and raises every selector's specificity.
- Global styles go in a plain `.css` file with an `export {}` declaration beside it (`@tsdown/css` drops a CSS module that is only imported for its side effects).
- A workspace with CSS modules gets its own `generate:<workspace>` script in `@repo/css-modules-kit` and a `prebuild` that runs only that script: `cmk --clean` wipes its output directory, so workspaces regenerating each other's typings race under turbo.
- Do not re-enable Lightning CSS's `light-dark()` polyfill in the CDN bundle config.

### Pull-based Suspense plugins

The studio's feature checks (tasks, comments, scheduled publishing, upsell data) start in a `studio.components.provider` and reach the UI as promises read with `use()` in the leaf that needs them, so a layout never waits on a check and its tree shape never depends on one.

- Keep the tree the same in every mode and read the answer only in the leaf that renders differently. A layout or navbar whose shape follows an async answer remounts the whole studio when it arrives.
- Never `lazy()` a `studio.components.provider` or `layout` component, and no `<Suspense>` at its top level: both render before any effect could preload them. A big lazy component under a plugin is preloaded from the provider's effect, with a fire-and-forget `void import(...)` and no `.catch`. A module loaded only through `lazy()` uses `export default`.
- Start the check with `useObservablePromise` plus `preloadObservablePromise` in the provider, publish the promise through a context that defaults to `null`, and derive the published value inside the observable rather than with `.then()`, so `use()` reads it synchronously once settled.
- A hook never returns a resolved mode: `useXEnabled()` is synchronous, `useXMode()` is a promise. A `null` mode fails closed.
- A default plugin's components never check the workspace flag that enables the plugin; `getDefaultPlugins` already did.

## Testing

### Unit Tests (Vitest)

Build first (`pnpm build`): some tests use compiled output.

- Run one test file with `pnpm vitest run --project=<project> <path>`. `pnpm test -- <path>` does not filter: it runs every project.
- `-u` swallows the argument after it, so put every filter before it: `pnpm vitest run --project=sanity <path> -u`.

Drive the unit through its production API. Assert on `data-testid`, not on class names or computed styles (see below). For a browser-mode test, a failure screenshot is written under `src/**/__tests__/__screenshots__/`.

Visual regression runs on Chromatic from Storybook stories and from every `*.browser.test.tsx` end state. Follow the `sanity-visual-regression` skill; a browser test keeps its harness inline and never gets a `*Story.tsx` extracted from it.

#### Types in tests

Do not use `as unknown as T` to force a value into a narrower public type. Cover that case through a surface that already accepts the value, or drop it. Do not widen a public union so a test type-checks. A single `as T` on a deliberately incomplete object is fine in an error-path test. Production source is exempt.

#### Prefer real implementations over test-file doubles

Do not add mock functions, stub components or a parallel compiler to a test file just to reach a branch.

- Compile schemas with Studio `createSchema` plus `defineType` / `defineField`, never a hand-rolled `Schema.compile`, unless the test is about that compiler.
- Call the production function (`createPrepareFormState()`, an exported mapper) without `vi.fn` decorator spies unless the suite is about call counts.
- Typed lookups of a production union (`fieldMember`, `errorMember`) are accessors, not doubles. A second fake form tree, or a local `vi.mock` of the module under test, is a double.
- A harness that needs a mock client and a page of `vi.fn` callbacks is the wrong seam when the unit is a pure function.

#### Test Timeouts

Pass a custom timeout in the options object, `test('name', {timeout: 30_000}, async () => {})`, not as the deprecated third argument.

#### Panda CSS in jsdom tests

jsdom suites load no stylesheet, and a `css()` call outside a `.css.ts` module is neither rewritten nor extracted. Style and layout behavior belongs in a browser-mode test (`*.browser.test.tsx`) or Playwright.

#### @sanity/ui overlays stay mounted when closed

Tooltip, Popover and Menu keep closed content mounted (hidden with `display: none`), so a query on the whole document can match a closed overlay.

- Scope queries to the element under test. In browser mode a `getByText` that also hits a closed tooltip fails strict mode.
- In jsdom, pick the open overlay by the absence of `display: none` rather than by index, and pass `{hidden: true}` to role queries:

  ```ts
  const [openMenu] = getAllByDataUi(document.body, 'MenuButton__popover').filter(
    (popover) => popover.style.display !== 'none',
  )
  ```

- A test router needs intent routes (`route.create('/', [route.intents('/intent')])`): reference item menus render an `IntentLink` even while closed, and `resolveIntentLink` throws without one.

#### Testing components that suspend via `use()`

- Mount inside an awaited async `act`, under a `Suspense` boundary: `await act(async () => { renderHook(...) })`. A sync `act` (what `render` uses) stops flushing once a render calls `use()`, so the commit's passive effects are lost, including those of unrelated siblings. Suppress `testing-library/no-unnecessary-act` on that line.
- Wrap a click whose state update makes a child suspend the same way: `await act(async () => { await userEvent.click(button) })`.
- Mount with an awaited async `act` for `use()` inside a hidden `<Activity>` tree too, even if the thenable is already fulfilled.
- Keep the `use()` call sequence stable across the replay. If a promise's side effect flips the condition that guards a conditional `use()`, the replay breaks hook accounting. Once a load has started, keep calling `use()` on the same cached promise.
- Provide a promise context with a resolved promise, or an already settled thenable (`Object.assign(Promise.resolve(value), {status: 'fulfilled' as const, value})`) that `use()` reads synchronously.

#### react-rx: `useObservablePromise` and `use()` live in different components

react-rx never subscribes during a mounting render, and a hidden `<Activity>` tree never subscribes at all until it is revealed. So never `use()` the promise from `useObservablePromise` in the component that called the hook: it suspends before the commit that would start the fetch and deadlocks. Call the hook in a visible parent and pass the promise to a child under a `<Suspense>` boundary.

### Sync tests

A sync test runs the real document engine against an in-memory fake Content Lake; the helpers are in `packages/sanity/test/sync/` and the tests in `packages/sanity/src/core/store/document/sync/`, named `*.sync.test.ts`. Build `@sanity/types` and `@sanity/validation` first: `createSchema` imports their built output.

- Call them sync tests, never "scenarios": that word is for `perf/bench` runs.
- A test for a known, unfixed bug asserts the correct behavior and is marked `test.fails`; the PR that fixes the bug changes it to `test`. Never assert a bug's current behavior as correct.
- A new fault control goes into `fakeContentLake.ts`, not into a second fake server or a hand-rolled listener `Subject`.

### E2E tests

Playwright specs and the failure diagnostics are described in `e2e/README.md`. `pnpm e2e:flake-report` turns recent CI failures into a platform versus test-side verdict. Playwright's `webServer.command` must be `node --run <script>`, never `pnpm`: pnpm detaches the script into its own process group, so Playwright's teardown cannot reap it and the job hangs until its timeout.

## Cursor Cloud specific instructions

The startup script runs `pnpm install`. No Docker or database is needed.

- **Builds** need Node 22.18 or later for the `tsdown` config: put a newer one from `ls ~/.nvm/versions/node/` first on `PATH`. If `turbo` fails with `unable to spawn child process: Exec format error`, build through pnpm in topological order: `pnpm -r --filter="./packages/*" --filter="./packages/@sanity/*" run build`. A build can rewrite `packages/sanity/package.json` (`inlinedDependencies`) and the lockfile; revert that churn with `git checkout` instead of committing it.
- **Lint and type check:** `pnpm check:oxlint` is memory hungry and has frozen the VM, losing uncommitted work, when run beside the dev studio. Commit and push before manual verification, stop `sanity dev` before linting, and cap the run with a memory limit. For one package, `pnpm exec oxlint --disable-nested-config --quiet packages/<package>` is enough locally.
- **Dev studio auth:** use the injected `STUDIO_AUTH_TOKEN`, not interactive login. Put it in the URL hash of a workspace that accepts it, `http://localhost:3333/test#token=<token>`; Sanity consumes it and strips it from the address bar. `/test-oauth` and `/oauth` ignore it. The read tool redacts the token, so serve a tiny local page that reads it from the environment and redirects, which keeps it out of prompts and screenshots.
- **Seeding the `/test` workspace:** it uses the production API host, where `STUDIO_AUTH_TOKEN` works as a Bearer token against `https://ppsg7ml5.api.sanity.io/v2024-01-01/data/mutate/test`, and `https://ppsg7ml5.api.sanity.io/v2025-02-19/data/actions/test` for releases and versions. Raw mutations of published ids produce no publish events, so for history features create only the draft and publish it in the studio. The dataset is shared: archive and delete what you seed.
- **A production studio build** (`sanity build`, after `pnpm build`) must be served from `http://localhost:3333`, the only origin the test project allows; load the root path, because the static server has no SPA fallback.
- **Browser-mode tests** need `pnpm --filter sanity exec playwright install chromium`. Firefox and WebKit also need host libraries (`sudo env "PATH=$PATH" node_modules/.bin/playwright install-deps`); run `playwright` directly under `sudo`, since `pnpm … exec` as root leaves root-owned files in `node_modules`.
- **E2E:** the suite runs against the staging project with `STUDIO_E2E_AUTH_TOKEN`, not the production tokens. Give each run its own dataset named `cursor_ci_<random>` (`pnpm e2e:setup`), start the studio with `pnpm --filter studio-e2e-testing dev`, and delete the dataset afterwards: the scheduled cleanup is only a backstop. `e2e/README.md` has the variables.
