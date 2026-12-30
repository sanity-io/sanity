# Test Studio

## Initial-load bundle analysis with `@rolldown/perf-kit`

[`@rolldown/perf-kit`](https://rolldown.rs/in-depth/perf-kit) ranks the modules on the initial load
of the built studio and shows which imports to make dynamic to take them off it. It reads the
Rolldown build report, which only the opt-in build below writes (`ENABLE_PERF_KIT=true` turns on
`build.sourcemap` and `build.rolldownOptions.devtools: {mode: 'report'}` in `sanity.cli.ts`).

From the repo root:

```sh
# Build the packages, then the studio with sourcemaps and the build report
pnpm perf-kit:test-studio:build
# Already built the packages? Only rebuild the studio:
pnpm --filter sanity-test-studio perf-kit:build

# Modules ranked by the bytes that leave the initial load when their import becomes dynamic
pnpm perf-kit:test-studio graph --app dist
# The fewest import statements to make dynamic to detach a module (paths as `graph` prints them).
# `--keep sanity.config.ts` keeps the config eager, so the cut lands below it
pnpm perf-kit:test-studio cut <module> --keep sanity.config.ts
# The exact modules and bytes deferring one or more modules frees, priced as one plan
pnpm perf-kit:test-studio what-if <module> [<module>...] --keep sanity.config.ts
# Who imports a module, and one import chain from the entry
pnpm perf-kit:test-studio why <module>
# What a change did to the initial load: save the graph before it, rebuild, then diff
cp dev/test-studio/node_modules/.rolldown/report/dist/module-graph.json /tmp/module-graph.before.json
pnpm perf-kit:test-studio graph-diff --against /tmp/module-graph.before.json
```

`--app dist` is only needed once: perf-kit remembers the target in `dev/test-studio/.perf-kit/`
(gitignored). The report itself is written to `dev/test-studio/node_modules/.rolldown/report/dist/`,
with Markdown summaries (`entry.md`, `graph.md`, `packages.md`) next to the JSON perf-kit reads.
Sizes are rendered bytes before minification, and the numbers are leads, not measurements.
`pnpm perf-kit:test-studio help` prints every command, and the path of perf-kit's `AGENTS.md`
manual for coding agents.
