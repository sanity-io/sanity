import {
  defineArrayMember,
  defineField,
  defineType,
  type Reference,
  type SchemaTypeDefinition,
} from '@sanity/types'
import {
  type ArrayOfObjectsInputProps,
  type ArrayOfPrimitivesInputProps,
  defineType as defineStudioType,
} from 'sanity'
import {describe, expectTypeOf, test} from 'vitest'

import {HeadlineInput} from '../fixtures/components/HeadlineInput'
import {RatingInput} from '../fixtures/components/RatingInput'
import {model} from '../fixtures/sanity.schema'
import {defineAgentMetadata} from '../src/agentMetadata'
import {defineForm, toStudioSchema} from '../src/form'
import {defineModel} from '../src/model'

const {article, author, seo} = model.byName

describe('field names', () => {
  test('a field the model does not have is an error', () => {
    defineForm(article, {
      fields: {
        title: {},
        // @ts-expect-error -- not a field of `article`
        titel: {},
      },
    })
  })

  test('nested object fields are checked', () => {
    defineForm(article, {
      fields: {
        publishWindow: {
          fields: {
            start: {description: 'Opens'},
            // @ts-expect-error -- `publishWindow` has `start` and `end`
            finish: {},
          },
        },
      },
    })
  })

  test('image fields are checked', () => {
    defineForm(article, {
      fields: {
        heroImage: {
          fields: {
            alt: {placeholder: 'Alt text'},
            // @ts-expect-error -- `heroImage` only has `alt`
            caption: {},
          },
        },
      },
    })
  })

  test('preview selections are field paths', () => {
    defineForm(article, {preview: {select: {title: 'title', subtitle: 'author.name'}}})
    // @ts-expect-error -- `headline` is not a field
    defineForm(article, {preview: {select: {title: 'headline'}}})
  })
})

describe('initial values', () => {
  test('field initial values have the field type', () => {
    defineForm(article, {fields: {title: {initialValue: 'Untitled'}, rating: {initialValue: 3}}})
    // @ts-expect-error -- `title` is a string
    defineForm(article, {fields: {title: {initialValue: 42}}})
    // @ts-expect-error -- `rating` is a number
    defineForm(article, {fields: {rating: {initialValue: '3'}}})
    // @ts-expect-error -- `featured` is a boolean
    defineForm(article, {fields: {featured: {initialValue: 'yes'}}})
  })

  test('`options.list` narrows the values', () => {
    defineForm(article, {fields: {status: {initialValue: 'draft'}}})
    // @ts-expect-error -- not one of `draft`, `review`, `published`
    defineForm(article, {fields: {status: {initialValue: 'archived'}}})
    // `{title, value}` items narrow to the values
    defineForm(model.byName.callout, {fields: {tone: {initialValue: 'note'}}})
    // @ts-expect-error -- `Note` is the title, `note` the value
    defineForm(model.byName.callout, {fields: {tone: {initialValue: 'Note'}}})
  })

  test('document initial values are partial documents', () => {
    defineForm(article, {initialValue: {status: 'review', featured: false, tags: ['news']}})
    // @ts-expect-error -- `tags` is an array of strings
    defineForm(article, {initialValue: {tags: 'news'}})
    // @ts-expect-error -- not a field
    defineForm(article, {initialValue: {headline: 'x'}})
  })

  test('initial value resolvers return the field type', () => {
    defineForm(article, {fields: {publishedAt: {initialValue: () => new Date().toISOString()}}})
    defineForm(article, {initialValue: async () => ({status: 'draft' as const})})
    // @ts-expect-error -- `publishedAt` is a string
    defineForm(article, {fields: {publishedAt: {initialValue: () => new Date()}}})
  })

  test('named types resolve through the model', () => {
    defineForm(article, {fields: {seo: {initialValue: {metaTitle: 'Title', noIndex: false}}}})
    // @ts-expect-error -- `seo.metaTitle` is a string
    defineForm(article, {fields: {seo: {initialValue: {metaTitle: 1}}}})
    defineForm(article, {
      fields: {author: {initialValue: {_type: 'reference', _ref: 'author-1'}}},
    })
    // @ts-expect-error -- a reference needs `_ref`
    defineForm(article, {fields: {author: {initialValue: {_type: 'reference'}}}})
  })
})

describe('array initial values', () => {
  test('the Studio fills in `_key`, and `_type` for references and unnamed objects', () => {
    defineForm(article, {initialValue: {categories: [{_ref: 'category-1'}]}})
    defineForm(custom.byName.post, {
      initialValue: {links: [{_type: 'link', label: 'Home'}, {_ref: 'post-1'}]},
      fields: {sizes: {initialValue: [{width: 100}]}},
    })
    defineForm(custom.byName.linkList, {initialValue: () => [{_type: 'link' as const, _key: 'a'}]})
    // @ts-expect-error -- `_type` says which member a named item is
    defineForm(custom.byName.linkList, {initialValue: [{label: 'Home'}]})
    // @ts-expect-error -- `width` is a number
    defineForm(custom.byName.post, {fields: {sizes: {initialValue: [{width: '100'}]}}})
    // @ts-expect-error -- a reference needs `_ref`
    defineForm(article, {initialValue: {categories: [{_type: 'reference'}]}})
  })
})

describe('conditions', () => {
  test('the parent of an image field has the asset', () => {
    defineForm(article, {
      fields: {
        heroImage: {
          fields: {
            alt: {
              hidden: ({parent}) => {
                expectTypeOf(parent?.asset).toEqualTypeOf<Reference | undefined>()
                return !parent?.asset
              },
            },
          },
        },
      },
    })
    defineForm(custom.byName.photo, {fields: {alt: {hidden: ({parent}) => !parent?.asset}}})
  })

  test('`hidden` and `readOnly` callbacks get the model types', () => {
    defineForm(article, {
      fields: {
        summary: {
          hidden: ({parent, value}) => {
            expectTypeOf(value).toEqualTypeOf<string | undefined>()
            expectTypeOf(parent?.status).toEqualTypeOf<
              'draft' | 'review' | 'published' | undefined
            >()
            expectTypeOf(parent?.author).toEqualTypeOf<Reference | undefined>()
            return !parent?.featured
          },
        },
        publishWindow: {
          fields: {
            end: {
              readOnly: ({parent}) => {
                expectTypeOf(parent).toEqualTypeOf<{start?: string; end?: string} | undefined>()
                return !parent?.start
              },
            },
          },
        },
      },
    })
  })

  test('a condition returns a boolean', () => {
    // @ts-expect-error -- returns a string
    defineForm(article, {fields: {summary: {hidden: () => 'yes'}}})
  })

  test('a condition reads only fields the model has', () => {
    // @ts-expect-error -- `headline` is not a field
    defineForm(article, {fields: {summary: {hidden: ({parent}) => !parent?.headline}}})
  })
})

describe('input components', () => {
  test('input props must match the field type', () => {
    defineForm(article, {
      fields: {
        title: {components: {input: HeadlineInput}},
        rating: {components: {input: RatingInput}},
      },
    })
    // @ts-expect-error -- a number input on a string field
    defineForm(article, {fields: {title: {components: {input: RatingInput}}}})
    // @ts-expect-error -- a string input on a number field
    defineForm(article, {fields: {rating: {components: {input: HeadlineInput}}}})
  })
})

describe('groups and fieldsets', () => {
  test('a field group must be declared', () => {
    defineForm(article, {
      groups: [{name: 'content'}, {name: 'seo'}],
      fields: {title: {group: 'content'}, seo: {group: ['content', 'seo']}},
    })
    defineForm(article, {
      groups: [{name: 'content'}],
      // @ts-expect-error -- only `content` is declared
      fields: {title: {group: 'meta'}},
    })
    // @ts-expect-error -- no groups are declared
    defineForm(article, {fields: {title: {group: 'content'}}})
  })

  test('a fieldset must be declared', () => {
    defineForm(article, {
      fieldsets: [{name: 'schedule', options: {collapsible: true}}],
      fields: {publishedAt: {fieldset: 'schedule'}},
    })
    defineForm(article, {
      fieldsets: [{name: 'schedule'}],
      // @ts-expect-error -- only `schedule` is declared
      fields: {publishedAt: {fieldset: 'dates'}},
    })
  })
})

describe('options the validator reads stay in the model', () => {
  test('presentation options are allowed', () => {
    defineForm(article, {
      fields: {
        status: {options: {layout: 'radio'}},
        slug: {options: {source: 'title', maxLength: 96}},
        heroImage: {options: {hotspot: true}},
        tags: {options: {layout: 'tags'}},
      },
    })
  })

  test('`list`, `isUnique` and `accept` are errors', () => {
    // @ts-expect-error -- `list` decides which values are valid
    defineForm(article, {fields: {status: {options: {list: ['draft']}}}})
    // @ts-expect-error -- `isUnique` is a validation rule
    defineForm(article, {fields: {slug: {options: {isUnique: () => true}}}})
    // @ts-expect-error -- `accept` is checked by validation
    defineForm(article, {fields: {heroImage: {options: {accept: 'image/png'}}}})
  })

  test('validation and the type are errors', () => {
    // @ts-expect-error -- validation belongs to the model
    defineForm(article, {fields: {title: {validation: (rule: unknown) => rule}}})
    // @ts-expect-error -- the type belongs to the model
    defineForm(article, {fields: {title: {type: 'text'}}})
  })
})

describe('array members', () => {
  test('members are addressed by name or type', () => {
    defineForm(article, {
      fields: {
        body: {
          of: {
            block: {marks: {annotations: {link: {title: 'Link'}}}, of: {callout: {}}},
            callout: {},
          },
        },
        categories: {of: {reference: {options: {disableNew: true}}}},
      },
    })
    // @ts-expect-error -- `body` has no `image` member
    defineForm(article, {fields: {body: {of: {image: {}}}}})
    // @ts-expect-error -- the block has no `comment` annotation
    defineForm(article, {fields: {body: {of: {block: {marks: {annotations: {comment: {}}}}}}}})
  })
})

// Literal values need a const list, as `options.list` does
const STYLES = [
  {title: 'Normal', value: 'normal'},
  {title: 'Heading', value: 'h2'},
] as const
const LISTS = [{title: 'Bullet', value: 'bullet'}] as const
const DECORATORS = [{title: 'Strong', value: 'strong'}] as const

const custom = defineModel({
  name: 'custom',
  types: [
    defineType({name: 'headline', type: 'string'}),
    defineType({name: 'score', type: 'number'}),
    defineType({
      name: 'post',
      type: 'document',
      fields: [
        defineField({name: 'title', type: 'headline'}),
        defineField({name: 'score', type: 'score'}),
        defineField({name: 'publishedAt', type: 'datetime'}),
        defineField({
          name: 'body',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'block',
              styles: [...STYLES],
              lists: [...LISTS],
              marks: {decorators: [...DECORATORS]},
            }),
          ],
        }),
        defineField({
          name: 'plain',
          type: 'array',
          of: [defineArrayMember({type: 'block'})],
        }),
        defineField({
          name: 'headlines',
          type: 'array',
          of: [defineArrayMember({type: 'headline'})],
        }),
        defineField({name: 'links', type: 'linkList'}),
        defineField({
          name: 'sizes',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              fields: [defineField({name: 'width', type: 'number'})],
            }),
          ],
        }),
      ],
    }),
    defineType({
      name: 'linkList',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'link',
          type: 'object',
          fields: [defineField({name: 'label', type: 'string'})],
        }),
        defineArrayMember({type: 'reference', to: [{type: 'post'}]}),
      ],
    }),
    defineType({
      name: 'paragraph',
      type: 'block',
      styles: [...STYLES],
      marks: {decorators: [...DECORATORS]},
    }),
    defineType({
      name: 'photo',
      type: 'image',
      fields: [defineField({name: 'alt', type: 'string'})],
    }),
  ],
})

function PrimitivesInput(_props: ArrayOfPrimitivesInputProps) {
  return null
}

function ObjectsInput(_props: ArrayOfObjectsInputProps) {
  return null
}

describe('named types', () => {
  test('a field of a named string type takes string options and inputs', () => {
    defineForm(custom.byName.post, {
      fields: {
        title: {
          placeholder: 'A headline',
          options: {search: {weight: 10}},
          components: {input: HeadlineInput},
        },
      },
    })
    // @ts-expect-error -- `headline` is a string
    defineForm(custom.byName.post, {fields: {title: {components: {input: RatingInput}}}})
    // @ts-expect-error -- `list` decides which values are valid, also through a named type
    defineForm(custom.byName.post, {fields: {title: {options: {list: ['x']}}}})
  })

  test('the form for a named string type gets string values and inputs', () => {
    defineForm(custom.byName.headline, {
      placeholder: 'A headline',
      initialValue: 'Untitled',
      components: {input: HeadlineInput},
      hidden: ({value}) => {
        expectTypeOf(value).toEqualTypeOf<string | undefined>()
        return false
      },
    })
    // @ts-expect-error -- `headline` is a string
    defineForm(custom.byName.headline, {initialValue: 42})
    // @ts-expect-error -- a number input on a string type
    defineForm(custom.byName.headline, {components: {input: RatingInput}})
    defineForm(custom.byName.score, {components: {input: RatingInput}, initialValue: 3})
  })

  test('an array of a named primitive type takes a primitive array input', () => {
    defineForm(custom.byName.post, {
      fields: {
        headlines: {components: {input: PrimitivesInput}},
        links: {components: {input: ObjectsInput}},
      },
    })
    // @ts-expect-error -- `headline` is a string
    defineForm(custom.byName.post, {fields: {headlines: {components: {input: ObjectsInput}}}})
    // @ts-expect-error -- `linkList` holds objects
    defineForm(custom.byName.post, {fields: {links: {components: {input: PrimitivesInput}}}})
  })

  test('the form for a named array or block type reaches its members', () => {
    defineForm(custom.byName.linkList, {
      of: {link: {icon: () => null, fields: {label: {placeholder: 'Label'}}}},
    })
    // @ts-expect-error -- not a member of `linkList`
    defineForm(custom.byName.linkList, {of: {image: {}}})
    defineForm(custom.byName.paragraph, {
      styles: {h2: {icon: () => null}},
      marks: {decorators: {strong: {icon: () => null}}},
    })
    // @ts-expect-error -- the model has no `h3` style
    defineForm(custom.byName.paragraph, {styles: {h3: {}}})
    // @ts-expect-error -- the compiler rejects `of` on a field of a named array type
    defineForm(custom.byName.post, {fields: {links: {of: {link: {}}}}})
  })

  test('number, date and datetime fields take a placeholder', () => {
    defineForm(custom.byName.post, {
      fields: {score: {placeholder: '0–10'}, publishedAt: {placeholder: 'When'}},
    })
    defineForm(article, {fields: {publishWindow: {fields: {start: {placeholder: 'From'}}}}})
    // @ts-expect-error -- a boolean has no placeholder
    defineForm(article, {fields: {featured: {placeholder: 'Yes'}}})
  })
})

describe('groups and fieldsets', () => {
  test('group visibility can be a condition', () => {
    defineForm(article, {
      groups: [{name: 'seo', hidden: ({document}) => document?._type !== 'article'}],
    })
  })

  test('fieldsets take a declared group and conditions', () => {
    defineForm(article, {
      groups: [{name: 'content'}],
      fieldsets: [{name: 'schedule', group: 'content', hidden: () => false, readOnly: true}],
      fields: {publishedAt: {fieldset: 'schedule'}},
    })
    defineForm(article, {
      groups: [{name: 'content'}],
      // @ts-expect-error -- only `content` is declared
      fieldsets: [{name: 'schedule', group: 'meta'}],
    })
  })
})

describe('Portable Text', () => {
  test('a block member takes the common properties', () => {
    defineForm(custom.byName.post, {
      fields: {body: {of: {block: {title: 'Paragraph', description: 'Text', readOnly: true}}}},
    })
  })

  test('styles, lists and decorators the model declares get icons', () => {
    defineForm(custom.byName.post, {
      fields: {
        body: {
          of: {
            block: {
              styles: {h2: {title: 'Heading 2', icon: () => null}},
              lists: {bullet: {icon: () => null}},
              marks: {decorators: {strong: {icon: () => null}}},
            },
          },
        },
      },
    })
    // @ts-expect-error -- the model has no `h3` style
    defineForm(custom.byName.post, {fields: {body: {of: {block: {styles: {h3: {}}}}}}})
    // @ts-expect-error -- the model has no `em` decorator
    defineForm(custom.byName.post, {fields: {body: {of: {block: {marks: {decorators: {em: {}}}}}}}})
    // @ts-expect-error -- the value is the model's
    defineForm(custom.byName.post, {fields: {body: {of: {block: {lists: {bullet: {value: 'x'}}}}}}})
    // @ts-expect-error -- `plain` uses the default styles, which the form cannot change
    defineForm(custom.byName.post, {fields: {plain: {of: {block: {styles: {h2: {}}}}}}})
  })
})

describe('the model', () => {
  test('form-only properties are errors in the model', () => {
    defineModel({
      name: 'impure',
      types: [
        // @ts-expect-error -- `icon` belongs in the form
        defineType({
          name: 'post',
          type: 'document',
          icon: () => null,
          fields: [defineField({name: 'title', type: 'string'})],
        }),
      ],
    })
    defineModel({
      name: 'impure',
      types: [
        // @ts-expect-error -- `hidden` belongs in the form
        defineType({
          name: 'post',
          type: 'document',
          fields: [defineField({name: 'title', type: 'string', hidden: true})],
        }),
      ],
    })
    defineModel({
      name: 'impure',
      types: [
        // @ts-expect-error -- `initialValue` belongs in the form, at any depth
        defineType({
          name: 'post',
          type: 'document',
          fields: [
            defineField({
              name: 'tags',
              type: 'array',
              of: [defineArrayMember({type: 'string', initialValue: 'news'})],
            }),
          ],
        }),
      ],
    })
  })

  test('fields generated with `.map()` keep their names', () => {
    const locales = ['en', 'nb'] as const
    const localized = defineModel({
      name: 'localized',
      types: [
        defineType({
          name: 'page',
          type: 'document',
          fields: locales.map((locale) => defineField({name: `title_${locale}`, type: 'string'})),
        }),
      ],
    })
    defineForm(localized.byName.page, {fields: {title_en: {}, title_nb: {initialValue: 'Tittel'}}})
    // @ts-expect-error -- no `title_de` field
    defineForm(localized.byName.page, {fields: {title_de: {}}})
  })

  test('fields from a runtime list allow any name', () => {
    const locales: string[] = ['en', 'nb']
    const dynamic = defineModel({
      name: 'dynamic',
      types: [
        defineType({
          name: 'page',
          type: 'document',
          fields: locales.map((locale) => defineField({name: `title_${locale}`, type: 'string'})),
        }),
      ],
    })
    defineForm(dynamic.byName.page, {fields: {title_en: {initialValue: 'Title'}}})
    // Names are `title_${string}`, so other prefixes are still caught
    // @ts-expect-error -- not `title_…`
    defineForm(dynamic.byName.page, {fields: {heading: {}}})
  })
})

describe('compatibility', () => {
  test('the output is a standard schema', () => {
    expectTypeOf(toStudioSchema(model, [defineForm(author, {})])).toEqualTypeOf<
      SchemaTypeDefinition[]
    >()
  })

  test('a type made with the `sanity` defineType can get a form', () => {
    const legacy = defineStudioType({
      name: 'legacy',
      type: 'document',
      fields: [defineField({name: 'title', type: 'string'})],
    })
    defineForm(legacy, {fields: {title: {initialValue: 'x'}}})
    // @ts-expect-error -- not a field
    defineForm(legacy, {fields: {heading: {}}})
  })

  test('another layer is checked the same way', () => {
    defineAgentMetadata(seo, {
      purpose: 'Search engine metadata',
      fields: {metaTitle: {purpose: 'The title in search results'}},
    })
    // @ts-expect-error -- not a field of `seo`
    defineAgentMetadata(seo, {fields: {keywords: {purpose: 'x'}}})
  })
})
