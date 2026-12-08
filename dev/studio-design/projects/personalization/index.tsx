// The Personalization workspace: Variants GA, E1 and up. The plugin carries the options that run on
// main through public APIs (DS-C13), and the document list options through the documentListItem
// seam (list/ListHost); rows that need a seam show "Needs seam" until it is in the build.

import {definePlugin, type LayoutProps, type PluginOptions, type WorkspaceOptions} from 'sanity'
import {structureTool} from 'sanity/structure'

import {nordicBooksTypes} from '../../datasets/nordic-books/schema'
import {designKit} from '../../kit'
import {PROJECT_ID, STOPGAP_DATASET} from '../../kit/workspaces'
import {
  addVariantActions,
  AsVariantCreateHost,
  asVariantNewDocumentOptions,
  asVariantTemplates,
} from './addVariant'
import {ListHost} from './list/ListHost'

export const personalizationPlugin = definePlugin({
  name: 'studio-design/personalization',
  schema: {templates: asVariantTemplates},
  document: {actions: addVariantActions, newDocumentOptions: asVariantNewDocumentOptions},
  studio: {components: {layout: PersonalizationLayout}},
})

function PersonalizationLayout(props: LayoutProps) {
  return (
    <ListHost>
      {props.renderDefault(props)}
      <AsVariantCreateHost />
    </ListHost>
  )
}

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
