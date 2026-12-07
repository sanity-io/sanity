/* oxlint-disable no-console -- a CLI script: it reports to the terminal */
// The weekly update (rule 1): merge origin/main into this branch, then every open PR in
// baseline.json's `prs`, in order, then every seam with an open PR. It merges and never rebases,
// so the branch keeps every update and nothing is rewritten.
//
//   pnpm run update:main                 dry run: prints what it would do, changes nothing
//   pnpm run update:main --apply         merges locally and runs the checks
//   pnpm run update:main --apply --push  also pushes the branch (needs the user's go)
//
// A PR that has merged on main is dropped from baseline.json (main already has it). A closed PR
// stops the run. A merge conflict stops the run with the merge left in progress and the files
// named: resolve them, commit the merge, and run the script again; merges already done are
// skipped as "up to date".

import {execFileSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const FOLDER = dirname(dirname(fileURLToPath(import.meta.url)))
const BASELINE_FILE = join(FOLDER, 'baseline.json')
const apply = process.argv.includes('--apply')
const push = process.argv.includes('--push')

function run(cmd: string, args: string[], opts: {mutates?: boolean} = {}): string {
  const line = `${cmd} ${args.join(' ')}`
  if (opts.mutates && !apply) {
    console.log(`  would run: ${line}`)
    return ''
  }
  console.log(`  $ ${line}`)
  return execFileSync(cmd, args, {cwd: FOLDER, stdio: ['ignore', 'pipe', 'inherit']})
    .toString()
    .trim()
}

/** Merges a ref, or stops with the conflicted files listed. */
function merge(ref: string, message: string) {
  if (!apply) {
    console.log(`  would merge ${ref}`)
    return
  }
  try {
    run('git', ['merge', '--no-ff', '-m', message, ref])
  } catch {
    const conflicted = run('git', ['diff', '--name-only', '--diff-filter=U'])
    console.error(
      `update: ${ref} conflicts. Resolve, commit the merge, and run again.\n${conflicted
        .split('\n')
        .map((f) => `  - ${f}`)
        .join('\n')}`,
    )
    process.exit(2)
  }
}

interface Pr {
  number: number
  head: string
  why: string
  status: 'open' | 'merged'
}
interface Seam {
  id: string
  status: string
  pr: string | null
}
interface Baseline {
  prs: Pr[]
  seams: Seam[]
}

function prState(number: string | number): string {
  try {
    return execFileSync(
      'gh',
      [
        'pr',
        'view',
        String(number),
        '--repo',
        'sanity-io/sanity',
        '--json',
        'state',
        '-q',
        '.state',
      ],
      {cwd: FOLDER},
    )
      .toString()
      .trim()
  } catch {
    return 'UNKNOWN'
  }
}

/** Fetches a PR's head into refs/remotes/baseline/pr-N, the ref check.mts reads too. */
function fetchPr(number: string | number): string {
  const ref = `refs/remotes/baseline/pr-${number}`
  execFileSync('git', ['fetch', '--quiet', 'origin', `+pull/${number}/head:${ref}`], {cwd: FOLDER})
  return ref
}

console.log(apply ? 'update: applying' : 'update: dry run (pass --apply to merge)')

if (run('git', ['status', '--porcelain', '--untracked-files=no'])) {
  console.error('update: the working tree has changes; commit or revert them first')
  process.exit(1)
}

const branch = run('git', ['rev-parse', '--abbrev-ref', 'HEAD'])
run('git', ['fetch', '--quiet', 'origin', 'main'])
const behind = run('git', ['rev-list', '--count', 'HEAD..origin/main'])
console.log(`update: ${branch} is ${behind} commits behind origin/main`)
if (behind !== '0') merge('origin/main', 'Merge origin/main into the design studio baseline')

const baseline = JSON.parse(readFileSync(BASELINE_FILE, 'utf8')) as Baseline
const dropped: number[] = []
const mergedNow: number[] = []
for (const pr of baseline.prs) {
  const state = prState(pr.number)
  if (state === 'MERGED') {
    dropped.push(pr.number)
    continue
  }
  if (state !== 'OPEN') {
    console.error(`update: #${pr.number} is ${state}; take it out of baseline.json or reopen it`)
    process.exit(1)
  }
  const ref = fetchPr(pr.number)
  const pending = run('git', ['rev-list', '--count', `HEAD..${ref}`])
  if (pending === '0') {
    console.log(`  #${pr.number} up to date`)
    continue
  }
  merge(ref, `Merge #${pr.number} (${pr.why.replace(/\.$/, '')}) into the design studio baseline`)
  mergedNow.push(pr.number)
}

for (const seam of baseline.seams) {
  if (!seam.pr || seam.status === 'merged') continue
  const number = seam.pr.split('/').pop() ?? seam.pr
  const state = prState(number)
  if (state === 'MERGED') {
    seam.status = 'merged'
    continue
  }
  if (state !== 'OPEN') continue
  const ref = fetchPr(number)
  if (run('git', ['rev-list', '--count', `HEAD..${ref}`]) !== '0') {
    merge(ref, `Merge seam ${seam.id} (#${number}) into the design studio`)
  }
}

if (dropped.length && apply) {
  baseline.prs = baseline.prs.filter((pr) => !dropped.includes(pr.number))
  writeFileSync(BASELINE_FILE, `${JSON.stringify(baseline, null, 2)}\n`)
  run('git', [
    'commit',
    '-m',
    `chore(dev): drop merged PRs from the design studio baseline: ${dropped.map((n) => `#${n}`).join(', ')}`,
    '--',
    'baseline.json',
  ])
}

run('tsx', ['scripts/check.mts'])
run('vitest', ['run', '--root', '.'])

if (push) run('git', ['push', 'origin', branch], {mutates: true})
console.log(
  `update: ${apply ? 'done' : 'dry run done'}; main +${behind}; merged ${mergedNow.map((n) => `#${n}`).join(', ') || 'nothing new'}; dropped ${dropped.map((n) => `#${n}`).join(', ') || 'none'}; ${push && apply ? 'pushed' : 'not pushed'}`,
)
