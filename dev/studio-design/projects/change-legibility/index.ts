// Change Legibility: no workspace of its own yet (it reads the same documents), only its plugin,
// which every workspace loads. Field marks run through the public form components.

import {definePlugin} from 'sanity'

import {E9Block, E9Field, E9Input, E9Item} from './fieldMarks/E9Marks'

export const changeLegibilityPlugin = definePlugin({
  name: 'studio-design/change-legibility',
  form: {components: {block: E9Block, field: E9Field, input: E9Input, item: E9Item}},
})
