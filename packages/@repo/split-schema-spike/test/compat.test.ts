import {createClient} from '@sanity/client'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {
  defineField as defineModelField,
  defineType as defineModelType,
  isObjectSchemaType,
  type SanityDocument,
  type Schema,
  type StringDefinition,
} from '@sanity/types'
import {validateDocument} from '@sanity/validation'
import {createSchema, defineField, defineType} from 'sanity'
import {describe, expect, test} from 'vitest'

import {colorType} from '../fixtures/colorPlugin'
import {HeadlineInput} from '../fixtures/components/HeadlineInput'
import {schemaTypes} from '../fixtures/sanity.config'
import {model} from '../fixtures/sanity.schema'
import {describeModelForAgents, defineAgentMetadata} from '../src/agentMetadata'
import {defineForm, toStudioSchema} from '../src/form'
import {createHeadlessValidator} from '../src/headless'
import {defineModel} from '../src/model'
import {API_VERSION} from './fakeContentLake'

function errorProblems(schema: Schema) {
  const groups = (schema as Schema & {_validation?: {problems: {severity: string}[]}[]})._validation
  return (groups ?? [])
    .flatMap((group) => group.problems)
    .filter((problem) => problem.severity === 'error')
}

function objectType(schema: Schema, name: string) {
  const type = schema.get(name)
  if (!isObjectSchemaType(type)) throw new Error(`Expected "${name}" to be an object type`)
  return type
}

describe('the output is a standard schema', () => {
  const schema = createSchema({name: 'editorial', types: [...schemaTypes, colorType]})

  test('the Studio compiles it without problems', () => {
    expect(errorProblems(schema)).toEqual([])
  })

  test('the forms reach the compiled types', () => {
    const article = objectType(schema, 'article')
    expect(article.icon).toBe(DocumentTextIcon)
    expect(article.groups?.map((group) => group.name)).toEqual(['content', 'publishing', 'seo'])
    expect(
      article.fieldsets?.some((fieldset) => !fieldset.single && fieldset.name === 'schedule'),
    ).toBe(true)
    expect(article.initialValue).toEqual({status: 'draft', featured: false, tags: []})
    expect(article.preview?.select).toEqual({
      title: 'title',
      author: 'author.name',
      media: 'heroImage',
    })

    const title = article.fields.find((field) => field.name === 'title')
    expect(title?.group).toBe('content')
    expect(title?.type.components?.input).toBe(HeadlineInput)
    expect(title?.type.validation).toBeDefined()

    const slug = article.fields.find((field) => field.name === 'slug')
    expect(slug?.type.options).toMatchObject({source: 'title', maxLength: 96})
    expect(slug?.type.options).toHaveProperty('isUnique')
  })

  test('a plugin provides the real type, and the model stand-in has the same fields', () => {
    const studioColor = objectType(schema, 'color')
    expect(studioColor.components?.input).toBeDefined()
    const standIn = model.external.find((type) => type.name === 'color')
    expect(studioColor.fields.map((field) => field.name)).toEqual(
      standIn?.fields?.map((field) => field.name),
    )
  })
})

describe('incremental adoption', () => {
  test('legacy types sit next to the model, and can reference its types', () => {
    const page = defineType({
      name: 'page',
      type: 'document',
      icon: DocumentTextIcon,
      fields: [
        defineField({name: 'title', type: 'string', components: {input: HeadlineInput}}),
        defineField({name: 'featured', type: 'reference', to: [{type: 'article'}]}),
      ],
    })
    const schema = createSchema({name: 'mixed', types: [...schemaTypes, colorType, page]})
    expect(errorProblems(schema)).toEqual([])
    expect(objectType(schema, 'page').icon).toBe(DocumentTextIcon)
  })

  test('a type moves into the model without changing what the Studio compiles', () => {
    const legacy = defineType({
      name: 'note',
      type: 'document',
      icon: DocumentTextIcon,
      fields: [
        defineField({
          name: 'title',
          type: 'string',
          initialValue: 'Untitled',
          validation: (rule) => rule.required().max(10),
        }),
      ],
    })
    const note = defineModelType({
      name: 'note',
      type: 'document',
      fields: [
        defineModelField({
          name: 'title',
          type: 'string',
          validation: (rule) => rule.required().max(10),
        }),
      ],
    })
    const notes = defineModel({name: 'notes', types: [note]})
    const migrated = toStudioSchema(notes, [
      defineForm(notes.byName.note, {
        icon: DocumentTextIcon,
        fields: {title: {initialValue: 'Untitled'}},
      }),
    ])
    const before = objectType(createSchema({name: 'before', types: [legacy]}), 'note')
    const after = objectType(createSchema({name: 'after', types: migrated}), 'note')
    expect(after.icon).toBe(before.icon)
    expect(after.fields.map((field) => [field.name, field.type.initialValue])).toEqual(
      before.fields.map((field) => [field.name, field.type.initialValue]),
    )
  })
})

describe('edge case: rules that read the form', () => {
  const document: SanityDocument = {
    _id: 'drafts.note',
    _type: 'note',
    _rev: 'r',
    _createdAt: '2026-12-01T00:00:00Z',
    _updatedAt: '2026-12-01T00:00:00Z',
    featured: false,
    summary: '',
  }

  function divergence(validation: StringDefinition['validation']) {
    const notes = defineModel({
      name: 'notes',
      types: [
        defineModelType({
          name: 'note',
          type: 'document',
          fields: [
            defineModelField({name: 'featured', type: 'boolean'}),
            defineModelField({name: 'summary', type: 'string', validation}),
          ],
        }),
      ],
    })
    const studioSchema = createSchema({
      name: 'notes',
      types: toStudioSchema(notes, [
        defineForm(notes.byName.note, {
          fields: {summary: {hidden: ({parent}) => !parent?.featured}},
        }),
      ]),
    })
    // Custom rules only run with a client. These ones never call it.
    const client = createClient({
      projectId: 'spike',
      dataset: 'test',
      apiVersion: API_VERSION,
      useCdn: false,
    })
    return Promise.all([
      validateDocument({document, schema: studioSchema, client}),
      createHeadlessValidator(notes).validate(document, {client}),
    ]).then((results) => {
      for (const result of results) expect(result.complete).toBe(true)
      return results.map((result) => result.markers.length)
    })
  }

  test('`context.hidden` comes from the form, so the headless validator cannot see it', async () => {
    // The Studio hides the summary and skips the rule; the model has no `hidden` and reports it
    const [studio, headless] = await divergence((rule) =>
      rule.custom((value, context) => (context.hidden || value ? true : 'Required')),
    )
    expect({studio, headless}).toEqual({studio: 0, headless: 1})
  })

  test('the same rule written on the data agrees everywhere', async () => {
    const [studio, headless] = await divergence((rule) =>
      rule.custom((value, context) => {
        const parent = context.parent as {featured?: boolean} | undefined
        return !parent?.featured || value ? true : 'Required'
      }),
    )
    expect({studio, headless}).toEqual({studio: 0, headless: 0})
  })
})

describe('more layers over one model', () => {
  test('agent metadata is typed against the same model and keeps the validation', () => {
    const layer = defineAgentMetadata(model.byName.article, {
      purpose: 'A news article',
      fields: {
        title: {purpose: 'The headline', examples: ['Local team wins the cup']},
        sourceUrl: {exclude: true},
        publishWindow: {fields: {start: {purpose: 'When promotion starts'}}},
      },
    })
    const described = describeModelForAgents(model, [layer])
    const article = described.find((type) => type.name === 'article')
    expect(article).toMatchObject({purpose: 'A news article'})
    expect(article?.fields.find((field) => field.name === 'title')).toMatchObject({
      purpose: 'The headline',
      examples: ['Local team wins the cup'],
    })
    expect(article?.fields.some((field) => field.name === 'sourceUrl')).toBe(false)
  })
})
