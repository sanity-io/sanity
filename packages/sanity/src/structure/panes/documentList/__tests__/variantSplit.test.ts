import {describe, expect, it} from 'vitest'

import {type DocumentListPaneItem} from '../types'
import {getBaseId, getResolvedId, isDocumentListSectionItem, splitByVariant} from '../variantSplit'

function item(id: string, originalId?: string): DocumentListPaneItem {
  return {
    _id: id,
    _type: 'book',
    hasPublished: true,
    hasDraft: false,
    ...(originalId ? {_originalId: originalId} : {}),
  }
}

const A = item('a', 'versions.v1.a')
const B = item('b', 'drafts.b')
const C = item('c', 'versions.v2.c')

const OPEN = {'with-variant': false, 'without-variant': false} as const

describe('splitByVariant', () => {
  it('puts the documents with a version for the variant under the first heading, the rest under the second', () => {
    const rows = splitByVariant([A, B, C], new Set(['a', 'c']), OPEN)

    expect(rows.map((row) => row._id)).toEqual([
      '__section-with-variant',
      'a',
      'c',
      '__section-without-variant',
      'b',
    ])
    const [withHeading] = rows
    expect(isDocumentListSectionItem(withHeading) && withHeading.count).toBe(2)
  })

  it('counts a document whose variant version is only a draft, though the list resolved its Default', () => {
    // In the Published perspective the list resolves D to its published Default; it still has a
    // draft version for the variant, as its row's filled mark says
    const D = item('d', 'd')
    const rows = splitByVariant([D, B], new Set(['d']), OPEN)

    expect(rows.map((row) => row._id)).toEqual([
      '__section-with-variant',
      'd',
      '__section-without-variant',
      'b',
    ])
  })

  it('leaves out the rows of a collapsed section but keeps its heading and count', () => {
    const rows = splitByVariant([A, B, C], new Set(['a']), {
      'with-variant': true,
      'without-variant': true,
    })

    expect(rows.map((row) => row._id)).toEqual([
      '__section-with-variant',
      '__section-without-variant',
    ])
    const heading = rows[1]
    expect(isDocumentListSectionItem(heading) && heading.count).toBe(2)
    expect(isDocumentListSectionItem(heading) && heading.collapsed).toBe(true)
  })

  it('does not split when no listed document has the variant: one note, then the rows', () => {
    const rows = splitByVariant([B, A], new Set(), OPEN)
    expect(rows.map((row) => row._id)).toEqual(['__section-note', 'b', 'a'])
    const [note] = rows
    expect(isDocumentListSectionItem(note) && note.note).toBe('none-have')
  })

  it('does not split when every listed document has the variant', () => {
    const rows = splitByVariant([A, C], new Set(['a', 'c']), OPEN)
    expect(rows.map((row) => row._id)).toEqual(['__section-note', 'a', 'c'])
    const [note] = rows
    expect(isDocumentListSectionItem(note) && note.note).toBe('all-have')
  })
})

describe('getBaseId', () => {
  it('names the base document of a variant version, a variant draft, a draft and a published id', () => {
    expect(getBaseId('versions.v1.a')).toBe('a')
    expect(getBaseId('versions.v1.drafts.a')).toBe('a')
    expect(getBaseId('drafts.a')).toBe('a')
    expect(getBaseId('a')).toBe('a')
  })
})

describe('getResolvedId', () => {
  it('reads the id the list resolved the row from, and falls back to the row id', () => {
    expect(getResolvedId(A)).toBe('versions.v1.a')
    expect(getResolvedId(item('d'))).toBe('d')
  })
})

describe('appendGroupByVariantItem', () => {
  const layoutItem = {group: 'layout', action: 'setLayout', title: 'Compact view'}

  it('adds Group by variant, selected as stored, to a list with layout items', async () => {
    const {appendGroupByVariantItem} = await import('../PaneContainer')
    const items = appendGroupByVariantItem({menuItems: [layoutItem], groupByVariant: true})

    expect(items.at(-1)).toMatchObject({
      group: 'grouping',
      action: 'toggleGroupByVariant',
      selected: true,
    })
  })

  it('leaves a menu without layout items as it is', async () => {
    const {appendGroupByVariantItem} = await import('../PaneContainer')
    const menuItems = [{action: 'createSomething', title: 'Create'}]

    expect(appendGroupByVariantItem({menuItems, groupByVariant: false})).toBe(menuItems)
  })
})
