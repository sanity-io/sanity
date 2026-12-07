// The app id and the studio host come from the environment and are never written here: an app id
// overrides the address you name, which was one of the old studio's deploy traps.
//   SANITY_STUDIO_DESIGN_APP_ID   the deployed studio's app id
//   SANITY_STUDIO_DESIGN_HOST     the studio host name, used only when there is no app id
// The build stamp's facts are worked out from git here, once, and handed to the browser.

import {execSync} from 'node:child_process'

import {studioPandaCss} from '@repo/pandacss/vite'
import {defineCliConfig} from 'sanity/cli'
import {defaultClientConditions, mergeConfig, type UserConfig} from 'vite'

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
  }
}

const appId = process.env.SANITY_STUDIO_DESIGN_APP_ID
const studioHost = process.env.SANITY_STUDIO_DESIGN_HOST

export default defineCliConfig({
  api: {projectId: PROJECT_ID, dataset: STOPGAP_DATASET},
  ...(appId ? {deployment: {appId}} : {}),
  ...(!appId && studioHost ? {studioHost} : {}),
  reactCompiler: {
    // React Compiler on `oxc-transform-react` (no babel), see dev/test-studio/sanity.cli.ts
    transform: 'oxc',
    target: '19',
    sources: ['/sanity/src/', '/dev/studio-design/'],
  },
  vite(viteConfig: UserConfig, {command, mode}): UserConfig {
    const nextConfig = mergeConfig(viteConfig, {
      plugins: command === 'serve' ? studioPandaCss() : [],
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
