import {defineField, defineType} from 'sanity'

export const impureWindowSchema = defineType({
  name: 'impureWindowDoc',
  type: 'document',
  fields: [
    defineField({
      name: 'domainScopedField',
      type: 'string',
      validation: (rule) =>
        rule.custom((val) => {
          if (typeof val === 'string' && window.location.hostname === 'localhost') {
            return true
          }
          if (document.cookie.includes('preview=1') || localStorage.getItem('skip')) {
            return true
          }
          return 'Blocked outside preview session'
        }),
    }),
  ],
})
