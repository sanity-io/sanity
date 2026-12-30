import {defineField, defineType} from 'sanity'

export function makeBoundedField(name: string, maxLen: number) {
  return defineField({
    name,
    type: 'string',
    validation: (rule) => rule.required().max(maxLen),
  })
}

export function makeMutatedClosureField(name: string) {
  let limit = 20
  limit += 5
  return defineField({
    name,
    type: 'string',
    validation: (rule) => rule.max(limit),
  })
}

export const factorySchema = defineType({
  name: 'factoryDoc',
  type: 'document',
  fields: [makeBoundedField('summary', 140), makeMutatedClosureField('notes')],
})
