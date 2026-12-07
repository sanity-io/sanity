// The Personalization workspace: Variants GA, E1 and up. Every ported row here needs a seam in core
// first, so the plugin has no option code yet: the picker shows each as "Needs seam" with its slot.

import {definePlugin, type PluginOptions, type WorkspaceOptions} from 'sanity'
import {structureTool} from 'sanity/structure'

import {nordicBooksTypes} from '../../datasets/nordic-books/schema'
import {designKit} from '../../kit'
import {PROJECT_ID, STOPGAP_DATASET} from '../../kit/workspaces'

export const personalizationPlugin = definePlugin({
  name: 'studio-design/personalization',
})

/** `projectPlugins`: every project's plugin, so the Stacked view can show projects together; each layer switch decides what renders. */
export function personalizationWorkspace(projectPlugins: PluginOptions[]): WorkspaceOptions {
  return {
    name: 'personalization',
    title: 'Personalization',
    basePath: '/personalization',
    projectId: PROJECT_ID,
    // ds-nordic-books once it is seeded (datasets/nordic-books/seed.mts); read-only stopgap until then.
    dataset: process.env.SANITY_STUDIO_DATASET_PERSONALIZATION || STOPGAP_DATASET,
    schema: {types: nordicBooksTypes},
    beta: {variants: {enabled: true}},
    plugins: [structureTool(), ...projectPlugins, designKit()],
  }
}
