/**
 * Regenerates `vendor/ui5`, the copy of `@sanity/ui` v5 the `ui5` imports resolve to, or with
 * `--check` verifies that it matches what `sanity-ui vendor` generates.
 *
 * The copy is scoped to the element `StudioProvider` renders (`scopeProps` from `ui5/scope`), so
 * its tokens and rules cannot leak into a host page or clash with another copy of v5 on it.
 * Regenerate it to change the version or the options, never edit it by hand.
 */
import {spawnSync} from 'node:child_process'
import {cpSync, existsSync, mkdtempSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'

// `sanity-ui vendor` is unreleased: this is the preview build of sanity-io/ui#3519
const CLI = 'https://pkg.pr.new/@sanity/ui@ac337fd'
const OUT = 'vendor/ui5'

const root = path.resolve(import.meta.dirname, '..')

function vendor(args: string[], cwd: string): number {
  const result = spawnSync('pnpm', ['dlx', CLI, 'vendor', ...args], {cwd, stdio: 'inherit'})
  return result.status ?? 1
}

function git(args: string[]): string[] {
  const result = spawnSync('git', args, {cwd: root, encoding: 'utf8'})
  if (result.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${result.stderr}`)
  return result.stdout.split('\n').filter(Boolean)
}

if (process.argv.includes('--check')) {
  // pnpm installs the workspace package's dependencies into `vendor/ui5/node_modules`, which
  // `vendor --check` would report as files that are not part of the copy, so it checks the files
  // git sees (tracked and untracked, not ignored) in a folder of their own
  const files = git(['ls-files', '--cached', '--others', '--exclude-standard', OUT])
  const checkRoot = mkdtempSync(path.join(tmpdir(), 'vendor-ui5-'))
  try {
    for (const file of files) {
      // A tracked file deleted from the working tree is left for `vendor --check` to report
      if (existsSync(path.join(root, file))) {
        cpSync(path.join(root, file), path.join(checkRoot, file))
      }
    }
    process.exitCode = vendor(['--check', '--out', OUT], checkRoot)
  } finally {
    rmSync(checkRoot, {recursive: true, force: true})
  }
} else {
  const manifest = JSON.parse(
    readFileSync(path.join(root, OUT, 'sanity-ui-vendor.json'), 'utf8'),
  ) as {scope: string; prefix: string | null}
  const options = ['--out', OUT, '--scope', manifest.scope]
  if (manifest.prefix) options.push('--prefix', manifest.prefix)
  process.exitCode = vendor(options, root)
}
