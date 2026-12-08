# Design Studio

A studio for trying Studio design options on real, working Studio before they are built. It runs
on the **baseline**: `main` plus the open PRs listed in `baseline.json`, which together are what we
have decided to ship. It adds to that baseline and never edits it by hand. Each project gets its own workspace, and every option
carries the Figma row it answers, such as `CV-T4.3`.

The folder is `dev/studio-design/` and the package is `studio-design`. (`dev/design-studio/` is
already taken on main by the Sanity UI design studio.)

## Run it

```sh
pnpm install                       # from the repo root
pnpm --filter sanity build         # once: the CLI loads the built package
cd dev/studio-design
pnpm dev                           # http://localhost:3399
```

Open `/personalization` or `/localization`. The pill in the bottom right opens the option picker.
The label in the bottom left is the build stamp; click it for the health page.

Settings come from the environment. None has a default that deploys anywhere. The host name is
chosen when the studio's app is created (`studioHost` is deprecated on main in favour of the app id).

| Variable                                | What it sets                                                                              |
| --------------------------------------- | ----------------------------------------------------------------------------------------- |
| `SANITY_STUDIO_PROJECT_ID`              | The project. Default `ppsg7ml5`.                                                          |
| `SANITY_STUDIO_DATASET_PERSONALIZATION` | The Personalization workspace's dataset. Default `variants-2-0`, read only, as a stopgap. |
| `SANITY_STUDIO_DATASET_LOCALIZATION`    | The same for Localization.                                                                |
| `SANITY_STUDIO_DESIGN_APP_ID`           | The deployed studio's app id. No default.                                                 |

## The integration branch

`explorations/design-studio` on sanity-io/sanity is the one long-running branch every option,
ported row and seam lands in. The deployed studio is always a commit of it.

- **Build on your own branch.** An option or a row on `design-studio/<row>-<topic>`, a hook in core
  on `seam/<id>` (off `main`, or off the open PR whose code it hooks into).
- **Land with `pnpm land <branch> --apply`**, never by hand. It pulls the integration branch
  (fast-forward only), merges with `--no-ff` so each landing is one commit you can revert, runs
  `pnpm check`, the tests and the typecheck, undoes the merge if any fails, then pushes (a `seam/*`
  branch first). Without `--apply` it is a dry run.
- **Main and the baseline PRs** come in through `pnpm update:main --apply --push`, also by merge.
- **Never rebase or force-push** the integration branch or a seam branch.
- **Deploy** (`pnpm deploy:studio --deploy`) runs only on the integration branch, clean and level
  with origin, and refuses while a seam has no PR (status `local branch`).
- **A seam becomes a PR** when someone says go: open it as a draft from its `seam/*` branch, then set
  its `pr` and status `draft PR` in `baseline.json`.

## The picker

The pill at the bottom right, **Design options** (it says how many rows differ from Today), opens
the Design options window, the same window the old Variants 2.0 design studio had: drag it by its
title band, resize it from its corner, Dock puts it back above the pill, Esc minimises it, and
Hide until refresh takes it and the pill away. The pill can be dragged by its grip too.

- **Title band:** the project switch (All, Personalization, Localization).
- **Preset bar:** previous and next (or `[` and `]`), the preset in force with a "modified" dot when
  the setup differs from it, Save as… and Update. Shared: Baseline (every row on Today), Picked
  (every row on its picked option), then one audience view per rollout stage, GA down to Internal
  (see Rollout stages). Saved presets are this browser's own and can be deleted.
- **Summary line and Settings:** rows, live, old studio, future and changed counts. Settings holds
  the view (Catalog, or **Layers**: live options only, projects as layers, with clash lines) and the
  theme (Light, Dark, System), and the rollout stage legend.
- **Rail:** rows by project, then Figma track (the first track open, the others folded until
  opened). Each row shows its code, its title, a dot when it differs from Today, and the letter in
  force (T is Today).
- **Cards:** **Today** first, drawn as what ships, then every option with its drawing, letter and
  title, a one-line description, its status, its rollout stage, where it runs, and its Figma,
  Storybook and PR links.
  - **Live:** click to switch in place, here, on today's code.
  - **Old studio:** click to open variants-design-studio-archive in a new tab with that option set
    (`?design=`), where it runs on the code it was built on, until it is ported here. **Needs seam**
    names the core hook it waits for.
  - **Future:** drawn or specified only, with a dashed border.
- **Footer:** Reset all (every row back to Today), Show lineage options (lineage cards are kept,
  never retired, and folded until asked), Copy link (`?design=...`, which opens exactly this setup).

What each old row is today, and which registry row makes it live, is in `kit/catalog/catalog.ts`
(`META`). Porting a row means adding its registry row and code, then its `live` entry there.
Letters (A, B, C) only ever mean options of that row. Rows not named in `?design=` stay on Today
(`.baseline` names it; the old `.main` still works). Status words are the same for every project.
The build stamp reads `main <sha> + N PRs`; hover it for the PR numbers.

## Rollout stages

Two things are said about every option, separately. Its **design status** says where the design
decision is: Exploring, Picked, In PR, Shipped, Lineage. Its **rollout stage** says who gets it, the
same ladder for every project:

| Stage       | Who gets it                               |
| ----------- | ----------------------------------------- |
| Internal    | Sanity staff, dogfooding                  |
| Experiment  | A share of users, behind a test           |
| Opt-in      | Anyone who turns it on                    |
| Closed beta | Invited organisations                     |
| Open beta   | Everyone on eligible plans, labelled beta |
| GA          | Everyone                                  |

Every rollout lives in one file, `kit/rollout/plan.json` (`kit/rollout/plan.ts`). An option is
keyed by where it lives: `DS-C1/D` for a registry option, `c1/b` for an old option no registry
letter holds. Its entry holds its current `stage`, its next `target` and its `history`, oldest
first. A target is either a **milestone** or a bare stage with an optional date of its own.

**Milestones** are shared, dated targets, such as Variants open beta (Open beta, 10 Dec 2026) and
Variants GA (GA, 19 Mar 2027). An option aims at a milestone, not at a copy of its date, so when a
date moves it moves once, for every option aiming at it.

**To rescope, use the picker** in the local studio (`pnpm dev`). Every card has **Rescope**: set the
stage now, the next target (a milestone, or a stage with its own date) and a note. A change of
stage adds a history step dated today; moving back down the ladder needs the note. Settings has
**Milestones**: rename one, move its stage or date, add one, or remove one no option aims at. Both
write `plan.json` through the dev server and reload; commit the one-file diff and land it. The
deployed studio shows the plan read only.

`pnpm check` (rule 9) holds the rules: every key names a real option, known stages and milestones,
history oldest first with the current stage last, a note on every move back down, a target after
the current stage, GA only when Shipped.

Each stage is also a shared preset in the picker: it sets every row to what that audience sees
today, across every project (the option at or past that stage, else Today). Each card shows its
stage as a chip, for example `Open beta → GA · 19 Mar 2027`; a dashed chip has a target but no
current stage. The old studio's release groups ("Open beta", "GA candidates") are gone, since
release is now the rollout stage.

## Tracks come from Figma

The rail groups rows by project, then Figma track. Tracks are listed once, in `kit/tracks.ts`, each
with its Figma file, page and the page's name copied as is; the rail shows that name and links to
the page. A row names a track by id (`CV-T3`). Figma is the source of truth: change the page in
Figma first, then copy the name here. A row Figma does not place on a track yet has none and shows
under "No track yet". `pnpm check` (rule 10) fails on a track that is not in the list.

## Add an option

1. Open the project's `projects/<project>/rows.ts`.
2. Add an entry to the row's `options`, or a new `defineRow` for a new row. The type requires the
   Figma row (`CV-T4.3`), a letter, a status, the seams it needs, and a Figma link.
3. If it runs on main as is, add its code to the project's plugin (`projects/<project>/index.ts`)
   and read the choice with `useChoice(row)` in a component or `getChoice(row)` outside React.
4. If it needs a hook in core, add the seam to `baseline.json` under `seams` with status `needs PR` and the slot it
   needs, and list its id in the option's `seams`. The picker shows "Needs seam" until the seam is
   in the build.
5. Run `pnpm check --update-lock`, then `pnpm check` and `pnpm test`.

To retire an option, never delete it. Set its status to `lineage` and add a note: the round, the
date, what won and why.

## Add a project

1. Create `projects/<project>/` with `rows.ts` (its rows) and `index.ts` (its plugin and its
   workspace). Copy the Localization folder as a start.
2. Add its rows to `kit/options/registry.ts`.
3. Add its plugin and workspace to `sanity.config.ts`. Every workspace loads every project's
   plugin, so the Stacked view can show projects together.
4. Point it at one of the studio's datasets (see `datasets/README.md`).

## The eight rules and their checks

| #   | Rule                                                                                                              | Check                                                                                                                                       |
| --- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Main is the base. The studio runs on main plus the open seam PRs it lists, updated by merging, never by rebasing. | The build stamp shows the main commit and its age, red after 14 days. `pnpm run update:main` merges main and the seam PRs.                  |
| 2   | One folder only. The branch changes files in this folder and nowhere else.                                        | `pnpm check` fails if the diff against main touches another path, except this package's lockfile entry and the files of a seam with a PR.   |
| 3   | A hook in core is a PR.                                                                                           | `pnpm check` fails if an option names a seam that is not in `seams.json`, or a seam lists core files without a PR.                          |
| 4   | Public doors only. Import from `sanity` and its documented entries, never by a path into `packages/`.             | `pnpm check` fails on a relative import that leaves the folder, or an import of any package's `src`.                                        |
| 5   | One way in to the data. Every read of variant definitions goes through `kit/data/conditions.ts`.                  | The health page runs the adapter against the fixtures and the live dataset. `pnpm run deploy:studio` stops on red.                          |
| 6   | One number per design.                                                                                            | The registry's type requires the Figma row, letter and Figma link. `pnpm check` fails on a bad row id, a missing link or a repeated letter. |
| 7   | Nothing is deleted.                                                                                               | `pnpm check` fails if an option in `kit/options/registry.lock.json` is gone, or a lineage option has no note.                               |
| 8   | Mocks say so. Everything faked lives in `mocks/`.                                                                 | A mocked value carries a flag and renders a "Mocked" chip. `pnpm check` fails if `mocked()` is called outside `mocks/`.                     |

## How the one-folder check tells a PR's changes from a hand edit

The branch holds many changes outside the folder: every listed PR's. `pnpm check` allows them by
where they came from, not by what they contain.

1. **Our commits** are those on this branch but not on `origin/main` and not on any listed PR's head
   (`update:main` fetches each into `refs/remotes/baseline/pr-N`). A PR's own commits are never ours.
2. **A plain commit of ours** may change only this folder, plus the one lockfile entry for this
   package, unless its patch is a **fixup** listed in `baseline.json` (by patch-id, with its reason).
   Fixups are integration fixes: places where git merges two PRs without a conflict but one undoes
   or breaks the other.
3. **A merge of ours** is merged again by git (`git merge-tree`) from the same two parents. Outside
   the folder, the merge may differ from git's own result only in files git reported as conflicted.
   Anything else slipped into a merge is a hand edit and fails.
4. **Uncommitted changes** outside the folder fail.

What it does not prove: that every PR survived its merges. Git can apply one PR's old history over
another's work without a conflict (the reason for the fixups). Checking that each PR's added lines
are still in the build is the way to catch that; it is not automated here yet.

So merging an unlisted PR fails (its commits are ours and touch core), and so does a merge with an
extra edit in a file that did not conflict. `pnpm check --head <commit>` checks any commit.

## Scripts

| Command                  | What it does                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| `pnpm check`             | The checks above. Run before every commit.                                                  |
| `pnpm test`              | Unit tests for the address, setups, clashes and the data adapter.                           |
| `pnpm run update:main`   | Dry run of the weekly update. `--apply` merges main and the open seam PRs, `--push` pushes. |
| `pnpm run deploy:studio` | Dry run: checks, builds, proves the build, runs health. `--deploy` deploys.                 |

## Folder

```
sanity.config.ts      workspaces, one per project
sanity.cli.ts         app id and host from the environment; works out the build stamp
baseline.json         the open PRs on top of main (the Baseline), and each hook in core
kit/options/          the registry, the address and the setups
kit/picker/           the picker: five shared parts, Focused, Stacked, launcher
kit/data/             the data adapter and its fixtures
kit/stamp/            the build stamp and the health page
kit/lineage/          losing options, by round
projects/<project>/   one folder per project: its rows and its plugin
mocks/                every faked value
datasets/             the datasets the studio owns, their schemas and seeds
scripts/              check, update, deploy
```
