/* oxlint-disable no-console -- a CLI script: it reports to the terminal */
// The boundary and registry checks. Run before every commit (pnpm check), and by update.mts and
// deploy.mts. Exits 1 and lists every failure when a rule is broken.
//
//   Rule 2, one folder only: the diff against origin/main touches nothing outside dev/studio-design/,
//     except pnpm-lock.yaml's entry for this package and the files a seam with a PR lists.
//   Rule 3, a hook in core is a PR: every seam an option names is in seams.json; a seam that lists
//     core files has a PR.
//   Rule 4, public doors only: no import reaches into packages/ by a relative path, and none
//     reads sanity's source (`sanity/src`, `@sanity/*/src`).
//   Rule 6, one number per design: every row id matches CV-T4.3 and every option has a Figma link,
//     a single letter, and a unique letter within its row.
//   Rule 7, nothing is deleted: an option in registry.lock.json that is no longer in the registry
//     fails; to retire one, set its status to lineage with a note. A lineage option has a note.
//   Rule 8, mocks say so: `mocked(` is only called inside mocks/.
//
// `--update-lock` adds new options to registry.lock.json. It never removes one.

import {execFileSync} from 'node:child_process'
import {readFileSync, readdirSync, statSync, writeFileSync} from 'node:fs'
import {dirname, join, relative} from 'node:path'
import {fileURLToPath} from 'node:url'

import {FIGMA_ROW_PATTERN} from '../kit/options/define'
import {ROWS} from '../kit/options/registry'

const FOLDER = dirname(dirname(fileURLToPath(import.meta.url)))
const REPO = execFileSync('git', ['rev-parse', '--show-toplevel'], {cwd: FOLDER}).toString().trim()
const PREFIX = `${relative(REPO, FOLDER)}/`
const LOCK = join(FOLDER, 'kit/options/registry.lock.json')

interface SeamEntry {
  id: string
  status: string
  pr: string | null
  files: string[]
}
const seams: SeamEntry[] = JSON.parse(readFileSync(join(FOLDER, 'seams.json'), 'utf8')).seams

const failures: string[] = []
const fail = (rule: string, message: string) => failures.push(`${rule}: ${message}`)

// Rule 2: the boundary.
function boundary() {
  let base = ''
  try {
    base = execFileSync('git', ['merge-base', 'HEAD', 'origin/main'], {cwd: REPO}).toString().trim()
  } catch {
    fail('Rule 2', 'no origin/main to compare with; fetch it first')
    return
  }
  const changed = new Set(
    [
      execFileSync('git', ['diff', '--name-only', base], {cwd: REPO}).toString(),
      execFileSync('git', ['ls-files', '--others', '--exclude-standard'], {cwd: REPO}).toString(),
    ]
      .join('\n')
      .split('\n')
      .filter(Boolean),
  )
  const seamFiles = new Set(seams.filter((s) => s.pr).flatMap((s) => s.files))
  for (const file of changed) {
    if (file.startsWith(PREFIX)) continue
    if (seamFiles.has(file)) continue
    if (file === 'pnpm-lock.yaml' && lockfileIsAllowed(base)) continue
    fail('Rule 2', `${file} is outside ${PREFIX} and is not a file of a seam with a PR`)
  }
}

const lockDiff = (...range: string[]) =>
  execFileSync('git', ['diff', ...range, '--', 'pnpm-lock.yaml'], {cwd: REPO}).toString()

/**
 * Committed: the lockfile may change only to register this package (nothing removed, one hunk,
 * naming it). Uncommitted: pnpm on some machines adds its own `@pnpm/exe` entry on every run; that
 * is a warning to revert, not a failure, as long as it stays out of a commit.
 */
function lockfileIsAllowed(base: string): boolean {
  const committed = lockDiff(base, 'HEAD')
  if (committed) {
    const removed = committed.split('\n').filter((l) => l.startsWith('-') && !l.startsWith('---'))
    const hunks = committed.split(/^@@/m).slice(1)
    const onlyThisPackage =
      removed.length === 0 && hunks.length === 1 && hunks[0].includes(`  ${PREFIX.slice(0, -1)}:`)
    if (!onlyThisPackage) return false
  }
  const working = lockDiff('HEAD')
  if (!working) return true
  const added = working.split('\n').filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l))
  if (
    added.every((l) =>
      /@pnpm\/exe|specifier: 12\.|version: 12\.|resolution: \{integrity|engines: \{node|hasBin: true|optionalDependencies:|^[+-]\s*$/.test(
        l,
      ),
    )
  ) {
    console.warn(
      'check: pnpm-lock.yaml has local @pnpm/exe churn; revert it with git checkout -- pnpm-lock.yaml before committing',
    )
    return true
  }
  return false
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
    if (seam.files.length && !seam.pr)
      fail('Rule 3', `seam ${seam.id} lists core files but has no PR`)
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
          fail('Rule 3', `${id} needs seam "${seam}", which is not in seams.json`)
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

const update = process.argv.includes('--update-lock')
boundary()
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
