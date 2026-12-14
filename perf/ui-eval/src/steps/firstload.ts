import fs from 'node:fs'
import path from 'node:path'

import {buildPackages, buildSanityBundle} from '../builds'
import {REPO_ROOT} from '../config'
import {runCommand} from '../exec'
import {walkStaticClosure} from '../perf/closure'
import {formatBytes, writeJson} from '../util'
import {type Step} from './types'

const TESTS = ['first-load.test.mjs', 'shell-load.test.mjs'] as const

/**
 * What the login page costs: the static import closure of the CDN build's `sanity` entry, which
 * an auto-updating studio downloads before the login screen renders, plus the two guard tests.
 */
export const firstloadStep: Step = async (context) => {
  if (!context.noBuild) {
    await buildPackages(context)
    await buildSanityBundle(context)
  }
  const entry = path.join(REPO_ROOT, 'packages/sanity/dist/index.mjs')
  if (!context.dryRun && !fs.existsSync(entry)) {
    throw new Error(`no ${path.relative(REPO_ROOT, entry)}: run pnpm --filter sanity build:bundle`)
  }
  const closure = context.dryRun ? null : walkStaticClosure(entry)

  const tests: Record<string, {passed: boolean; durationMs: number; tail?: string[]}> = {}
  for (const test of TESTS) {
    const result = await runCommand(
      ['node', '--import', './test/mock-browser-env.mjs', '--test', `test/${test}`],
      {
        cwd: path.join(REPO_ROOT, 'packages/@repo/test-exports'),
        heavy: true,
        logFile: path.join(
          context.outDir,
          'logs',
          `firstload-${test.replace('.test.mjs', '')}.log`,
        ),
        dryRun: context.dryRun,
      },
    )
    tests[test] = {
      passed: result.code === 0,
      durationMs: result.durationMs,
      ...(result.code === 0 ? {} : {tail: result.tail.slice(-20)}),
    }
  }

  const summary = {
    entry: 'packages/sanity/dist/index.mjs',
    closure: closure?.totals ?? null,
    externals: closure?.externals.length ?? null,
    largest: closure?.files.slice(0, 5).map(({file, raw}) => ({file, raw})) ?? [],
    tests: Object.fromEntries(Object.entries(tests).map(([name, value]) => [name, value.passed])),
  }
  writeJson(path.join(context.outDir, 'firstload', 'closure.json'), closure)
  writeJson(path.join(context.outDir, 'firstload', 'summary.json'), {...summary, tests})
  if (context.dryRun || !closure) return {status: 'skipped', summary, notes: ['dry run']}
  const failed = Object.entries(tests).filter(([, value]) => !value.passed)
  return {
    status: failed.length > 0 ? 'failed' : 'ok',
    summary,
    notes: [
      `static closure of dist/index.mjs: ${closure.totals.files} files, ${formatBytes(closure.totals.raw)} raw, ${formatBytes(closure.totals.gzip)} gzip, ${formatBytes(closure.totals.brotli)} brotli, ${closure.totals.sourceModules ?? '?'} source modules, ${closure.externals.length} externals`,
      ...Object.entries(tests).map(
        ([name, value]) =>
          `${name}: ${value.passed ? 'pass' : 'FAIL'} (${Math.round(value.durationMs / 1000)} s)`,
      ),
    ],
  }
}
