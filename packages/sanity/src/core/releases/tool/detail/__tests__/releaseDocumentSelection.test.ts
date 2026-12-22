import {describe, expect, it} from 'vitest'

import {
  findReleaseDocument,
  getSelectedReleaseDocumentId,
  withSelectedReleaseDocument,
} from '../releaseDocumentSelection'
import {type DocumentInRelease} from '../types'
import {documentsInRelease} from './__mocks__/useBundleDocuments.mock'

const row = (id: string, isPending?: boolean): DocumentInRelease => ({
  ...documentsInRelease,
  memoKey: id,
  isPending,
  document: {...documentsInRelease.document, _id: id},
})

describe('getSelectedReleaseDocumentId', () => {
  it('reads the version id from the `document` search param', () => {
    expect(
      getSelectedReleaseDocumentId([
        ['view', 'drafts'],
        ['document', 'versions.rA.article'],
      ]),
    ).toBe('versions.rA.article')
  })

  it('has no selection without the param, or with an empty one', () => {
    expect(getSelectedReleaseDocumentId(undefined)).toBeUndefined()
    expect(getSelectedReleaseDocumentId([['view', 'drafts']])).toBeUndefined()
    expect(getSelectedReleaseDocumentId([['document', '  ']])).toBeUndefined()
  })
})

describe('withSelectedReleaseDocument', () => {
  it('sets the selected document and keeps the other search params', () => {
    expect(withSelectedReleaseDocument([['view', 'drafts']], 'versions.rA.article')).toEqual([
      ['view', 'drafts'],
      ['document', 'versions.rA.article'],
    ])
  })

  it('replaces a selected document', () => {
    expect(
      withSelectedReleaseDocument([['document', 'versions.rA.article']], 'versions.rA.author'),
    ).toEqual([['document', 'versions.rA.author']])
  })

  it('removes the selection', () => {
    expect(
      withSelectedReleaseDocument(
        [
          ['document', 'versions.rA.article'],
          ['view', 'drafts'],
        ],
        undefined,
      ),
    ).toEqual([['view', 'drafts']])
    expect(withSelectedReleaseDocument(undefined, undefined)).toEqual([])
  })
})

describe('findReleaseDocument', () => {
  const documents = [row('versions.rA.article'), row('versions.rA.author')]

  it('finds the row of the selected version', () => {
    expect(findReleaseDocument(documents, 'versions.rA.author')).toBe(documents[1])
  })

  it('finds nothing without a selection, or for a version that is not in the release', () => {
    expect(findReleaseDocument(documents, undefined)).toBeUndefined()
    expect(findReleaseDocument(documents, 'versions.rA.book')).toBeUndefined()
  })

  it('skips a row that is still being added', () => {
    expect(findReleaseDocument([row('versions.rA.book', true)], 'versions.rA.book')).toBeUndefined()
  })
})
