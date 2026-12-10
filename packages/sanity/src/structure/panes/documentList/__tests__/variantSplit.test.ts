import {describe, expect, it} from 'vitest'

import {type DocumentListPaneItem} from '../types'
import {getResolvedId, isDocumentListSectionItem, splitByVariant} from '../variantSplit'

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

describe('splitByVariant', () => {
  it('puts the documents resolved from the variant under the first heading, the rest under the second', () => {
    const rows = splitByVariant([A, B, C], new Set(['versions.v1.a', 'versions.v2.c']), false)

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

  it('leaves out the rows of a collapsed second section but keeps its heading and count', () => {
    const rows = splitByVariant([A, B, C], new Set(['versions.v1.a']), true)

    expect(rows.map((row) => row._id)).toEqual([
      '__section-with-variant',
      'a',
      '__section-without-variant',
    ])
    const heading = rows[2]
    expect(isDocumentListSectionItem(heading) && heading.count).toBe(2)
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
