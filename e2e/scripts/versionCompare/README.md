# Studio v6 vs v7 comparison

`pnpm perf:version-compare` compares how long Sanity Studio v6 (`main`) and v7 (`next-major`)
take to load **the studio's root**, the way a deployed studio loads it, and how much JS that
load downloads.

## What it measures

Both sides are the same minimal studio, written over `dev/starter-studio` in a git worktree of
each ref (`studioConfig.ts`):

```ts
export default defineConfig({
  basePath: studioUrl,
  projectId: projectId || '',
  dataset: dataset || '',
  announcements: {enabled: false},
})
```

It has no plugins, tools or schema, and its CLI config sets `deployment: {autoUpdates: true}`.
Each page is a cold load of `/`, the studio's root:

| Page                | Ready when                                            |
| :------------------ | :---------------------------------------------------- |
| `login`, signed out | the login screen shows a visible provider link        |
| `root`, signed in   | the "No configured tools" screen's heading is visible |

`--pages login,root` picks a subset. The signed-in page uses the e2e suite's token mechanism.

Per page it reports the time to ready (median and p75 over `--runs` interleaved samples, a
fresh browser context each, HTTP cache disabled), the JS received before ready (transferred and
decoded, from the same loads) and the JS downloaded until ready from every origin (raw, gzip,
brotli). The JS sizes are the median over the recorded loads of the least throttled profile
(`jsSize` in the JSON names it): under heavier throttling the modules the studio preloads at boot
race the ready point, so how many of them a load counts varies, which that profile's JS received
before ready shows. One more signed-in load per version and profile records a Chrome trace and the CDP
network log, both cut off at ready, into `--trace-dir`; the summary shows its request waterfall
and main-thread split. That load is kept out of the timings.

## Auto updates: which release each side measures

An auto-updating studio loads `sanity` from the module CDN through an import map that
`sanity build` writes, pinned to `^<installed version>`. A checkout's `packages/sanity/package.json`
does not carry the version its commit was published as, so the bench pins it:

- v6 (`--v6-tag next`) measures the `Release @next` version of `--v6-ref`. That workflow
  versions a build `<version>+<short sha>`; npm drops the build metadata from the manifest, but
  the published files keep the full version string, so the commit is read from the tarball.
- v7 (`--v7-tag next-major`) measures the `Release @next-major` version, found by the `gitHead`
  that workflow records.

If the tag has moved past the ref to a later commit of the same branch, that later commit is
built and measured, and the summary says so. The build runs with `SANITY_INTERNAL_ENV=staging`,
so the import map points at the staging module CDN (`sanity-cdn.work`), which the release
workflows also upload to and which makes the studio use the staging API. The summary lists the
version on each side and every version the CDN resolved the pinned range to at the start and
end of the run.

When a ref has not been published, the run stops and names the release workflow to dispatch
(on `main`):

```bash
gh workflow run release-next.yml -R sanity-io/sanity --ref main
gh workflow run release-next-major.yml -R sanity-io/sanity --ref main
```

`--wait-for-release <minutes>` polls npm and the CDN instead, for a release that is in progress.
`--v6-release <version>@<commit>` and `--v7-release <version>@<commit>` name the release to
measure outright. Then the run polls that exact version instead of the dist-tag, which npm moves
later than it serves the version, and builds that commit.

## Running it

```bash
pnpm perf:version-compare --runs 15 --out version-compare.json
```

It needs `SANITY_E2E_PROJECT_ID`, `SANITY_E2E_SESSION_TOKEN` and `SANITY_E2E_DATASET` as for
the e2e suite (`pnpm e2e:setup` creates the dataset); `--skip-authenticated` measures only the
signed-out root and needs no token. Other options: `--v6-ref`, `--v7-ref`, `--work-dir`,
`--reuse-builds`, `--network`, `--cpu-throttle`, `--http-version`, `--port`.

Load times run under CDP network and CPU emulation, `--network slow-4g,fast-4g` by default
(DevTools presets: 150 ms RTT, 1.6 Mbps down / 750 kbps up with 4x CPU throttle; 60 ms RTT,
9 Mbps / 1.5 Mbps, no CPU throttle; `none` disables it), with `--cpu-throttle N` overriding the
slowdown. The emulation applies to the module CDN as well as the studio.

The studio's own files are served locally over HTTP/2 with TLS, brotli-compressed like a CDN,
at `https://version-compare.sanity.dev` (the project's CORS list admits `https://*.sanity.dev` on
the default port only), which Chromium maps to the local port and trusts by the certificate's
public key. `--http-version 1.1` serves plain HTTP/1.1 on `localhost:3339` instead; its six
connections per host overstate the cost of many small chunks.

The result is one JSON file (`--out`, default `version-compare.json`) with the JS sizes at the
top level and the timings per profile, each with v6, v7 and the difference, plus the same tables
in the job summary. Timings include real round trips to the module CDN and the staging API, so
compare numbers from the same machine and run only.

## CI

`.github/workflows/version-compare.yml` runs on pushes to `next-major`, and on dispatch once the
workflow file is on the default branch (GitHub offers dispatch only then).

Its `release` job makes sure both branch heads are published, and finds out as what. It handles
both branches side by side:

- **Reuse first:** it looks for a run that may cover the head, whatever its conclusion, and
  waits for any still running. For `next`, that is a `Release @next` run on the `main` commit.
  For `next-major`, it is a `Release @next-major` run started after the head was committed.
- **What counts as covering:** the version the run computed must be logged as published or be
  on npm. The commit it was built from must be the head or a later one.
- **Dispatch otherwise:** it dispatches the release workflow on `main` and waits for it.
- **Why reuse:** npm serves a fresh `sanity` 7 to 20 minutes after publishing, and moves the
  dist-tags later still. So a second dispatch would miss a release made minutes earlier. On 2 Dec
  that failed with a 403 (run 46887404983), and published `next-major` twice (runs 46886079131
  and 46887442356).
- **What it hands on:** the version and commit that run published, read from its log.

The bench then measures exactly those, with `--wait-for-release 45`. The JSON and traces are
uploaded as the `version-compare` artifact.
