import {viteCssModules} from '@repo/css-modules-kit'
import {studioPandaCss} from '@repo/pandacss/vite'
import {defineCliConfig} from 'sanity/cli'
import {defaultClientConditions, mergeConfig} from 'vite'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'ppsg7ml5'
const dataset =
  process.env.SANITY_STUDIO_DATASET ||
  (process.env.SANITY_STUDIO_REVIEW_KIND === 'v7' ? 'v7-ux-review' : 'variants-2-0')

// Same monorepo setup as dev/test-studio/sanity.cli.ts: resolve workspace sources via the
// `monorepo` condition so edits under packages/sanity/src hot-reload.
export default defineCliConfig({
  api: {projectId, dataset},
  // REVIEW_DEPLOY=1 deploys to the separate frozen review studio (variants-open-beta-review.sanity.studio)
  // and never overwrites the frozen variants-handoff studio that engineers reference.
  // SANITY_STUDIO_REVIEW_KIND=v7 with REVIEW_DEPLOY=1 deploys Studio v7 UX Review (studio-v7-ux-review.sanity.studio).
  // REVIEW_DEPLOY=next deploys the next review studio (variants-open-beta-next.sanity.studio): this build, from 9 Dec on.
  // variants-open-beta-review keeps the 2 Dec build that the test plan links to.
  // REVIEW_DEPLOY=tooling deploys the Variants tooling studio (variants-tooling.sanity.studio, 10 Dec): the
  // Localization and Personalization tools, built on Open Beta Next. Build it with SANITY_STUDIO_TOOLING=1.
  deployment: process.env.REVIEW_DEPLOY
    ? process.env.REVIEW_DEPLOY === 'tooling'
      ? {appId: 'txurbw4qe1e78uoq9ulranum', autoUpdates: false}
      : process.env.REVIEW_DEPLOY === 'next'
        ? {appId: 'd9yamof2upi0kcgl9ng26dfc', autoUpdates: false}
        : process.env.SANITY_STUDIO_REVIEW_KIND === 'v7'
          ? {appId: 'nwnh4iv4emmhxp97hnog7njq', autoUpdates: false}
          : {appId: 'cliqa8w9wb51jkhh40brwfzw', autoUpdates: false}
    : {appId: 'tf6sfb2f5tuw6jtt3qysvelr'},
  reactStrictMode: true,
  unstable_bundledDev: false,
  reactCompiler: {
    transform: 'oxc',
    target: '19',
    sources: ['dev/variants-handoff-studio', '/sanity/src/'],
  },
  async vite(viteConfig, {command, mode}) {
    const nextConfig = mergeConfig(viteConfig, {
      // Its own optimized-deps cache: node_modules is shared with test-studio (:3336), whose restarts
      // would otherwise rewrite the chunks this server's open pages point at.
      cacheDir: '.vite-cache',
      // `sanity dev` resolves `sanity` to its sources, so its Panda CSS `.css.ts` modules are built here (as dev/test-studio does).
      plugins: command === 'serve' ? studioPandaCss() : [],
      optimizeDeps: {exclude: ['sanity']},
    })
    if (mode !== 'production' && command === 'serve') {
      return mergeConfig(nextConfig, {
        resolve: {conditions: ['monorepo', ...defaultClientConditions]},
        css: viteCssModules,
      })
    }
    return nextConfig
  },
})
