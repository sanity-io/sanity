/* oxlint-disable no-console -- a CLI script: it reports to the terminal */
// The weekly update (rule 1): merge origin/main into this branch, then merge every seam that has an
// open PR, then run the checks and the tests. It merges and never rebases, so the branch history
// keeps every update and nothing is rewritten.
//
//   pnpm run update:main                 dry run: prints what it would do, changes nothing
//   pnpm run update:main --apply         merges locally and runs the checks
//   pnpm run update:main --apply --push  also pushes the branch (needs the user's go)
//
// A seam whose PR has merged is marked "merged" in seams.json (the merge from main already brought
// it in). A merge conflict stops the script with the files named; nothing is resolved for you.

import {execFileSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const FOLDER = dirname(dirname(fileURLToPath(import.meta.url)))
const SEAMS_FILE = join(FOLDER, 'seams.json')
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

interface Seam {
  id: string
  status: string
  pr: string | null
}

function prNumber(pr: string): string {
  return pr.split('/').pop() ?? pr
}

function prState(pr: string): string {
  try {
    return execFileSync(
      'gh',
      ['pr', 'view', prNumber(pr), '--repo', 'sanity-io/sanity', '--json', 'state', '-q', '.state'],
      {
        cwd: FOLDER,
      },
    )
      .toString()
      .trim()
  } catch {
    return 'UNKNOWN'
  }
}

console.log(apply ? 'update: applying' : 'update: dry run (pass --apply to merge)')

if (run('git', ['status', '--porcelain'])) {
  console.error('update: the working tree has changes; commit them first')
  process.exit(1)
}

const branch = run('git', ['rev-parse', '--abbrev-ref', 'HEAD'])
run('git', ['fetch', 'origin', 'main'])
const behind = run('git', ['rev-list', '--count', 'HEAD..origin/main'])
console.log(`update: ${branch} is ${behind} commits behind origin/main`)
run('git', ['merge', '--no-ff', '--no-edit', 'origin/main'], {mutates: true})

const file = JSON.parse(readFileSync(SEAMS_FILE, 'utf8')) as {seams: Seam[]}
const merged: string[] = []
for (const seam of file.seams) {
  if (!seam.pr || seam.status === 'merged') continue
  const state = prState(seam.pr)
  if (state === 'MERGED') {
    seam.status = 'merged'
    merged.push(seam.id)
    continue
  }
  if (state !== 'OPEN') {
    console.log(`  seam ${seam.id}: PR ${seam.pr} is ${state}, not merged in`)
    continue
  }
  const ref = `refs/remotes/seams/${seam.id}`
  run('git', ['fetch', 'origin', `pull/${prNumber(seam.pr)}/head:${ref}`], {mutates: true})
  run('git', ['merge', '--no-ff', '--no-edit', ref], {mutates: true})
}
if (merged.length && apply) {
  writeFileSync(SEAMS_FILE, `${JSON.stringify(file, null, 2)}\n`)
  run(
    'git',
    ['commit', '-m', `chore(dev): seams merged on main: ${merged.join(', ')}`, '--', 'seams.json'],
    {mutates: true},
  )
}

run('tsx', ['scripts/check.mts'])
run('vitest', ['run', '--root', '.'])

if (push) run('git', ['push', 'origin', branch], {mutates: true})
console.log(
  `update: ${apply ? 'done' : 'dry run done'}; main +${behind}, seams merged on main: ${merged.join(', ') || 'none'}${push && apply ? ', pushed' : ', not pushed'}`,
)
