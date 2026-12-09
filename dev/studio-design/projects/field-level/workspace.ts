// The Field level workspace: one Nordic Books title and its variants in ds-field-level, seeded by
// datasets/field-level/seed.mts so every field state shows on load. It loads every project's
// plugin like the other workspaces; the list opens on the scenario's title.

import {type PluginOptions, type WorkspaceOptions} from 'sanity'
import {structureTool} from 'sanity/structure'

import {BASE_ID} from '../../datasets/field-level/scenario'
import {fieldLevelTypes} from '../../datasets/field-level/schema'
import {designKit} from '../../kit'
import {PROJECT_ID} from '../../kit/workspaces'

export const FIELD_LEVEL_DATASET = 'ds-field-level'

export function fieldLevelWorkspace(projectPlugins: PluginOptions[]): WorkspaceOptions {
  return {
    name: 'field-level',
    title: 'Field level',
    basePath: '/field-level',
    projectId: PROJECT_ID,
    dataset: FIELD_LEVEL_DATASET,
    schema: {types: fieldLevelTypes},
    beta: {variants: {enabled: true}},
    plugins: [
      structureTool({
        structure: (S) =>
          S.list()
            .title('Content')
            .items([
              S.listItem()
                .id('scenario')
                .title('Salt & Ember (the scenario)')
                .child(S.document().schemaType('book').documentId(BASE_ID)),
              S.divider(),
              ...S.documentTypeListItems(),
            ]),
      }),
      ...projectPlugins,
      designKit(),
    ],
  }
}
