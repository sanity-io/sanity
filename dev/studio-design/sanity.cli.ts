// The app id comes from the environment and is never written here: an app id overrides the address
// you name, which was one of the old studio's deploy traps. `studioHost` is deprecated on main in
// favour of the app id, so the host name is chosen when the app is created, not in this file.
//   SANITY_STUDIO_DESIGN_APP_ID   the deployed studio's app id (no default)
// The build stamp's facts are worked out from git here, once, and handed to the browser.

import {execSync} from 'node:child_process'

import {studioPandaCss} from '@repo/pandacss/vite'
import {defineCliConfig} from 'sanity/cli'
import {defaultClientConditions, mergeConfig, type UserConfig} from 'vite'

import baseline from './baseline.json'
import deployment from './deployment.json'
import {rolloutPlanPlugin} from './kit/rollout/vitePlugin'
import {type StampInfo} from './kit/stamp/stampInfo'
import {PROJECT_ID, STOPGAP_DATASET} from './kit/workspaces'

function git(args: string): string {
  try {
    return execSync(`git ${args}`, {cwd: process.cwd(), stdio: ['ignore', 'pipe', 'ignore']})
      .toString()
      .trim()
  } catch {
    return ''
  }
}

function stamp(): StampInfo {
  const base = git('merge-base HEAD origin/main') || git('rev-parse HEAD')
  const head = git('rev-parse --short HEAD') || 'unknown'
  return {
    mainCommit: base.slice(0, 10) || 'unknown',
    mainDate: git(`show -s --format=%cI ${base}`) || new Date(0).toISOString(),
    head,
    branch: git('rev-parse --abbrev-ref HEAD') || 'unknown',
    builtAt: new Date().toISOString(),
    proof: `studio-design-proof-${head}`,
    dirty: git('status --porcelain -- .') !== '',
    // A listed PR counts only when its fetched head is an ancestor of HEAD: the stamp says what the
    // build holds, not what the list hopes for.
    // Set by scripts/deploy.mts for the build it deploys; empty for local builds.
    deployedAt: process.env.STUDIO_DESIGN_DEPLOYED_AT || null,
    prs: baseline.prs
      .filter((pr) => pr.status === 'open')
      .map((pr) => pr.number)
      .filter(
        (n) =>
          git(`merge-base --is-ancestor refs/remotes/baseline/pr-${n} HEAD && echo yes`) === 'yes',
      ),
    // The studio this build stands on, when its head is really in the build.
    ...(baseline.base &&
    git(`merge-base --is-ancestor ${baseline.base.head} HEAD && echo yes`) === 'yes'
      ? {base: {name: baseline.base.name, head: baseline.base.head}}
      : {}),
  }
}

const appId = process.env.SANITY_STUDIO_DESIGN_APP_ID || deployment.appId || undefined

export default defineCliConfig({
  api: {projectId: PROJECT_ID, dataset: STOPGAP_DATASET},
  // The design studio is pinned to the sanity build it was proven with: no auto updates.
  deployment: {autoUpdates: false, ...(appId ? {appId} : {})},
  reactCompiler: {
    // React Compiler on `oxc-transform-react` (no babel), see dev/test-studio/sanity.cli.ts
    transform: 'oxc',
    target: '19',
    sources: ['/sanity/src/', '/dev/studio-design/'],
  },
  vite(viteConfig: UserConfig, {command, mode}): UserConfig {
    const nextConfig = mergeConfig(viteConfig, {
      plugins: command === 'serve' ? [studioPandaCss(), rolloutPlanPlugin()] : [],
      // Duplicated context providers otherwise, see dev/test-studio/sanity.cli.ts
      optimizeDeps: {exclude: ['sanity']},
      define: {__STUDIO_DESIGN_STAMP__: JSON.stringify(stamp())},
    } satisfies UserConfig)
    if (mode !== 'production' && command === 'serve') {
      return mergeConfig(nextConfig, {
        resolve: {conditions: ['monorepo', ...defaultClientConditions]},
      } satisfies UserConfig)
    }
    return nextConfig
  },
})
