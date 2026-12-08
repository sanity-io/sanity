// The Personalization workspace: Variants GA, E1 and up. The plugin carries the options that run on
// main through public APIs (DS-C13) or a seam (DS-C1, perspectiveMenu); rows that need a seam show "Needs seam" until it is in the build.

import {
  definePlugin,
  type LayoutProps,
  PerspectiveNavExtensionProvider,
  type PluginOptions,
  type WorkspaceOptions,
} from 'sanity'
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
import {NavbarWithAddressRow, usePerspectiveNavValue} from './c1/perspectiveNav'

export const personalizationPlugin = definePlugin({
  name: 'studio-design/personalization',
  schema: {templates: asVariantTemplates},
  document: {actions: addVariantActions, newDocumentOptions: asVariantNewDocumentOptions},
  studio: {components: {layout: PersonalizationLayout, navbar: NavbarWithAddressRow}},
})

function PersonalizationLayout(props: LayoutProps) {
  // C1 and Navbar layout C reach the navbar's global perspective through the perspectiveMenu seam.
  const perspectiveNav = usePerspectiveNavValue()
  return (
    <PerspectiveNavExtensionProvider value={perspectiveNav}>
      {props.renderDefault(props)}
      <AsVariantCreateHost />
    </PerspectiveNavExtensionProvider>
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
