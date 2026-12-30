import {type SchemaType} from '@sanity/types'
import {toString} from '@sanity/util/paths'

import {flattenConfig} from '../../config/flattenConfig'
import {type PluginOptions, type Workspace} from '../../config/types'
import {isRecord} from '../../util/isRecord'
import {type ChangedNode} from './collectChanges'

/**
 * Plugins whose inputs only add something around the default input. Checked by reading them: none
 * holds a rule about which values are allowed.
 */
const HARMLESS_PLUGINS = new Set([
  'sanity/comments',
  'sanity/tasks',
  'sanity/presentation',
  '@sanity/language-filter',
  '@sanity/document-internationalization',
  '@sanity/assist',
  '@sanity/assist/safe-value-input',
  '@sanity/assist/generate-caption',
])

const hasInput = (components: unknown): boolean =>
  isRecord(components) && Boolean(components.input || components.field)

const hasSchemaInput = (schemaType: SchemaType | undefined): boolean =>
  hasInput(schemaType?.components)

const hasStudioInput = (options: PluginOptions): boolean =>
  flattenConfig(options, []).some(
    ({config}) => !HARMLESS_PLUGINS.has(config.name) && hasInput(config.form?.components),
  )

/**
 * Where a custom input or field component applies to a change, or `null`. It may hold a rule that
 * only runs in the form, so a generic tool leaves such a change to a person. An empty string is the
 * document itself, which also stands for a component that is set for the whole Studio.
 *
 * @internal
 */
export const findCustomInput = (
  workspace: Pick<Workspace, '__internal'>,
  changes: ChangedNode[],
): string | null => {
  if (changes.length === 0) return null
  if (hasStudioInput(workspace.__internal.options)) return ''
  const custom = changes.find(({schemaType}) => hasSchemaInput(schemaType))
  if (!custom) return null
  return custom.path.length > 0 ? toString(custom.path) : ''
}
