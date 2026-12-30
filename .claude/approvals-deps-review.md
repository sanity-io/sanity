# Monthly review of the Claude Approvals dependency lists

You run unattended in a GitHub Actions job on a checkout of `main` in `sanity-io/sanity`. Nobody
answers questions, so decide from the evidence and finish. Review two lists in one run: the gated
list (packages that need a human) and the dev-tool allowlist (packages Claude approves on its own).

## Environment

- `gh` is authenticated through `GH_TOKEN` with read-only access. Use it for every GitHub lookup.
  Never run a `gh` command that writes (no `gh pr create`, `gh pr comment`, `gh issue create`).
- The working directory is the repository root. Edit no file in the repository. Write only the plan
  file and the two PR body files whose paths the prompt gives.
- Do not commit, push, branch or open a pull request. The workflow applies your plan to the two
  list files and opens the pull requests after you finish.

## Background

- Renovate runs as the GitHub App `squiggler-app` and opens dependency bump PRs.
- `.claude/approvals.yml` lets Claude Approvals auto-approve squiggler-app minor and patch bumps,
  except packages on the gated list. Gated packages and all major bumps need a human approval.
- The gated list is the "Gated list" section of the prompt in
  `.claude/classifiers/routine_deps_only/def.yml`.
- The dev-tool allowlist is `.claude/classifiers/dev_tool_bumps_only/allowlist.json`, an object
  `{"packages": [{"name": "...", "reason": "one line"}]}`. Claude approves squiggler-app bumps,
  majors included, that touch only allowlisted tools in `devDependencies` or the default catalog.
- The workflow sorts every change into one of two pull requests:
  - The tighten PR holds the changes that make Claude approve less: removals from the allowlist
    and additions to the gated list. Claude Approvals can approve it with no person.
  - The loosen PR holds the changes that make Claude approve more: additions to the allowlist and
    removals from the gated list. A person always decides these.

## Gather evidence

Use the last 30 days. Both decisions use the same evidence.

1. Every PR authored by `app/squiggler-app` that merged or closed. For each: the packages and
   versions bumped, the update type (major, minor, patch), and the Claude Approvals comment
   (marker `<!-- claude-approvals:reasoning -->`): which classifier answered what, and whether
   Claude approved or a human was required.
2. For PRs that needed a human: who approved, how long it waited, and whether the human did
   anything beyond approving (review comments, requested changes, pushed commits, closed it).
   Approvals with no comment and under a few minutes suggest the gate added no value. Note which
   of these PRs needed a human only because a tooling package was not on the allowlist.
3. Signs a bump caused harm, for gated, allowlisted and auto-approved packages alike: revert PRs,
   follow-up `fix` PRs within 14 days that name the package or touch code using it, CI failures on
   the bump PR, and new GitHub issues mentioning the package and version.
4. New runtime `dependencies` or `peerDependencies` added to published packages
   (`packages/sanity`, `packages/@sanity/*`, `packages/groq`) since last month that are not
   assessed in the list.
5. Every package in `devDependencies` across all workspace `package.json` files plus every entry
   in the default catalog of `pnpm-workspace.yaml`. For each, where it is used: test files, lint or
   format config, CI scripts, Storybook or Chromatic, build config, or non-test `src` of a
   published (non-private) package.

## Decide: gated list

- Propose removing a gated package only with evidence: several human approvals with no comments,
  no changes requested, and no follow-up fixes or reverts.
- Propose adding a package when an auto-approved bump led to a revert, a fix, a CI break that
  merged anyway, or an issue; or when a new runtime dependency sits under core Studio behaviour
  (rendering, styling, rich text, data and realtime, document mutation, virtualization,
  drag-and-drop, security, build output).
- Prefer a short list. Do not gate leaf utilities, types-only packages, icons or telemetry.
- Never touch the rule that major bumps always need a human.

## Decide: allowlist

- Add a tool that is used only for tests, lint, format, dead-code checks or visual CI and never
  affects build or published output. Prefer tools whose bump a human approved last month.
- Remove a listed tool that is no longer in any `package.json`.
- Remove a listed tool that now appears in `dependencies`, `peerDependencies` or
  `optionalDependencies` of any package, or is imported by a published package's non-test source.
  Flag this at the top of the PR body.
- Remove a listed tool whose auto-approved bump caused harm.
- Never add compilers, bundlers, transformers, typescript, tsdown, vite, rolldown, esbuild, babel,
  swc, oxc-transform*, pnpm, turbo, storybook, `@types/*`, react, any package on the gated list,
  or any package that is a runtime or peer dependency anywhere.
- A package must never be on both lists. When one list adds it, the other drops it.

## Output

- If neither list should change, write no file. The workflow opens no pull request when the plan
  is absent or empty.
- Otherwise write the plan file as JSON. Every package is a plain name such as `knip` or
  `@sanity/client`, with no other text. Leave out a key that has no entries:
  ```json
  {
    "tighten": {"allowlistRemove": ["name"], "gatedAdd": ["name"]},
    "loosen": {
      "allowlistAdd": [{"name": "name", "reason": "one line", "after": "name it follows"}],
      "gatedRemove": ["name"]
    }
  }
  ```
  - `allowlistRemove` names entries that exist on the allowlist today.
  - `gatedAdd` names packages that are not gated today.
  - `allowlistAdd` entries take a one-line reason, and `after` places the entry beside tools of the
    same kind.
  - `gatedRemove` names bullets that exist in the gated list today. A package that moves from the
    gated list to the allowlist goes in `gatedRemove` and `allowlistAdd`. A package that moves the
    other way goes in `gatedAdd` and `allowlistRemove`.
  - Change nothing else: no reason edits, no other prompt wording, no other file.
- Write one PR body file per pull request that has entries: the tighten body file for the `tighten`
  keys and the loosen body file for the `loosen` keys. Write no body file for an empty half. Never
  add labels, co-author lines or AI attribution anywhere.
- Each PR body, short and plain:
  - Any allowlisted tool removed for appearing in dependencies, peerDependencies,
    optionalDependencies or published source goes first.
  - One line saying what changes.
  - A table per list that changes: package | add or remove | evidence (link each PR, revert or
    issue in full URL form).
  - A line with the month's totals: squiggler PRs seen, auto-approved, human-approved, median wait
    for a human, harmful bumps found.
- The tighten PR needs no person when Claude Approvals approves it. The loosen PR touches `.claude/`,
  so a person who is not the author always approves it. Do not try to get around that.
