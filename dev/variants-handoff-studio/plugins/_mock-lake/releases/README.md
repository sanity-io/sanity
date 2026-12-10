# Releases mock (owned by the Content Releases agent)

The release object for the tooling studio, as option **R-D** of `docs/initiatives/content-releases/RELEASE-OBJECT-MODEL.md`
(Faheem, 10 Dec 2026: "A, go ahead"):

- **The campaign is a dimension.** Campaign content is an ordinary variant on `campaign` (`cmp-halloween` = `{campaign: 'halloween'}`).
- **The release is its own object.** It holds no content: window, behaviour (flip · merge · publishNow · experiment), gates, owner, membership.
- **A test is a release of kind `experiment`.** Its end date lives on the release and is shown read only on the test (D2).

Every field and transition carries a status (`today` · `OB` · `GA` · `new` · `CL`). Nothing past `today` exists in Content Lake.

| File          | What                                                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contract.ts` | Types, actions (`sanity.action.release.*`), errors, the state machine, and pure rules: `apply`, `tick`, `resolveMembers`, `evaluateGates`, `servedLane` |
| `mockLake.ts` | Browser store per workspace (localStorage), simulated clock (`setNow`), `dispatch`, `subscribe` / `getVersion` for `useSyncExternalStore`               |
| `fixtures.ts` | Lanes on the Nordic Books, plus releases per workspace. Clock starts at `2026-12-10T12:00Z`                                                             |
| `surfaces.ts` | The same release as GROQ, HTTP, CLI, MCP and Content Agent lines (ported from `proto/releases-object` b3d41298c9)                                       |
| `check.mts`   | `node --no-warnings plugins/_mock-lake/releases/check.mts`: 15 rule checks, no studio needed                                                            |

## What each tool reads

| Need                        | Call                                                                             | Track     |
| --------------------------- | -------------------------------------------------------------------------------- | --------- |
| A test's end date           | `testEndDate(release)` or `listTests(ws)`                                        | X-T1 · D2 |
| Are the arms locked?        | `armsLocked(release)`                                                            | X-T1 (X2) |
| Campaign windows            | `windowsFor(ws, 'winter-gifts')`                                                 | P-T3      |
| What a visitor sees and why | `servedLane({group, request, releases, index, definitions})`                     | P-T2      |
| Publish languages together  | `isLocaleLaunch(release, index)`, `plainSentence(...)`                           | L-T#, S4  |
| Can it ship?                | `evaluateGates(release, index)` (T6 stays Releases'; show it, don't redesign it) | S4 · D8   |

## Fixtures at the mock's starting time

| Release                     | Kind                                          | State                                    | Growth | Enterprise                   |
| --------------------------- | --------------------------------------------- | ---------------------------------------- | ------ | ---------------------------- |
| German launch               | bundle (locale launch)                        | planning, gate blocks on one translation | ✓      | ✓                            |
| Black Friday 2026           | campaign                                      | ended                                    | ✓      | ✓                            |
| Halloween                   | recurring                                     | scheduled for Oct 2027                   | ✓      | ✓                            |
| E9 base release             | today's model (legacy)                        | planning                                 | ✓      | ✓                            |
| Winter gifts                | campaign                                      | **live** to 26 Dec                       | ✓      | ✓ (+ composed Loyal version) |
| Blurb test                  | experiment                                    | **live** to 4 Jan                        |        | ✓                            |
| Button test                 | experiment                                    | ended, awaits a winner                   |        | ✓                            |
| Winter gifts · early access | campaign, composed `campaign × audience` [GA] | planning, no end yet                     |        | ✓                            |

`mockOnly` lanes (`cmp-winter-gifts`, `exp-*`, the composed one) have no definition in the dataset yet.
