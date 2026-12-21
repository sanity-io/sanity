import {type SanityDocument} from '@sanity/types'

/** What the Content Lake holds while the articles are validated */
export const dataset = [
  {_id: 'author-verified', _type: 'author', name: 'Verified Writer', role: 'staff', verified: true},
  {_id: 'author-unverified', _type: 'author', name: 'New Writer', role: 'guest', verified: false},
  {_id: 'category-news', _type: 'category', title: 'News', slug: {_type: 'slug', current: 'news'}},
  {
    _id: 'category-sport',
    _type: 'category',
    title: 'Sport',
    slug: {_type: 'slug', current: 'sport'},
  },
  {
    _id: 'article-existing',
    _type: 'article',
    title: 'An existing article',
    slug: {_type: 'slug', current: 'taken-slug'},
  },
  {
    _id: 'image-0000000000000000000000000000000000000000-10x10-png',
    _type: 'sanity.imageAsset',
    mimeType: 'image/png',
  },
]

function block(key: string, text: string, extra: Record<string, unknown> = {}) {
  return {
    _type: 'block',
    _key: key,
    style: 'normal',
    markDefs: [],
    children: [{_type: 'span', _key: `${key}-span`, text, marks: []}],
    ...extra,
  }
}

function callout(key: string, message: string) {
  return {_type: 'callout', _key: key, tone: 'note', message}
}

function article(id: string, fields: Record<string, unknown>): SanityDocument {
  return {
    _id: id,
    _type: 'article',
    _rev: `rev-${id}`,
    _createdAt: '2026-12-01T00:00:00Z',
    _updatedAt: '2026-12-01T00:00:00Z',
    ...fields,
  }
}

/** A valid article; each case below breaks something in it */
function validFields(lakeUrl: string): Record<string, unknown> {
  return {
    title: 'A perfectly fine headline',
    slug: {_type: 'slug', current: 'a-fine-headline'},
    status: 'draft',
    author: {_type: 'reference', _ref: 'author-verified'},
    categories: [{_type: 'reference', _ref: 'category-news', _key: 'c1'}],
    tags: ['news', 'politics'],
    body: [block('b1', 'Hello world'), callout('c1', 'Read this first')],
    seo: {_type: 'seo', metaTitle: 'A fine headline'},
    publishWindow: {start: '2027-01-01', end: '2027-01-31'},
    sourceUrl: `${lakeUrl}/moderation/allow`,
  }
}

export interface ArticleCase {
  name: string
  document: SanityDocument
  /** Marker codes the case must produce, so that parity is not vacuous */
  expectCodes: string[]
  expectStatus: 'valid' | 'invalid' | 'pending'
}

export function articleCases(lakeUrl: string): ArticleCase[] {
  const valid = validFields(lakeUrl)
  return [
    {
      name: 'valid article',
      document: article('drafts.article-valid', valid),
      expectCodes: [],
      expectStatus: 'valid',
    },
    {
      name: 'required fields and built-in rules',
      document: article('drafts.article-empty', {
        title: 'TODO',
        slug: {_type: 'slug', current: 'Not A Slug'},
        status: 'archived',
        tags: ['ok', 'ok', 'Not Valid'],
        rating: 7.25,
        seo: {_type: 'seo', metaDescription: 'x'.repeat(200)},
      }),
      expectCodes: [
        'value.required',
        'string.minimum-length',
        'value.not-allowed',
        'array.duplicate-item',
        'string.regex-mismatch',
        'number.maximum',
        'number.precision',
        'custom',
      ],
      expectStatus: 'invalid',
    },
    {
      name: 'custom isUnique with async GROQ',
      document: article('drafts.article-duplicate', {
        ...valid,
        slug: {_type: 'slug', current: 'taken-slug'},
      }),
      expectCodes: ['slug.not-unique'],
      expectStatus: 'invalid',
    },
    {
      name: 'a slug shared with a category',
      document: article('drafts.article-category-slug', {
        ...valid,
        slug: {_type: 'slug', current: 'news'},
      }),
      expectCodes: ['slug.not-unique'],
      expectStatus: 'invalid',
    },
    {
      name: 'the draft of the document that owns the slug',
      document: article('drafts.article-existing', {
        ...valid,
        slug: {_type: 'slug', current: 'taken-slug'},
      }),
      expectCodes: [],
      expectStatus: 'valid',
    },
    {
      name: 'async GROQ on a reference: unverified author',
      document: article('drafts.article-unverified', {
        ...valid,
        author: {_type: 'reference', _ref: 'author-unverified'},
      }),
      expectCodes: ['custom'],
      expectStatus: 'invalid',
    },
    {
      name: 'a reference to a missing document',
      document: article('drafts.article-dangling', {
        ...valid,
        author: {_type: 'reference', _ref: 'author-missing'},
        categories: [{_type: 'reference', _ref: 'category-missing', _key: 'c1'}],
      }),
      expectCodes: ['reference.not-published'],
      expectStatus: 'invalid',
    },
    {
      name: 'document-level rule on context.document',
      document: article('drafts.article-featured', {...valid, featured: true}),
      expectCodes: ['custom'],
      expectStatus: 'invalid',
    },
    {
      name: 'cross-field rules on context.parent',
      document: article('drafts.article-window', {
        ...valid,
        status: 'published',
        publishWindow: {start: '2027-02-01', end: '2027-01-01'},
      }),
      expectCodes: ['date.minimum', 'custom'],
      expectStatus: 'invalid',
    },
    {
      name: 'a window that closes the day it opens is a warning',
      document: article('drafts.article-same-day', {
        ...valid,
        publishWindow: {start: '2027-02-01', end: '2027-02-01'},
      }),
      expectCodes: ['custom'],
      expectStatus: 'valid',
    },
    {
      name: 'Portable Text: annotations, inline objects and the array rule',
      document: article('drafts.article-body', {
        ...valid,
        body: [
          block('b1', 'A link', {
            markDefs: [{_type: 'link', _key: 'l1', href: 'http://insecure.example'}],
            children: [
              {_type: 'span', _key: 's1', text: 'A link', marks: ['l1']},
              {...callout('inline', 'Hi'), _type: 'callout'},
            ],
          }),
          callout('c1', 'First callout'),
          callout('c2', 'Second callout'),
        ],
      }),
      expectCodes: ['string.url.scheme-not-allowed', 'string.minimum-length', 'custom'],
      expectStatus: 'invalid',
    },
    {
      name: 'image fields and options.accept',
      document: article('drafts.article-image', {
        ...valid,
        heroImage: {
          _type: 'image',
          asset: {
            _type: 'reference',
            _ref: 'image-0000000000000000000000000000000000000000-10x10-png',
          },
        },
      }),
      expectCodes: ['custom'],
      expectStatus: 'invalid',
    },
    {
      name: 'a plugin type validated through its model stand-in',
      document: article('drafts.article-accent', {
        ...valid,
        accent: {_type: 'color', hex: '#ff0000', alpha: 0.2},
      }),
      expectCodes: ['custom'],
      expectStatus: 'invalid',
    },
    {
      name: 'external fetch check rejects',
      document: article('drafts.article-blocked', {
        ...valid,
        sourceUrl: `${lakeUrl}/moderation/deny`,
      }),
      expectCodes: ['custom'],
      expectStatus: 'invalid',
    },
    {
      name: 'external fetch check fails, leaving the check pending',
      document: article('drafts.article-unreachable', {
        ...valid,
        sourceUrl: `${lakeUrl}/moderation/fail`,
      }),
      expectCodes: ['validation.exception'],
      expectStatus: 'pending',
    },
    {
      name: 'a field the model does not have',
      document: article('drafts.article-unknown-field', {...valid, legacyHeadline: 'Old'}),
      expectCodes: ['object.unknown-field'],
      expectStatus: 'valid',
    },
  ]
}
