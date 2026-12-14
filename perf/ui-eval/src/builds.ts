import path from 'node:path'

import {REPO_ROOT} from './config'
import {type CommandResult, runCommand} from './exec'
import {type RunContext} from './steps/types'

const memo = new Map<string, Promise<CommandResult>>()

function heavy(context: RunContext, key: string, args: string[], logName: string) {
  let pending = memo.get(key)
  if (!pending) {
    pending = runCommand(args, {
      cwd: REPO_ROOT,
      heavy: true,
      logFile: path.join(context.outDir, 'logs', `${logName}.log`),
      dryRun: context.dryRun,
    }).then((result) => {
      if (result.code !== 0) {
        throw new Error(
          `${result.command} exited ${result.code}:\n${result.tail.slice(-15).join('\n')}`,
        )
      }
      return result
    })
    memo.set(key, pending)
  }
  return pending
}

/** Every publishable package, the way AGENTS.md builds them when turbo cannot run in the VM. */
export function buildPackages(context: RunContext) {
  return heavy(
    context,
    'packages',
    ['pnpm', '-r', '--filter=./packages/*', '--filter=./packages/@sanity/*', 'run', 'build'],
    'build-packages',
  )
}

/** Only `sanity` (`lib/`), timed and memory-sampled by the build step. */
export function buildSanityLib(context: RunContext) {
  return heavy(
    context,
    'sanity-lib',
    ['pnpm', '--filter', 'sanity', 'run', 'build'],
    'build-sanity',
  )
}

/** The CDN build (`packages/sanity/dist`) that auto-updating studios load. */
export function buildSanityBundle(context: RunContext) {
  return heavy(
    context,
    'sanity-bundle',
    ['pnpm', '--filter', 'sanity', 'run', 'build:bundle'],
    'build-sanity-bundle',
  )
}

/** The bench experiment studio (`perf/bench/dist`). Needs the packages built. */
export function buildBench(context: RunContext) {
  return heavy(context, 'bench', ['pnpm', '--filter', 'bench', 'run', 'build'], 'build-bench')
}

/** The bench self-test reference (`perf/bench/.reference/dist`), same code, reference-side config. */
export function buildBenchReferenceConfig(context: RunContext) {
  return heavy(
    context,
    'bench-reference-config',
    ['pnpm', '--filter', 'bench', 'run', 'build:reference-config'],
    'build-bench-reference-config',
  )
}

/** The test studio's production build (`dev/test-studio/dist`), without the schema deploy. */
export function buildTestStudio(context: RunContext) {
  return heavy(
    context,
    'test-studio',
    ['pnpm', '--filter', 'sanity-test-studio', 'run', 'sanity:build'],
    'build-test-studio',
  )
}
