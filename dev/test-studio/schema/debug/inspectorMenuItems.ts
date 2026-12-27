import {SearchIcon} from '@sanity/icons/Search'
import {defineField, defineType} from 'sanity'

export const inspectorMenuItemsTestType = defineType({
  type: 'document',
  name: 'inspectorMenuItemsTest',
  title: 'Inspector menu items test',
  icon: SearchIcon,
  fields: [
    defineField({
      type: 'string',
      name: 'name',
      title: 'Name',
    }),
  ],
})
