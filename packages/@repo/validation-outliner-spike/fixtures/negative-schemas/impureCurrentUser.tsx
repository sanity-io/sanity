import {defineField, defineType} from 'sanity'

import {currentUser, getStudioCurrentUser} from '../blog-studio/schema/helpers/studioSession'

const activeEditor = getStudioCurrentUser()

export const impureCurrentUserSchema = defineType({
  name: 'impureCurrentUserDoc',
  type: 'document',
  fields: [
    defineField({
      name: 'adminOnlyNote',
      type: 'string',
      validation: (rule) =>
        rule.custom((val) => {
          const isEditor = currentUser.roles.some((r) => r.name === 'editor')
          if (!isEditor && val) {
            return 'Only editors can set this note'
          }
          return true
        }),
    }),
    defineField({
      name: 'studioSessionNote',
      type: 'string',
      validation: (rule) =>
        rule.custom((val) => {
          if (activeEditor.id && !val) {
            return 'Required for active editor'
          }
          return true
        }),
    }),
    defineField({
      name: 'contextScopedNote',
      type: 'string',
      validation: (rule, context) =>
        rule.custom((val) => {
          const hasRole = context?.currentUser?.roles.some((r) => r.name === 'administrator')
          if (!hasRole && val === 'restricted') {
            return 'Only administrators may use restricted value'
          }
          return true
        }),
    }),
  ],
})
