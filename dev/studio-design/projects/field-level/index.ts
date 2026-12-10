// Field-level variants: a plugin every workspace loads. It runs through the public form components
// only (field, block), so it needs no seam.

import {definePlugin} from 'sanity'

import {FieldSync} from './FieldSync'
import {BlockSync} from './Items'
import {needsValueActions} from './NeedsValue'

export const fieldLevelPlugin = definePlugin({
  name: 'studio-design/field-level',
  form: {components: {field: FieldSync, block: BlockSync}},
  document: {actions: needsValueActions},
})
