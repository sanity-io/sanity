import {defineArrayMember, defineField, defineType, type StringRule} from '@sanity/types'
import {describe, expect, test} from 'vitest'

import {model} from '../fixtures/sanity.schema'
import {defineForm, toStudioSchema} from '../src/form'
import {defineModel, ImpureModelError} from '../src/model'

const requiredTitle = (rule: StringRule) => rule.required()

const note = defineType({
  name: 'note',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: requiredTitle}),
    defineField({name: 'kind', type: 'string', options: {list: ['a', 'b'], layout: 'dropdown'}}),
    defineField({
      name: 'body',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          marks: {annotations: [defineArrayMember({name: 'link', type: 'object', fields: []})]},
        }),
      ],
    }),
  ],
})

const notes = defineModel({name: 'notes', types: [note]})

function InputStub() {
  return null
}

describe('defineModel', () => {
  test('rejects form-only properties at any depth, with their paths', () => {
    let error: unknown
    try {
      defineModel({
        name: 'impure',
        types: [
          // @ts-expect-error `icon` is form-only
          defineType({
            name: 'post',
            type: 'document',
            icon: () => null,
            fields: [
              defineField({name: 'title', type: 'string', hidden: true}),
              defineField({
                name: 'meta',
                type: 'object',
                fields: [defineField({name: 'slug', type: 'string', initialValue: 'x'})],
              }),
            ],
          }),
        ],
      })
    } catch (caught) {
      error = caught
    }
    expect(error).toBeInstanceOf(ImpureModelError)
    expect((error as ImpureModelError).violations).toEqual([
      'post.icon',
      'post.fields[0].hidden',
      'post.fields[1].fields[0].initialValue',
    ])
  })

  test('validation and options are data, not form properties', () => {
    expect(() =>
      defineModel({
        name: 'pure',
        types: [
          defineType({
            name: 'tag',
            type: 'string',
            options: {list: ['x']},
            validation: (rule) => rule.required(),
          }),
        ],
      }),
    ).not.toThrow()
  })

  test('rejects a type declared twice', () => {
    expect(() =>
      defineModel({
        name: 'twice',
        types: [defineType({name: 'tag', type: 'string'})],
        external: [defineType({name: 'tag', type: 'string'})],
      }),
    ).toThrow('declares the type "tag" twice')
  })
})

describe('toStudioSchema', () => {
  test('layers the form on a copy and leaves the model untouched', () => {
    const before = JSON.stringify(notes.types)
    const [studioNote] = toStudioSchema(notes, [
      defineForm(notes.byName.note, {
        title: 'Note',
        fields: {
          title: {components: {input: InputStub}, initialValue: 'Untitled'},
          kind: {options: {layout: 'radio', direction: 'horizontal'}},
        },
      }),
    ])
    expect(JSON.stringify(notes.types)).toBe(before)
    expect(studioNote).toMatchObject({name: 'note', title: 'Note'})
    if (!studioNote || !('fields' in studioNote) || !studioNote.fields)
      throw new Error('Expected an object type')
    const fields = studioNote.fields
    expect(fields[0]).toMatchObject({
      name: 'title',
      initialValue: 'Untitled',
      validation: requiredTitle,
      components: {input: InputStub},
    })
    // The form's options are merged over the model's, which keep `list`
    expect(fields[1]).toHaveProperty('options', {
      list: ['a', 'b'],
      layout: 'radio',
      direction: 'horizontal',
    })
  })

  test('leaves out the stand-ins for plugin types', () => {
    const names = toStudioSchema(model).map((type) => type.name)
    expect(names).toEqual(['author', 'category', 'seo', 'callout', 'article'])
    expect(model.external.map((type) => type.name)).toEqual(['color'])
  })

  test('rejects a form for a field the model does not have', () => {
    expect(() =>
      toStudioSchema(notes, [
        // @ts-expect-error `subtitle` is not a field of `note`
        defineForm(notes.byName.note, {fields: {subtitle: {title: 'Subtitle'}}}),
      ]),
    ).toThrow('fields the model does not: subtitle')
  })

  test('rejects forms for members and annotations the model does not have', () => {
    expect(() =>
      toStudioSchema(notes, [
        // @ts-expect-error `image` is not a member of `body`
        defineForm(notes.byName.note, {fields: {body: {of: {image: {title: 'Image'}}}}}),
      ]),
    ).toThrow('members the model does not: image')
    expect(() =>
      toStudioSchema(notes, [
        defineForm(notes.byName.note, {
          // @ts-expect-error `internalLink` is not an annotation
          fields: {body: {of: {block: {marks: {annotations: {internalLink: {title: 'Link'}}}}}}},
        }),
      ]),
    ).toThrow('members the model does not: internalLink')
  })

  test('rejects options the validator reads', () => {
    expect(() =>
      toStudioSchema(notes, [
        // @ts-expect-error `list` belongs to the model
        defineForm(notes.byName.note, {fields: {kind: {options: {list: ['c']}}}}),
      ]),
    ).toThrow('options the validator reads: list')
  })

  test('rejects properties the model owns, also from a form the types did not check', () => {
    const links = defineModel({
      name: 'links',
      types: [
        note,
        defineType({
          name: 'link',
          type: 'document',
          fields: [defineField({name: 'target', type: 'reference', to: [{type: 'note'}]})],
        }),
      ],
    })
    // Not a fresh object literal, so the excess property is not a type error
    const target = {title: 'Target', weak: true}
    expect(() =>
      toStudioSchema(links, [defineForm(links.byName.link, {fields: {target}})]),
    ).toThrow('The form for link.target sets model properties: weak')
  })

  test('layers icons onto the styles, lists and decorators the model declares', () => {
    const STYLES = [
      {title: 'Normal', value: 'normal'},
      {title: 'Heading', value: 'h2'},
    ] as const
    const blocks = defineModel({
      name: 'blocks',
      types: [
        defineType({
          name: 'page',
          type: 'document',
          fields: [
            defineField({
              name: 'body',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'block',
                  styles: [...STYLES],
                  lists: [{title: 'Bullet', value: 'bullet'}],
                  marks: {decorators: [{title: 'Strong', value: 'strong'}]},
                }),
              ],
            }),
          ],
        }),
      ],
    })
    const before = JSON.stringify(blocks.types)
    const [page] = toStudioSchema(blocks, [
      defineForm(blocks.byName.page, {
        fields: {
          body: {
            of: {
              block: {
                title: 'Paragraph',
                styles: {h2: {icon: InputStub}},
                lists: {bullet: {icon: InputStub}},
                marks: {decorators: {strong: {title: 'Bold', icon: InputStub}}},
              },
            },
          },
        },
      }),
    ])
    expect(JSON.stringify(blocks.types)).toBe(before)
    expect(page).toMatchObject({
      fields: [
        {
          of: [
            {
              title: 'Paragraph',
              styles: [
                {title: 'Normal', value: 'normal'},
                {title: 'Heading', value: 'h2', icon: InputStub},
              ],
              lists: [{title: 'Bullet', value: 'bullet', icon: InputStub}],
              marks: {decorators: [{title: 'Bold', value: 'strong', icon: InputStub}]},
            },
          ],
        },
      ],
    })

    expect(() =>
      toStudioSchema(blocks, [
        defineForm(blocks.byName.page, {
          // The lists are typed `string` without a const list, so only the runtime check catches this
          fields: {body: {of: {block: {lists: {number: {icon: InputStub}}}}}},
        }),
      ]),
    ).toThrow('values the model does not: number')
    expect(() =>
      toStudioSchema(notes, [
        defineForm(notes.byName.note, {
          // @ts-expect-error `note` uses the default styles
          fields: {body: {of: {block: {styles: {h2: {icon: InputStub}}}}}},
        }),
      ]),
    ).toThrow('presentation for values the model does not declare')
  })

  test('layers a form onto the members of a named array type', () => {
    const lists = defineModel({
      name: 'lists',
      types: [
        defineType({
          name: 'linkList',
          type: 'array',
          of: [
            defineArrayMember({
              name: 'link',
              type: 'object',
              fields: [defineField({name: 'label', type: 'string'})],
            }),
          ],
        }),
      ],
    })
    const [linkList] = toStudioSchema(lists, [
      defineForm(lists.byName.linkList, {
        of: {link: {icon: InputStub, fields: {label: {placeholder: 'Label'}}}},
      }),
    ])
    expect(linkList).toMatchObject({
      of: [{name: 'link', icon: InputStub, fields: [{name: 'label', placeholder: 'Label'}]}],
    })
  })

  test('rejects a form for a type outside the model, and two forms for one type', () => {
    const other = defineType({name: 'other', type: 'document', fields: []})
    expect(() => toStudioSchema(notes, [defineForm(other, {title: 'Other'})])).toThrow(
      'which model "notes" does not have',
    )
    expect(() =>
      toStudioSchema(notes, [
        defineForm(notes.byName.note, {title: 'One'}),
        defineForm(notes.byName.note, {title: 'Two'}),
      ]),
    ).toThrow('two forms for "note"')
  })
})
