import {execFile, spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
import {readFile, rm, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {promisify} from 'node:util'

import {MODULES_HOST} from './release'
import {renderStudioConfig, type StudioConfigOptions} from './studioConfig'

const execFileAsync = promisify(execFile)

const STUDIO_DIR = 'dev/starter-studio'
const STUDIO_PACKAGE = 'sanity-starter-studio'

export interface BuiltVersion {
  /** Directory of the production build, ready to be served statically. */
  distDir: string
  sanityVersion: string
  sha: string
}

export interface PrepareVersionOptions {
  studio: StudioConfigOptions
  /** Reuse a previous build in the work directory instead of building again. */
  reuse: boolean
  repoRoot: string
  sha: string
  /** The published `sanity` version the studio's import map points at. */
  version: string
  workDir: string
}

async function git(repoRoot: string, args: string[]): Promise<string> {
  const {stdout} = await execFileAsync('git', args, {cwd: repoRoot})
  return stdout.trim()
}

export async function resolveSha(repoRoot: string, ref: string): Promise<string> {
  // A branch name means the remote one: a local branch of the same name may be stale.
  const candidates = ref === 'HEAD' ? [ref] : [`refs/remotes/origin/${ref}`, ref]
  for (const candidate of candidates) {
    try {
      // oxlint-disable-next-line no-await-in-loop -- candidates are tried in order
      return await git(repoRoot, ['rev-parse', '--verify', `${candidate}^{commit}`])
    } catch {
      // try the next candidate
    }
  }
  throw new Error(`Cannot resolve git ref "${ref}". Fetch it first (git fetch origin ${ref}).`)
}

function run(
  command: string,
  args: string[],
  cwd: string,
  env: NodeJS.ProcessEnv = process.env,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {cwd, env, stdio: 'inherit'})
    child.on('error', reject)
    child.on('exit', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`${command} ${args.join(' ')} exited with ${code}`)),
    )
  })
}

/** The import map entry `sanity build` writes for an auto-updating studio pinned to `version`. */
function moduleUrlPrefix(version: string): string {
  return `${MODULES_HOST}/v1/modules/sanity/default/${encodeURIComponent(`^${version}`)}/`
}

/**
 * Checks `sha` out into its own git worktree and builds the comparison studio from it in
 * production mode with auto updates, pinned to `version`: the workspace `sanity` package is given
 * that version before `sanity build` writes the import map, so the CDN serves the release built
 * from this commit instead of whatever the checkout's `package.json` says.
 */
export async function prepareVersion(options: PrepareVersionOptions): Promise<BuiltVersion> {
  const {repoRoot, reuse, sha, studio, version, workDir} = options
  const checkout = path.join(workDir, sha.slice(0, 12))
  const studioDir = path.join(checkout, STUDIO_DIR)
  const distDir = path.join(studioDir, 'dist')
  const indexHtml = path.join(distDir, 'index.html')
  const isPinned = async () =>
    existsSync(indexHtml) && (await readFile(indexHtml, 'utf8')).includes(moduleUrlPrefix(version))

  if (!(reuse && (await isPinned()))) {
    if (existsSync(checkout)) {
      await git(repoRoot, ['worktree', 'remove', '--force', checkout])
      await rm(checkout, {force: true, recursive: true})
    }
    await git(repoRoot, ['worktree', 'add', '--detach', checkout, sha])

    const {cli, config} = renderStudioConfig(studio)
    await writeFile(path.join(studioDir, 'sanity.cli.ts'), cli)
    await writeFile(path.join(studioDir, 'sanity.config.ts'), config)

    await run('pnpm', ['install', '--frozen-lockfile'], checkout)
    // `name^...` builds the studio's workspace dependencies, in topological order: `sanity build`
    // loads the CLI from the built `sanity` package.
    await run('pnpm', ['--filter', `${STUDIO_PACKAGE}^...`, 'run', 'build'], checkout)

    const manifestPath = path.join(checkout, 'packages/sanity/package.json')
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as {version: string}
    await writeFile(manifestPath, `${JSON.stringify({...manifest, version}, null, 2)}\n`)
    // Staging makes the CLI write the staging module CDN into the import map; `--yes` keeps a
    // newer release on the CDN from stopping the build at a prompt.
    await run('pnpm', ['exec', 'sanity', 'build', '--yes'], studioDir, {
      ...process.env,
      SANITY_INTERNAL_ENV: 'staging',
    })
    if (!(await isPinned())) {
      throw new Error(
        `The build of ${sha} does not load sanity@^${version} from ${MODULES_HOST}: auto updates were turned off.`,
      )
    }
  }

  return {distDir, sanityVersion: version, sha}
}
