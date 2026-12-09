# bench

Hermetic studio performance benchmark suite — the replacement for the retired eFPS suite (`dev/efps`, removed from the repo; see git history). Measures editing responsiveness, load vitals, and resource usage of a built Studio against a local mock of the Sanity API, and compares a PR's build (**experiment**) against its merge-base build (**reference**) with real statistics.

## Why it exists

The old suite had three structural problems no hardening could fix:

1. **Cross-process timing** — keystroke timestamps in Node vs render timestamps in the browser, matched via marker strings (the "No matching event" flake class).
2. **Remote, live environment** — Vercel-deployed studios against real Sanity APIs; the reference was whatever `main` last deployed, not the PR's merge-base.
3. **Variance-hiding statistics** — best-of-3 merging, a display-only 20% threshold, no gate.

This suite inverts all three:

- **In-browser measurement** via the [Event Timing API](https://www.w3.org/TR/event-timing/) (`interactionId`, input delay / processing / presentation breakdown) and [Long Animation Frames](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongAnimationFrameTiming) with script attribution. One monotonic clock; the runner only orchestrates.
- **Hermetic environment** — both builds served locally over HTTP/2+TLS, backed by an in-process mock of Content Lake built on `@repo/debug-proxy`. Zero secrets on the PR path (the studio auth token is a dummy string).
- **Interleaved A/B sampling with a cluster bootstrap** (tachometer-style): alternate reference/experiment sessions on the same browser, resample _sessions_ (not pooled keystrokes), stop when the 95% CI on the difference of medians is tight enough to decide. Verdicts: 🔴 regression / 🟢 improvement / ✅ neutral / ⚪ **inconclusive** (CI too wide when the budget ran out — never a coin flip).

## Architecture

```
runner (tsx CLI, runs from HEAD)
├── static servers (h2+TLS)     one per side: perf/bench/dist + .reference/dist
├── mock Content Lake (h2+TLS)  one per side: mock-api/* on @repo/debug-proxy
│     actions/mutate/listen(SSE)/doc/query(groq-js)/acl/auth/… + request ledger
├── Chromium (SPKI-trusted cert; CDP CPU throttle; hermeticity route guard)
│     injected collector (instrumentation/): event timing, LoAF, paints, soft navigations, bench:* marks
└── stats (cluster bootstrap, gating) → report (markdown PR comment + BenchRunDocument JSON)
```

### Soft navigations

The collector observes `soft-navigation` and `interaction-contentful-paint` entries in every mode. Chromium 151+ emits a soft navigation for a trusted click that changes the URL and paints; the pinned Playwright Chromium has it on with no flags.

- `softNavigations`: one entry per soft navigation. `startTime` is the click, `duration` runs to soft FCP.
- `interactionContentfulPaints`: the largest paint each interaction caused since the last `take()`, with the painted element's tag, nearest `data-testid` and kind (`title`, `image`, `field` or `other`). Typing emits these too, and a larger paint can land after a later `take()`, so take the largest per `interactionId` across drains. Soft LCP is the largest one matching the soft navigation's `interactionId`; on a document open it is usually the title heading, so split by kind, never by size.
- Every event and layout-shift sample carries a `navigationId`, so INP and CLS split per navigation. The click that starts a soft navigation still belongs to the previous one.

Only a trusted click counts, and two clicks less than a paint apart produce no entry. The `navigate` step drives one; `visitDocument` (pushState from script) never does. `navigationsWithoutSoftNavigation` (`runner/session/steps.ts`) names the `navigate` labels Chrome recorded no soft navigation for.

### Soft-navigation mode

`--mode softnav` runs scenarios that declare a `softNav` plan (`softNav`, in `scenarios/softNav.ts`). A session boots once on the structure tool's root list, then runs the plan's `navigate` steps, six passes of: the root list to the post list (`pane-open`), the list to a post (`document-open`), that post to the next one in the list (`document-switch`), and the structure tool to the empty tool (`tool-switch`). Each pass opens two posts it has not opened before. After a document open the runner waits for the form to turn editable, and after every step it drains the collector, which also spaces the clicks more than a paint apart. The way back to the structure tool goes through the router: a trusted click on the structure tool's navbar link records no soft navigation in Chromium 156, so it cannot be a measured step.

`stats/softNav.ts` measures every soft navigation in its `navigationId` bucket, the way web-vitals does with `reportSoftNavs`:

- **soft LCP time**: the largest paint credited to the navigating click, across all drains, measured from the click.
- **soft FCP time**: the soft navigation entry's `duration`.
- **soft INP latency**: the worst interaction in the bucket. The navigating click carries the previous `navigationId`, so it is moved to the navigation it started.
- **soft CLS score**: the worst session window of shifts without recent input.
- **click to ready**: the `bench:navigate:<label>` measure.

A session fails when the navigate steps and the soft navigations do not pair up one to one (`sample-count-mismatch`, naming the steps without an entry), or when a document open's soft LCP paints before the document's data is on screen or lands on pane chrome (`paint-attribution`). The second check guards the mock: data the browser does not credit to the click would make soft LCP measure the pane skeleton instead. Studio swaps the title element as the form turns editable, so Chrome often reports the LCP element as detached; the timing check still applies then.

The step labels are finer than the `change` kinds Studio's soft-navigation telemetry sends. Compare lab and field data through this mapping:

| Bench step label  | Telemetry `change` |
| :---------------- | :----------------- |
| `pane-open`       | `pane-open`        |
| `document-open`   | `document-open`    |
| `document-switch` | `document-open`    |
| `tool-switch`     | `tool-switch`      |

`click to ready` has no field counterpart. It is a lab cross-check on how far a navigation's soft LCP sits from the moment the destination is ready.

Every row is labelled `nav:<step label> / <metric>`, e.g. `nav:document-open / soft LCP time`. The separator is plain ASCII because labels end up in CLI arguments, GROQ and URLs. Labels never end in `LCP`, `FCP`, `INP` or `CLS`, which Radar reads as hard-navigation vitals. Each session's per-navigation values stay one array, so the session is the bootstrap unit and repeated navigations never count as independent samples. The mode runs absolute only and rejects `--reference-dist`: on identical builds the reference side ran 5-10% slower on every soft-navigation metric, whichever side went first.

### The mock's contract (verified against studio source)

- **Writes go through the Actions API** — `POST /data/actions` (`sanity.action.document.edit`/`.create`), echoed on the SSE listener with `resultRev === transactionId`. See `packages/sanity/src/core/store/document/document-pair/checkoutPair.ts`.
- **The listener is rev-chained**: every mutation event must chain `previousRev → resultRev` from the snapshot's `_rev`; `previousRev` must be _absent_ for `appear`. See `getPairListener.ts` and `utils/sequentializeListenerEvents.ts`. The contract test (`mock-api/__tests__/contract.test.ts`) drives a real `@sanity/client` through all of this.
- Unknown endpoints 404 and are recorded; a session **fails** on unexpected endpoints (mock-drift detector). If your studio change adds an API call, extend the mock in the same PR — like updating types.

### Listener stall checks

`pnpm bench listener-stall` checks the Studio's `Studio Listener Stall Detected` telemetry over one HTTP/2 connection capped at 100 concurrent streams, the API's real cap, so the classifier's budget of 80 applies unchanged. It runs against the customization build (`pnpm --filter bench build:customizations`), which holds the `listenerStall` workspace and its listener tool, and starts the mock with `maxConcurrentStreams: 100`. The checks pass or fail; nothing is reported or stored.

- **too-many-tabs:** desk tabs (`singleString`) open until the listeners outnumber the streams, up to 24 tabs. One event per stalled tab, kind `too-many-tabs`, with `listenersAllTabs` equal to the presence locks' sum and `knownStudioTabs` equal to the open tabs.
- **this-tab-over-limit** and **second-occurrence:** one listener tool tab opens 105 listeners, closes them, and opens them again. Two events, the second with `stallOccurrence: 2`.
- **this-tab-heavy:** a desk tab plus a listener tool tab with 95 listeners.
- **single-default-tab:** one desk tab never sends an event with a listener-limit kind.

Each check group runs in its own browser context. The session answers `/intake/*` in the browser: a stalled tab's telemetry would queue behind the same capped connection. The Studio flushes telemetry 30s after its first buffered event, so a run takes about 3 minutes. Requests the network refused or dropped are listed per check, never retried: on Linux, Node's HTTP/2 server can refuse a queued stream with `ENHANCE_YOUR_CALM` when the client cancels another stream in the same read.

### Metrics

| Bucket                  | Metrics                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Gated?           |
| :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- |
| Editing responsiveness  | per-keystroke keydown→paint latency (median as eFPS; p75/p90/p99 reported), fast-burst secondary, LoAF blocking + attribution                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | median, CI-based |
| INP (Core Web Vital)    | Interaction to Next Paint under a realistic interaction mix (click a field → type a burst → move on), computed with web-vitals' own percentile-by-count rule over ≥50 interactions; the interaction count travels alongside as confidence context                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | report-only      |
| Soft navigations        | per soft navigation, grouped by the navigate step that drove it: soft LCP, FCP, INP and CLS from Chrome's soft-navigation entries, plus click to ready ([Soft-navigation mode](#soft-navigation-mode))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | report-only      |
| Load                    | time to editable (navigation start → the form accepts a keystroke, headline), TTFB/FCP/LCP/CLS web vitals, boot-cold and open-doc-warm conditions, bundle size (exact gzip deltas), auth boot-path milestones (round trips before editable, first-request time, in-flight window — report-only), load-step milestones (report-only): `loginReady` login clickable, `loginToTool` tool visible after login, `toolReady` / `emptyToolReady` tool visible (structure tool vs an empty tool), `loginToEmptyTool`, `visionTool` query editor and result visible (the Vision tool opened on a query link), `visionFetch` query editor visible and result visible after a click on Fetch (a stored Vision tab; its Fetch clicks are an INP scenario too), `synthetic` all fields editable (`scenarios/load.ts`) | time to editable |
| Resources (report-only) | request count/bytes per endpoint class (exact), main-thread CPU-ms (TaskDuration etc.), post-GC heap/DOM-nodes/listeners                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | not yet          |
| Read-only interruptions | count + duration of transient `data-read-only` flips mid-typing                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | reported         |
| Style migration         | a census of the rendered page once it goes quiet: `@sanity/ui` v5 vs v4 nodes and the v5 share (UI v5 adoption), and the styled-components footprint — rendered nodes, distinct components, `<style data-styled>` tags, CSS rules and bytes inserted at runtime, share of all CSS rules — and the page's CSS weight (below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | report-only      |

### Style migration census

Every session that opens a document — interaction, pageLoad (both conditions), settle — takes a **style census** of the page and records it as metric rows on the scenario report (`UI v5 share`, `UI v5 instances`, `UI v4 instances`, `styled-components instances`, `styled-components components`, `styled-components CSS rules`, `styled-components CSS bytes`, `styled-components CSS rule share`, `styled-components style tags`, `CSS bytes`, `CSS rules`, `style tag CSS bytes`, `style tag CSS rules`; the registry is `STYLE_METRICS` in `@repo/utils/style-systems`). One value per session, summarized like every other row, so Studio Radar charts them per scenario with the same drift, bisect and release-marker machinery as the vitals — the **Style migration** tab (the UI rows as paired v5-vs-v4 charts; the style-tag count is recorded but not charted, it is 1 on every page).

- **Same fingerprints as the test studio's "Style migrations" widget.** `@repo/utils/style-systems` owns the selectors (`sui-` classes = UI v5, `data-ui` = UI v4, `sc-` component ids = styled-components) and the counting, and `dev/test-studio/plugins/style-outline` draws the same census live. The styled-components sheet numbers mirror the studio diagnostics dialog ("CSS rules inserted by JS", "CSS size inserted by JS", the runtime version from `data-styled-version`).
- **CSS weight counts every stylesheet, not only styled-components'.** `CSS bytes` / `CSS rules` cover linked stylesheets, `<style>` elements and constructed sheets; the `style tag …` pair is the part held by `<style>` elements (styled-components' sheet and anything else a script inserted). Bytes are the UTF-8 size of the serialized rules (the CSSOM's `cssText`), so runtime-inserted and downloaded CSS are measured the same way — it is what the page holds, not transfer size. Rules are counted inside `@layer` / `@media` blocks (the UI v5 stylesheet is one `@layer` block), unlike the top-level count behind the rule share. The load scenarios (`perf/bench/scenarios/load.ts`) take the census too, so the rows exist per step: the login screen (`loginReady`), a tool without a document (`toolReady`, `emptyToolReady`), the Vision tool showing a query result (`visionTool`) and a settled document form (`synthetic`, after all fields are editable). JS weight per step is the `boot JS` row of the same pageload reports.
- **Taken on a quiet page, after the measurement.** Readiness precedes the last lazy panes by a second or two, during which the node counts more than double (singleString: 271 → 901 `@sanity/ui` nodes). The probe waits for a full second without DOM mutations (capped at 10s) before counting, so every mode measures the same page state and the shards of one scenario agree. It runs after every measured window — at the end of an interaction session, once the load metrics of a pageLoad page are in, after the settle verdict — so the wait can never settle the page ahead of a keystroke and improve a latency the harness is supposed to observe, not shape.
- **Not applicable is absent, never zero.** A build without `@sanity/ui` v5 (studio before v6.10 — the probe detects the `sui` cascade layer) records no `UI v5 …` rows at all, so a backfill into that era leaves the adoption series empty instead of drawing a 0% floor. The styled-components rows apply to every era. The `styles` block on the scenario report says which case it was (`ui5Available`) and names the styled-components version.
- **Report-only, both sides.** A/B runs record the reference side too, without a verdict — the numbers are exact counts of a build, not samples to gate. The probe is a self-contained esbuild bundle (`instrumentation/styles.ts`), so it measures historical builds as well.

### Settle mode (render-loop detector)

`--mode settle` targets the render-loop bug class (per-render observable identity churn, e.g. `useDocumentValues` with an inline `paths` array, fixed in #14241): open the scenario, wait for readiness, then measure **time to quiescence** — and whether the page ever gets there. No typing. Activity signals, all on the page clock:

- **React commits** (primary): a settle-only init script (`instrumentation/settle.ts`) installs a minimal React DevTools hook stub before React loads; production react-dom reports every commit to it, so a loop is visible even when each frame is cheap. This script is injected by settle sessions ONLY — `instrumentation/index.ts` stays byte-identical for every other mode, by design.
- **Long Animation Frames** with script attribution (expensive loops name their culprit).
- **`bench:render:<component>` marks** emitted by instrumented workspace components (per-component attribution).
- CPU (CDP TaskDuration) is sampled per poll and reported but kept out of the quiescence predicate (GC/background-timer noise).

Settled = one full quiet window (default 3s, polled at 500ms) with no activity; capped at 30s. **"Did not settle" and "never became ready" are reported outcomes, not session failures** — a genuine loop must not be retried as a flake. Scenarios declare `expectedToSettle` (default true); `false` marks a red-by-design scenario exercising a known, unfixed footgun — its numbers are evidence, exit code stays 0, and the report warns on any expected-vs-observed mismatch in either direction (a red scenario that starts settling means a hardening landed: flip the flag in the same PR). A mismatch on a green scenario exits non-zero after the result JSON is written.

Caveat: the mock always emits `visibility: 'transaction'`, which routes the preview store down its slow-fetch path — settle time is a bench-internal trend number, not a UX claim.

### Soak mode (long session)

`--mode soak` keeps one page open for `--minutes` (10 in CI) and samples it every minute: post-GC heap, DOM nodes, event listeners, main-thread CPU, median keystroke latency, open listener connections and requests served. The workload is bounded and self-erasing, so every series should stay flat; a rising one is a leak or a degradation.

- **Typing-only soak.** A scenario without a soak plan (`singleString`) types a 40-keystroke burst into `interactions[0]`, select-all-deletes it, and repeats, with the presence socket parked.
- **Soak plan** (`BenchScenario.soak`, `runner/session/soak.ts`). `article` declares one: every cycle first runs an excursion, then types a 40-keystroke burst into `soak.target` (the Portable Text `body`) and removes it with 40 Backspaces (select-all would wipe the seeded body). The excursions are the document actions menu, the field actions menu, a reference array item menu, a tooltip, and a switch to the author or a category document and back. They run in seeded-shuffle rounds (`soak.seed`, `runner/soakPlan.ts`), so every excursion runs once per round and every run replays the same order. A document switch is client-side (the `visitDocument` step pushes the edit intent through the studio router), since a reload would reset the heap being measured. Samples are always taken back on the article, after a typing burst.
- **Live presence.** A plan with `presence` switches the mock's bifur socket from parked to live for that session (`mock-api/presence.ts`): the studio authorizes, subscribes and announces its location, and the article's mock peer (`Bench Peer`, profile served at `/users/bench-peer`) shows up on the document and moves to the next field every cycle. Every other mode and scenario keeps the parked socket, so their numbers are unchanged.
- **Settle point.** Each soak report stores `settleMinute` (minute 2 by default, `@repo/utils/soak-settle`, clamped on short runs). The minutes before it race the studio's lazy mount, so growth is read from that sample on. Radar's soak slopes use it, and fall back to the same default for runs stored before the field existed.

**Customization scenarios** (`previewHeavy`, `customInputs`, `documentActions`, `structurePane`, `listenQueryPane`, `wrappedForm`) exercise the public customization API — custom previews/inputs, document actions/badges, `S.component` panes, config-level `form.components` — in natural customer call shapes; `documentActions` and `listenQueryPane` are red by design (known unfixed footguns: `useTemplatePermissions` inline `templateItems`, inline-observable `useLoadable`). Like every bench scenario, each has its own workspace at its own basePath; these workspaces exist only in the **customization build**:

```bash
pnpm --filter bench build:customizations   # → perf/bench/dist-customizations (+ bench-build-flags.json)
pnpm bench run --mode settle --scenario previewHeavy --dist perf/bench/dist-customizations
```

The default `pnpm build:bench` dist never includes them (the studio eagerly compiles every workspace's schema at boot, and bundle size is a reported metric — the pristine dist all gated numbers measure stays byte-identical). The runner skips customization scenarios with a pointer to the command above when the target dist lacks the flag.

The **read-only interruption** metric tracks a real studio bug this suite characterized: `editState.ts` derives `ready: !fromCache` and the editState observable is `publishReplay(1)+refCount()` — subscriber churn around a commit tears it down, the SWR cache re-emits with `ready: false`, and the form silently swallows keystrokes for ~1s. The typing loop pauses (and counts) instead of typing into the void.

## Running locally

Everything is reachable through the `bench` CLI — `pnpm bench help` lists the
commands, `pnpm bench run --help` the flags of a command:

```bash
pnpm build:bench                                  # build packages + the bench studio (experiment config)

pnpm bench scenarios                              # list the available scenarios

# absolute mode (one build, no comparison)
pnpm bench run --scenario singleString --sessions 4

# Self-test: compare the build against itself (same source, both side configs) — must come out all-neutral
pnpm --filter bench build:reference-config
pnpm bench run --scenario singleString --reference-dist perf/bench/.reference/dist

# load vitals + bundle size
pnpm bench run --mode pageload --scenario singleString

# JS per step of a first visit: login screen, back from login, reload with valid auth
pnpm bench bundle-steps --json-out /tmp/before.json
# ...change and rebuild (`pnpm build:bench`), then a before/after table
pnpm bench bundle-steps --compare /tmp/before.json

# soak check (degradation + leak slope over a long session)
pnpm bench run --mode soak --scenario singleString --minutes 5
# long-session soak on the big document: PTE typing, menus, document switches, live presence
pnpm bench run --mode soak --scenario article --minutes 2

# settle: open the document and measure quiescence (render-loop detector)
pnpm bench run --mode settle --scenario singleString --sessions 5

# INP (Core Web Vital) under a realistic interaction mix — needs >=50 interactions
pnpm bench run --mode inp --scenario singleString --sessions 3

# soft navigations: list, document and tool switches from trusted clicks
pnpm bench run --mode softnav --scenario softNav --sessions 4

# interactive debugging: mock + `sanity dev`, type into a seeded doc yourself
pnpm bench dev
# same, serving the customization studio with every customization scenario seeded
pnpm bench dev --customizations

# listener stall telemetry over a connection capped at 100 HTTP/2 streams (pass/fail)
pnpm --filter bench build:customizations
pnpm bench listener-stall

pnpm bench:unit                                   # mock contract + stats unit tests
```

The `bench:test`, `bench:dev`, `bench:report` and `bench:store` root scripts
remain as aliases for the corresponding CLI commands. CI-only commands
(`bench prepare-reference`, `bench cert-path`) are documented via `--help`.

Useful `bench run` flags: `--headed`, `--throttle 1` (disable CPU throttle), `--seed 42` (reproducible bootstrap), `--sessions N`, `--budget <seconds>`, `--json-out <path>`, `--fail-on-verdict` (used by the self-test), `--no-network-emulation` (pageLoad).

`bench bundle-steps` (`runner/bundleSteps.ts`) answers "how much JS does each step load" with exact numbers rather than samples. It loads the studio three times against the mock, unthrottled, and lists the same-origin `/static/*.js` chunks the page requested (resource timing) until no new chunk has started for 3 s: (1) a cold load while logged out, until the login provider link shows; (2a) a click on that link, which comes back with `#sid=` in the same browser, so the HTTP cache holds step 1's chunks, until the structure tool lists its items; (2b) a cold load with a stored token, until the same point. Sizes are read from the dist: raw bytes, gzip (level 6) and brotli (level 11), summed per step, plus the chunks step 2a adds on top of step 1 (`new downloads`). `until milestone` counts only the chunks requested by the time the selector showed, the critical path; the gap to `until quiet` is what loads lazily afterwards. The chunk sets depend on the build only, so two runs of the same dist print the same table. Measure a `sanity build` with the default `autoUpdates: false` (what `pnpm build:bench` produces); an auto-updating studio loads the CDN bundle instead, which is not tree-shaken.

### Export costs on the auto-updating boot path

`pnpm bench export-costs` measures what each runtime export of the CDN-served `sanity` bundle costs an auto-updating studio (`deployment.autoUpdates`), which loads that bundle without tree shaking. It needs the packages built (`pnpm build`), and it does the rest itself:

1. Builds the CDN bundle (`packages/sanity/package.bundle.ts`) and captures its module graph.
2. Builds an auto-updating variant of the bench studio, serves both, and records what three steps load: the login screen, coming back from login, and a reload with auth.
3. For each export of each entry a step loads, computes the modules only that export reaches (exclusive cost, the upper bound of a saving) and the part nothing else in the build reaches (the lower bound), in raw, minified, gzip and brotli, and reads its release tag from TSDoc.
4. Rebuilds without the top candidates, one at a time and then together, reruns the steps and reports the measured per-step saving.

```bash
pnpm bench export-costs                           # report in perf/bench/.export-costs/export-costs.md (+ .json)
pnpm bench export-costs --verify 0                # analysis only, no rebuilds
pnpm bench export-costs --verify-name structure:DocumentPaneProvider --verify-name buildLegacyTheme
pnpm bench export-costs --repeat 3                # median and range over 3 runs of every measurement
```

Exports another entry or the studio imports by specifier are marked and never verified, because removing them breaks the studio rather than measuring a saving.

**Absolute numbers are host-relative.** CPU throttling multiplies whatever the host gives — the printed calibration score (fixed workload, higher = slower) is recorded in every result so runs can be compared honestly. On a loaded laptop expect noise; A/B verdicts absorb it, absolute numbers don't.

## Adding a scenario

1. Schema: `studio/schemas/<name>.ts` exporting a workspace partial; register in `sanity.config.ts`.
2. Scenario: `scenarios/<name>.ts` via `defineScenario` — deterministic fixture (use `scenarios/fixtures/prng.ts`, never `Math.random`), `interactions` (fields to type into; `kind: 'pte'` for Portable Text; `readbackText` if the value isn't a plain string at the field path), seeded image assets if needed (`cdn.sanity.io/images/*` is served a constant PNG by the route guard). For INP mode a scenario may declare `steps` (`runner/session/steps.ts`): a choreography of `type` / `click` / `navigate` / `hover` / `awaitVisible` / `scroll` / `press` steps over `{field}` / `{testId}` / `{label}` / `{css}` selectors, run to completion each pass, with `raw` as the escape hatch and an optional `readback` per step checked against the mock store. Without `steps`, INP mode types into each interaction target in turn. A `navigate` step is a soft navigation: it clicks the target, waits in-page until the URL has changed and matches `url` and the `ready` CSS selector is visible (`readyWhen: 'filled'` also waits for its value or text), and records `bench:navigate:<label>` from the click's event timestamp to that point. For soak mode a scenario may declare `soak` (see [Soak mode](#soak-mode-long-session)): a typing target, excursions built from the same steps (plus `visitDocument`), a seed, an optional settle minute and live presence. For softnav mode a scenario declares `softNav` (see [Soft-navigation mode](#soft-navigation-mode)): `steps`, the `navigate` steps of a whole session, and `documentOpens`, the labels whose soft LCP must be the document's content. For pageload mode a scenario may declare `load: {steps}`, run once per load from navigation start: `awaitVisible` and `click` steps can carry a `milestone` name, recorded as a report-only `<condition> · <milestone>` row (a `click` milestone marks when the target became clickable, via a trial click), and `awaitEditable` is the keystroke probe behind the gated `time to editable` row. Without `load`, pageload waits for the readiness selector and then probes `interactions[0]`. JS chunks and auth trips are counted up to the later of editable and the last milestone. `load.auth: 'logged-out'` boots with no stored token against a mock that signs in only requests carrying the bench token (`setRequireToken`, answered by `mock-api/auth.ts`; `/users/me` returns 200 `{}` like the e2e auth helpers), so the studio shows its login screen. A click on the provider link hits the route guard's fake provider, which redirects back with `#sid=`; the mock's `/auth/fetch` exchanges it for the token. `load.conditions` limits which load conditions are sampled, e.g. cold only when a login would leave a token for the warm page to inherit. Authenticated scenarios are unaffected: the mock signs in every request unless a scenario asks for a token. Pageload also fails a session on unexpected mock endpoints, as interaction mode does.
3. Register in `scenarios/index.ts`; add the scenario to the `bench-interaction` matrix in `.github/workflows/bench.yml`.
4. Verify: one absolute session passes with no failures — readback, console errors, hermeticity and endpoint drift are all hard session failures.

## CI (`.github/workflows/bench.yml`)

- **Label-gated during burn-in**: PR jobs run only with the `trigger:perf-bench` label. The all-code-PRs gate is wired and one condition away.
- **Reference build**: the merge-base's `sanity` built and packed into HEAD's committed `perf/bench/` harness (the historical-build recipe below) — harness and scenarios identical on both sides, only product code differs. Cached by merge-base sha; falls back to absolute mode (with a warning in the report) if the build fails or the merge-base predates the suite.
- **Sharding**: one job per scenario + one pageLoad job; wall-clock = build + slowest scenario. Budgets are caps — the stopping rule exits early when the CI converges.
- **PR comment**: always posted/updated in place (`bench-report` tag). Non-gating during burn-in.
- **Self-test** (weekly cron / `workflow_dispatch` with `self_test`): compares a build against itself with `--fail-on-verdict` — a decided verdict (regression or improvement) on identical builds is a harness bug, not a product change. Runs the same five scenarios as the `bench-interaction` matrix, serially; `syntheticLarge` is excluded because it alone would roughly double the job's wall-clock. Inconclusive metrics do not fail the job (§2: a noisy run must not read as a coin-flip).
- **track-main** (daily cron, or `workflow_dispatch` with `run_suite`): absolute-mode run with fixed session counts + soak (`singleString`, then the `article` long-session soak in its own step, which adds about 11 runner minutes and may fail without blocking the store; a failure is annotated with the excursion and step that broke, added to the job summary, and alerted to Slack on cron runs) + INP + soft navigations (`--mode softnav --scenario softNav --sessions 4`, absolute only per [Soft-navigation mode](#soft-navigation-mode); adds about a minute, in its own step and allowed to fail without blocking the store, alerted to Slack on cron runs) + settle (the customization scenarios plus `singleString`/`article` as vanilla controls and `debugLoop` as the detector's daily self-test, against the customization dist; a settle expectation mismatch is raised after the run is stored, never instead of it), stored as a `benchRun` document in the Studio Radar project (`mhfozd0z`/`bench`, browse at [radar.sanity.dev](https://radar.sanity.dev)) via `RADAR_SANITY_WRITE_TOKEN` — the only real secret in the suite. The dispatch path lets a maintainer run the full suite + store on demand without waiting for the 5am cron.
- **Backfill** (`workflow_dispatch` with `backfill_sha`): repairs holes in the daily series after a harness outage. Builds the experiment dist from the historical commit's packages with HEAD's committed `perf/bench/` harness (the reference-build recipe pointed at `perf/bench/dist`, plus the customization studio at `perf/bench/dist-customizations` so settle is covered too), runs the full suite, and stores the document under that sha (`BENCH_GIT_SHA`). Settle backfills can reach back before the mode existed: a commit without a given hazard simply settles, and an expected-red scenario that settles is reported as a mismatch, not a failure. One dispatch per missing day, e.g. `gh workflow run bench.yml -f backfill_sha=$(git rev-list -1 --before=<day>T05:00Z origin/main)`. To measure a past release, `release_tag` alone is enough — `gh workflow run bench.yml -f release_tag=v6.12.0` — the workflow resolves the tag to its commit, replays it, and stores the run as that release's measurement (`backfill_sha` may still be passed and must then match the tag). `startedAt` remains the actual run time — order by sha/commit date, not wall-clock, when reading a backfilled range. Backfill builds fail loudly (no absolute-mode fallback): the measured commit is the point.
- **A/B dispatch** (`workflow_dispatch` with `ab_from` + `ab_to`, full shas): the regression-hunting tool. Builds the reference at `ab_from` and the experiment at `ab_to` (both via the tarball recipe below, HEAD's harness) and runs the interleaved comparison with bootstrap-gated verdicts — the same machinery as a labeled PR run, pointed at two arbitrary commits. The verdict table lands on the run's summary page (no PR to comment on), and the comparison is stored as a `mode: 'ab'` benchRun document (`git.sha` = experiment, `mergeBaseSha` = reference) — an investigation record the trends dashboard deliberately does not plot. Bisect a suspected regression between two trend points in log₂(N) dispatches: `gh workflow run bench.yml -f ab_from=<sha> -f ab_to=<sha>` — or click a point in the trends dashboard and use "Copy investigation prompt", which assembles the command (GitHub has no URL that prefills dispatch inputs) inside a paste-ready brief for a coding agent. Both builds fail loudly; there is no absolute-mode fallback on this path.
- **Historical builds** (backfill, A/B, and the PR reference at the merge-base) all use one recipe (`perf/bench/cli/commands/buildDistAtCommit.ts`): the historical commit is checked out into a throwaway worktree, installed with `--frozen-lockfile` (a replay of its own CI install), built, and `sanity` and `@sanity/vision` together with the workspace packages they depend on (`@sanity/types`, `@sanity/schema`, …) are packed into tarballs as `npm publish` would. HEAD's committed `perf/bench` is then sparse-checked out into a second throwaway worktree, the tarballs are wired in as pnpm `overrides`, and `sanity build` runs there — the studio's own peers (react, styled-components) keep HEAD's lockfile pins, while the historical `sanity`'s third-party dependencies resolve fresh (newest in range that day) rather than from the commit's lockfile. That is deliberate: the series tracks regressions in our code surface, and re-measuring an old sha after an upstream fix lands answers "does the old studio still regress with the fixed dependency". The invoking checkout is never modified, so the recipe runs locally too (`pnpm bench prepare-backfill --sha <sha>`); absolute numbers from a laptop are host-relative and must not be stored into the daily series.
- **Scheduled-failure alert**: any failed (or timeout-cancelled) job on a cron trigger posts to the CI alerts Slack channel via `SLACK_WEBHOOK_URL_CI_ALERTS` — a red cron has no PR to surface on, and a silent one leaves holes in the time series.

## Flake resistance rules

1. No fixed sleeps — every wait is condition-based (readiness = probe keystroke observably lands).
2. Noise widens sampling, never flips verdicts — budget exhaustion yields ⚪ inconclusive.
3. Seeded PRNG everywhere; same `--seed` reproduces the analysis.
4. Failed sessions are discarded, classified, logged, and retried; 3 consecutive failures aborts hard. Retry counts ship in every result document (flake is a tracked metric).
5. Environment drift fails fast: unexpected network → hermeticity violation; unexpected API endpoint → session failure naming the endpoint.

## Known caveats

- **Event Timing floor**: interactions faster than 16ms are unobservable (spec minimum `durationThreshold`, 8ms duration granularity). Interaction sessions therefore run under **4× CPU throttle**, which lifts typical latencies above the floor and amplifies regressions relative to noise. Keystrokes that still produce no entry are recorded at the 16ms floor and counted (`belowFloorCount`).
- **The gate's floors must exceed the granularity**: 8ms is the smallest non-zero difference the browser can report, so `INTERACTION_THRESHOLDS.absMs` is 16ms (two steps) — one quantisation step must never gate as a verdict. With the earlier 3ms floor, two _identical_ builds gated 🔴 regression whenever their samples landed one step apart on any metric under 160ms (caught by the self-test on `article/body`, median 56ms). `targetHalfWidthMs` (8ms) is bounded the same way: a convergence target finer than the instrument's resolution is unreachable, so sampling ran to budget exhaustion and reported ⚪ inconclusive instead of stopping early.
- **Warm loads need a valid cert**: Chromium refuses to HTTP-cache responses from origins with certificate errors, so the runner trusts the self-signed bench cert via `--ignore-certificate-errors-spki-list` (never Playwright's `ignoreHTTPSErrors`).
- **HTTP/2 is load-bearing**: over h1, the browser's 6-connections-per-host limit starves the studio's concurrent SSE listeners and the UI never settles.
