/* oxlint-disable no-console -- a CLI script: it reports to the terminal */
// The boundary and registry checks. Run before every commit (pnpm check), and by update.mts and
// deploy.mts. Exits 1 and lists every failure when a rule is broken.
//
//   Rule 2, one folder only: nothing outside dev/studio-design/ changes by hand. A change outside
//     the folder is allowed only when it arrives by merging origin/main, a PR listed in
//     baseline.json, or a seam's PR. How the two are told apart:
//       1. "Our" commits are those reachable from HEAD but not from origin/main or any listed PR or
//          seam head (fetched by update.mts into refs/remotes/baseline/pr-N). A PR's own commits
//          are never ours, so they are never checked.
//       2. A non-merge commit of ours may change only the folder, plus the one lockfile hunk that
//          registers this package, unless its patch-id is a fixup listed in baseline.json (an
//          integration fix cherry-picked from the pre-main build, with its reason).
//       3. A merge commit of ours is merged again with `git merge-tree` from its parents. Outside
//          the folder its tree may differ from that automatic result only in files git reported as
//          conflicted. Anything else slipped into a merge is a hand edit and fails.
//       4. Uncommitted changes outside the folder fail (pnpm's local @pnpm/exe lockfile churn only
//          warns).
//       5. A base (baseline.json `base`, e.g. Open Beta Next) is a studio this branch stands on:
//          its commits are not ours. Our merge of it may differ from git's own merge, outside the
//          folder, only where a file was conflicted, now equals the base's file (the base's newer
//          PR heads replace older ones), or belongs to a listed seam (re-applied on top).
//   Rule 3, a hook in core is a PR: every seam an option names is in baseline.json; a seam that
//     lists core files has a PR, or (status `local branch`) a local branch off origin/main that
//     becomes its PR. Deploys refuse local-branch seams until they have a PR.
//   Rule 4, public doors only: no import reaches into packages/ by a relative path, and none
//     reads sanity's source (`sanity/src`, `@sanity/*/src`).
//   Rule 6, one number per design: every row id matches CV-T4.3 (or DS-C13, provisional, for an old
//     studio question Figma has not numbered yet) and every option has a Figma link,
//     a single letter, and a unique letter within its row.
//   Rule 7, nothing is deleted: an option in registry.lock.json that is no longer in the registry
//     fails; to retire one, set its status to lineage with a note. A lineage option has a note.
//   Rule 8, mocks say so: `mocked(` is only called inside mocks/.
//   Rule 9, rollout: kit/rollout/plan.json names real options (a registry option by row and
//     letter, an old option no registry letter holds by component and id), known stages and
//     milestones; every history runs oldest first with the current stage last, has a note on every
//     move back down the ladder, sets a target after the current stage, and reaches GA only when
//     the option is Shipped.
//   Rule 10, tracks come from Figma: every row's track is a track in kit/tracks.ts, which copies
//     the Figma files' page names.
//
// `--update-lock` adds new options to registry.lock.json. It never removes one.

import {execFileSync} from 'node:child_process'
import {readFileSync, readdirSync, statSync, writeFileSync} from 'node:fs'
import {dirname, join, relative} from 'node:path'
import {fileURLToPath} from 'node:url'

import {CATALOG, planOptions} from '../kit/catalog/catalog'
import {FIGMA_ROW_PATTERN} from '../kit/options/define'
import {ROWS} from '../kit/options/registry'
import {PLAN, validatePlan} from '../kit/rollout/plan'
import {isTrackId} from '../kit/tracks'

const FOLDER = dirname(dirname(fileURLToPath(import.meta.url)))
const REPO = execFileSync('git', ['rev-parse', '--show-toplevel'], {cwd: FOLDER}).toString().trim()
const PREFIX = `${relative(REPO, FOLDER)}/`
const LOCK = join(FOLDER, 'kit/options/registry.lock.json')

interface SeamEntry {
  id: string
  status: string
  pr: string | null
  /** For status `local branch`: the local branch the seam is built on, off origin/main, before it has a PR. */
  head?: string
  files: string[]
}
interface PrEntry {
  number: number
  status: string
}
const baseline = JSON.parse(readFileSync(join(FOLDER, 'baseline.json'), 'utf8')) as {
  base?: {name: string; branch: string; head: string}
  prs: PrEntry[]
  fixups: {from: string; patchId: string; why: string}[]
  seams: SeamEntry[]
}
const seams = baseline.seams
const verbose = process.argv.includes('--verbose')
/** `--head <rev>` checks another commit's history instead of HEAD (and skips uncommitted changes). */
const headArg = process.argv.indexOf('--head')
const HEAD = headArg > -1 ? process.argv[headArg + 1] : 'HEAD'

const failures: string[] = []
const fail = (rule: string, message: string) => failures.push(`${rule}: ${message}`)

// Rule 2: the boundary.
const git = (...args: string[]) =>
  execFileSync('git', args, {cwd: REPO, maxBuffer: 256 * 1024 * 1024}).toString()
const outside = (file: string) => file !== '' && !file.startsWith(PREFIX)

function refExists(ref: string): boolean {
  try {
    git('rev-parse', '--verify', '--quiet', ref)
    return true
  } catch {
    return false
  }
}

function boundary() {
  if (!refExists('origin/main')) {
    fail('Rule 2', 'no origin/main to compare with; fetch it first')
    return
  }
  const prNumbers = [
    ...baseline.prs.filter((p) => p.status === 'open').map((p) => String(p.number)),
    ...seams.filter((s) => s.pr && s.status !== 'merged').map((s) => s.pr!.split('/').pop()!),
  ]
  const allowed = ['origin/main']
  // 5. The base this branch stands on: its own commits are not ours.
  let baseCommit: string | null = null
  if (baseline.base) {
    if (refExists(`${baseline.base.head}^{commit}`)) {
      baseCommit = git('rev-parse', `${baseline.base.head}^{commit}`).trim()
      allowed.push(baseCommit)
    } else
      fail(
        'Rule 2',
        `base ${baseline.base.name} head ${baseline.base.head} is not here; fetch ${baseline.base.branch}`,
      )
  }
  const seamFiles = new Set(seams.flatMap((s) => s.files))
  const blob = (rev: string, file: string) => {
    try {
      return git('rev-parse', '--verify', '--quiet', `${rev}:${file}`).trim()
    } catch {
      return 'missing'
    }
  }
  // A seam built on a local branch, before its PR: its own commits are not ours either.
  for (const seam of seams.filter((s) => s.status === 'local branch' && s.head)) {
    // Here, or on origin once land.mts has pushed it.
    const ref = [`refs/heads/${seam.head}`, `refs/remotes/origin/${seam.head}`].find(refExists)
    if (ref) allowed.push(ref)
    else
      fail(
        'Rule 2',
        `seam ${seam.id} names branch ${seam.head}, which is neither local nor fetched from origin`,
      )
  }
  for (const n of prNumbers) {
    const ref = `refs/remotes/baseline/pr-${n}`
    if (refExists(ref)) allowed.push(ref)
    else if (git('log', '--oneline', '-1', '--grep', `^Merge #${n} `, HEAD).trim()) {
      fail(
        'Rule 2',
        `#${n} is merged into this branch but its head is not fetched; run update:main`,
      )
    }
  }

  // 1. Our commits: on HEAD, on none of the allowed heads.
  const ours = git('rev-list', '--parents', HEAD, '--not', ...allowed)
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split(' '))
  let resolvedByHand = 0
  let fixups = 0
  for (const [commit, ...parents] of ours) {
    const short = commit.slice(0, 10)
    if (parents.length === 1) {
      // 2. A plain commit: the folder only, unless its patch is a listed fixup.
      const patchId = execFileSync('git', ['patch-id', '--stable'], {
        cwd: REPO,
        input: git('show', commit),
      })
        .toString()
        .split(' ')[0]
      const fixup = baseline.fixups.find((f) => f.patchId === patchId)
      if (fixup) {
        fixups += 1
        if (verbose) console.log(`  ${short}: listed fixup from ${fixup.from}`)
        continue
      }
      const files = git('diff', '--name-only', parents[0], commit).split('\n').filter(outside)
      for (const file of files) {
        if (file === 'pnpm-lock.yaml' && lockHunkRegistersThisPackage(parents[0], commit)) continue
        fail('Rule 2', `${short} changes ${file} by hand (not a merge of main or a listed PR)`)
      }
      continue
    }
    if (parents.length !== 2) {
      fail('Rule 2', `${short} is an octopus merge; merge one PR at a time`)
      continue
    }
    // 3. A merge: compare with git's own merge of the same parents.
    let out = ''
    try {
      out = git(
        'merge-tree',
        '--write-tree',
        '--name-only',
        '--no-messages',
        parents[0],
        parents[1],
      )
    } catch (error) {
      // Exit 1 means conflicts; the output is still the tree and the conflicted files.
      out = (error as {stdout?: Buffer}).stdout?.toString() ?? ''
    }
    const [autoTree, ...conflicted] = out.split('\n').filter(Boolean)
    const conflictedSet = new Set(conflicted)
    const differs = git('diff', '--name-only', autoTree, commit).split('\n').filter(outside)
    const mergesBase = baseCommit !== null && parents[1] === baseCommit
    for (const file of differs) {
      if (
        mergesBase &&
        (blob(commit, file) === blob(baseCommit!, file) || seamFiles.has(file) || file === 'pnpm-lock.yaml')
      ) {
        if (verbose) console.log(`  ${short}: ${file} taken from the base or a seam`)
        continue
      }
      if (conflictedSet.has(file)) {
        resolvedByHand += 1
        if (verbose) console.log(`  ${short}: ${file} conflicted, resolved in the merge`)
        continue
      }
      fail(
        'Rule 2',
        `merge ${short} changes ${file} beyond git's own merge of its parents (a hand edit)`,
      )
    }
  }

  // 4. Uncommitted changes.
  const working =
    HEAD !== 'HEAD'
      ? []
      : [
          ...git('diff', '--name-only', 'HEAD').split('\n'),
          ...git('ls-files', '--others', '--exclude-standard').split('\n'),
        ].filter(outside)
  for (const file of new Set(working)) {
    if (file === 'pnpm-lock.yaml' && lockChurnIsLocalPnpmOnly()) continue
    fail('Rule 2', `${file} is changed outside ${PREFIX} and not committed`)
  }

  const plain = ours.filter((c) => c.length === 2).length
  console.log(
    `check: ${ours.length} commits of ours (${plain} plain, of them ${fixups} listed fixups; ${ours.length - plain} merges) on top of main and ${allowed.length - 1} listed PR heads; ${resolvedByHand} conflicted files resolved in merges`,
  )
}

/** The one lockfile change of ours: a single added hunk that registers this package. */
function lockHunkRegistersThisPackage(from: string, to: string): boolean {
  const diff = git('diff', from, to, '--', 'pnpm-lock.yaml')
  const removed = diff.split('\n').filter((l) => l.startsWith('-') && !l.startsWith('---'))
  const hunks = diff.split(/^@@/m).slice(1)
  return (
    removed.length === 0 && hunks.length === 1 && hunks[0].includes(`  ${PREFIX.slice(0, -1)}:`)
  )
}

/** pnpm on some machines adds its own `@pnpm/exe` entry on every run: warn, never commit it. */
function lockChurnIsLocalPnpmOnly(): boolean {
  const lines = git('diff', 'HEAD', '--', 'pnpm-lock.yaml')
    .split('\n')
    .filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l))
  const ok = lines.every((l) =>
    /@pnpm\/exe|specifier: 12\.|version: 12\.|resolution: \{integrity|engines: \{node|hasBin: true|optionalDependencies:|^[+-]\s*$/.test(
      l,
    ),
  )
  if (ok)
    console.warn('check: pnpm-lock.yaml has local @pnpm/exe churn; revert it before committing')
  return ok
}

// Rule 4 and rule 8: imports and mocks, read from every source file in the folder.
function sources(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    if (['node_modules', 'dist', '.sanity'].includes(name)) continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) out.push(...sources(path))
    else if (/\.(m?ts|tsx)$/.test(name)) out.push(path)
  }
  return out
}

function imports() {
  const importRe = /(?:from\s+|import\s*\(\s*|require\s*\(\s*)['"]([^'"]+)['"]/g
  for (const file of sources(FOLDER)) {
    const rel = relative(FOLDER, file)
    const text = readFileSync(file, 'utf8')
    for (const [, spec] of text.matchAll(importRe)) {
      if (spec.startsWith('.')) {
        const target = relative(REPO, join(dirname(file), spec))
        if (!target.startsWith(PREFIX)) fail('Rule 4', `${rel} imports ${spec}, outside the folder`)
      }
      if (/(^|\/)(sanity|@sanity\/[^/]+)\/src(\/|$)/.test(spec) || spec.includes('packages/')) {
        fail('Rule 4', `${rel} imports ${spec}: use sanity's public or documented internal entries`)
      }
    }
    if (!rel.startsWith('mocks/') && rel !== 'scripts/check.mts' && /\bmocked\(/.test(text)) {
      fail('Rule 8', `${rel} calls mocked(); every mock lives in mocks/`)
    }
  }
}

// Rules 3, 6 and 7: the registry.
function registry() {
  const seamIds = new Set(seams.map((s) => s.id))
  for (const seam of seams) {
    if (seam.files.length && !seam.pr && !(seam.status === 'local branch' && seam.head))
      fail('Rule 3', `seam ${seam.id} lists core files but has no PR or local branch`)
  }
  const seenRows = new Set<string>()
  for (const row of ROWS) {
    if (!FIGMA_ROW_PATTERN.test(row.row))
      fail('Rule 6', `row "${row.row}" is not a Figma row id like CV-T4.3`)
    if (seenRows.has(row.row)) fail('Rule 6', `row ${row.row} is defined twice`)
    seenRows.add(row.row)
    const letters = new Set<string>()
    for (const option of row.options) {
      const id = `${option.row} ${option.letter}`
      if (!/^[A-Z]$/.test(option.letter)) fail('Rule 6', `${id}: the letter must be one capital`)
      if (letters.has(option.letter)) fail('Rule 6', `${id}: letter used twice in the row`)
      letters.add(option.letter)
      if (!option.links?.figma?.startsWith('https://')) fail('Rule 6', `${id}: no Figma link`)
      if (option.row !== row.row || option.project !== row.project)
        fail('Rule 6', `${id}: row or project differs from its row`)
      for (const seam of option.seams) {
        if (!seamIds.has(seam))
          fail('Rule 3', `${id} needs seam "${seam}", which is not in baseline.json`)
      }
      if (
        option.status === 'lineage' &&
        !(option.lineage?.round && option.lineage.won && option.lineage.why)
      ) {
        fail('Rule 7', `${id} is lineage without a note (round, what won, why)`)
      }
    }
  }
}

function lock(update: boolean) {
  const current = ROWS.flatMap((r) => r.options.map((o) => `${o.row} ${o.letter}`)).sort()
  let locked: string[] = []
  try {
    locked = JSON.parse(readFileSync(LOCK, 'utf8'))
  } catch {
    locked = []
  }
  // The lock itself may not lose entries either: compare with the committed copy.
  try {
    const committed: string[] = JSON.parse(
      execFileSync('git', ['show', `HEAD:${PREFIX}kit/options/registry.lock.json`], {
        cwd: REPO,
        stdio: ['ignore', 'pipe', 'ignore'],
      }).toString(),
    )
    for (const id of committed)
      if (!locked.includes(id)) fail('Rule 7', `${id} was removed from registry.lock.json`)
  } catch {
    // No committed lock yet.
  }
  for (const id of locked) {
    if (!current.includes(id))
      fail('Rule 7', `option ${id} was removed; mark it lineage with a note instead`)
  }
  if (update) {
    const next = [...new Set([...locked, ...current])].sort()
    writeFileSync(LOCK, `${JSON.stringify(next, null, 2)}\n`)
    console.log(`registry.lock.json: ${next.length} options`)
  } else {
    for (const id of current)
      if (!locked.includes(id)) fail('Lock', `${id} is new; run pnpm check --update-lock`)
  }
}

// Rule 9: rollout.
function rollout() {
  for (const problem of validatePlan(PLAN, planOptions(CATALOG)))
    fail('Rule 9', `kit/rollout/plan.json ${problem}`)
}

// Rule 10: tracks come from Figma.
function tracks() {
  for (const row of CATALOG)
    if (row.track !== undefined && !isTrackId(row.track))
      fail('Rule 10', `${row.tag}: track "${String(row.track)}" is not in kit/tracks.ts`)
}

const update = process.argv.includes('--update-lock')
boundary()
rollout()
tracks()
imports()
registry()
lock(update)

if (failures.length) {
  console.error(`check: ${failures.length} failed\n${failures.map((f) => `  - ${f}`).join('\n')}`)
  process.exit(1)
}
console.log(
  `check: passed (${ROWS.length} rows, ${ROWS.reduce((n, r) => n + r.options.length, 0)} options, ${seams.length} seams)`,
)
