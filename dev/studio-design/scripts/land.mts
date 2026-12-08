/* oxlint-disable no-console -- a CLI script: it reports to the terminal */
// The only way work enters the integration branch, explorations/design-studio on sanity-io/sanity.
// An option, a ported row or a seam is built on its own branch, then landed here as one merge
// commit, so each one can be found, read and reverted on its own.
//
//   pnpm land <branch>           dry run: says what it would do, changes nothing
//   pnpm land <branch> --apply   merges, runs the gates, pushes
//
// The rules it holds:
//   1. Only on explorations/design-studio, with a clean tree, and level with origin (it pulls with
//      --ff-only first, so nobody's pushed work is ever overwritten).
//   2. Merge only: `git merge --no-ff`. Never rebase, never force-push.
//   3. Gates after the merge: check.mts (boundary, registry, lock), the unit tests, the typecheck.
//      If a gate fails, the merge is undone (it was never pushed) and nothing changes.
//   4. Every seam branch baseline.json names (status `local branch`) is pushed first, so it exists
//      on origin for everyone's check. Opening its PR stays a separate decision.
//   5. Then the integration branch is pushed. Deploys run only from that pushed commit.

import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

export const INTEGRATION_BRANCH = 'explorations/design-studio'

const FOLDER = dirname(dirname(fileURLToPath(import.meta.url)))
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const apply = process.argv.includes('--apply')
const branch = args[0]

const git = (...a: string[]) =>
  execFileSync('git', a, {cwd: FOLDER, stdio: ['ignore', 'pipe', 'pipe']})
    .toString()
    .trim()
const sh = (cmd: string, a: string[]) => {
  console.log(`  $ ${cmd} ${a.join(' ')}`)
  execFileSync(cmd, a, {cwd: FOLDER, stdio: 'inherit'})
}
const stop = (message: string): never => {
  console.error(`land: ${message}`)
  process.exit(1)
}

if (!branch) stop('name the branch to land: pnpm land <branch> [--apply]')
if (git('rev-parse', '--abbrev-ref', 'HEAD') !== INTEGRATION_BRANCH)
  stop(`check out ${INTEGRATION_BRANCH} first`)
if (git('status', '--porcelain', '--untracked-files=no'))
  stop('the tree has uncommitted changes; commit them on their own branch and land that')
try {
  git('rev-parse', '--verify', '--quiet', branch)
} catch {
  stop(`no branch ${branch}`)
}

git('fetch', 'origin', INTEGRATION_BRANCH)
const behind = Number(git('rev-list', '--count', `HEAD..origin/${INTEGRATION_BRANCH}`))
const ahead = Number(git('rev-list', '--count', `origin/${INTEGRATION_BRANCH}..HEAD`))
if (ahead > 0 && behind > 0)
  stop(`local and origin have both moved (${ahead} ahead, ${behind} behind); merge origin first`)
const incoming = git('log', '--oneline', `HEAD..${branch}`)
if (!incoming) stop(`${branch} has nothing that is not already landed`)

console.log(`land ${branch} into ${INTEGRATION_BRANCH}${apply ? '' : ' (dry run)'}`)
console.log(incoming.split('\n').map((l) => `  + ${l}`).join('\n'))
if (!apply) {
  console.log('\nRun again with --apply to merge, run the gates and push.')
  process.exit(0)
}

if (behind > 0) sh('git', ['merge', '--ff-only', `origin/${INTEGRATION_BRANCH}`])
const before = git('rev-parse', 'HEAD')
try {
  sh('git', ['merge', '--no-ff', '-m', `Land ${branch} into the design studio`, branch])
} catch {
  sh('git', ['merge', '--abort'])
  stop(`${branch} conflicts with ${INTEGRATION_BRANCH}; merge ${INTEGRATION_BRANCH} into it, resolve there, and land again`)
}

try {
  sh('pnpm', ['run', 'check'])
  sh('pnpm', ['run', 'test'])
  // The typecheck reads core from source, whose theme typings report errors of their own here; the
  // gate is the studio's own files.
  let out = ''
  try {
    out = execFileSync('pnpm', ['exec', 'tsc', '--noEmit', '-p', '.'], {cwd: FOLDER}).toString()
  } catch (error) {
    out = (error as {stdout?: Buffer}).stdout?.toString() ?? ''
  }
  const own = out.split('\n').filter((l) => /error TS/.test(l) && !l.startsWith('../../'))
  if (own.length) {
    console.error(own.join('\n'))
    throw new Error('typecheck')
  }
  console.log('  typecheck: no errors in the studio')
} catch {
  // The merge is ours and unpushed: undo it so the branch stays as it was.
  sh('git', ['reset', '--hard', before])
  stop(`a gate failed; ${INTEGRATION_BRANCH} is back at ${before.slice(0, 10)}. Fix it on ${branch} and land again`)
}

// Every seam baseline.json names on a branch must be on origin, or check.mts fails in other clones.
const listed = (
  JSON.parse(readFileSync(join(FOLDER, 'baseline.json'), 'utf8')) as {
    seams: {status: string; head?: string}[]
  }
).seams.flatMap((s) => (s.status === 'local branch' && s.head ? [s.head] : []))
for (const head of new Set([...listed, ...(branch.startsWith('seam/') ? [branch] : [])]))
  sh('git', ['push', 'origin', `${head}:${head}`])
sh('git', ['push', 'origin', `${INTEGRATION_BRANCH}:${INTEGRATION_BRANCH}`])
console.log(`land: ${branch} is in ${INTEGRATION_BRANCH} at ${git('rev-parse', '--short=10', 'HEAD')}`)
