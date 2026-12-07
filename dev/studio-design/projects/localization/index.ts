// The Localization workspace: Variants GA, E0 and up. Its plugin carries the options that run on
// main; rows that need a seam show "Needs seam" in the picker until the seam PR is in the build.

import {definePlugin, type PluginOptions, type WorkspaceOptions} from 'sanity'
import {structureTool} from 'sanity/structure'

import {designKit} from '../../kit'
import {PROJECT_ID, STOPGAP_DATASET} from '../../kit/workspaces'
import {nordicBooksTypes} from '../../datasets/nordic-books/schema'
import {baseNameBundle} from './baseName'

export const localizationPlugin = definePlugin({
  name: 'studio-design/localization',
  i18n: {bundles: [baseNameBundle]},
})

/** `projectPlugins`: every project's plugin, so the Stacked view can show projects together; each layer switch decides what renders. */
export function localizationWorkspace(projectPlugins: PluginOptions[]): WorkspaceOptions {
  return {
    name: 'localization',
    title: 'Localization',
    basePath: '/localization',
    projectId: PROJECT_ID,
    // ds-nordic-books once it is seeded (datasets/nordic-books/seed.mts); read-only stopgap until then.
    dataset: process.env.SANITY_STUDIO_DATASET_LOCALIZATION || STOPGAP_DATASET,
    schema: {types: nordicBooksTypes},
    beta: {variants: {enabled: true}},
    plugins: [structureTool(), ...projectPlugins, designKit()],
  }
}
