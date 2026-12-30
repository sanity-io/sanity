import {type SanityDocument} from '@sanity/types'
import {of} from 'rxjs'
import {expect, test, vi} from 'vitest'

import {type DocumentStore} from '../../../store/document/document-store'
import {validateRevision} from '../validateRevision'

const current: SanityDocument = {
  _id: 'drafts.a',
  _type: 'article',
  _rev: '2',
  _createdAt: '',
  _updatedAt: '',
}
const snapshot = {
  id: 'a',
  type: 'article',
  version: 'drafts',
  current,
  draft: current,
  published: null,
  revision: '2',
}
const RESULTS = [
  {isValidating: false, revision: '1', validation: []},
  {isValidating: true, revision: '2', validation: []},
  {
    isValidating: false,
    revision: '2',
    validation: [{level: 'error' as const, message: 'Required', path: ['title']}],
  },
]

const createRuntime = (results: typeof RESULTS) => {
  const validation = vi.fn(() => of(...results))
  const pair: Partial<DocumentStore['pair']> = {validation}
  return {documentStore: {pair} as DocumentStore}
}

test('waits for the result of the exact revision', async () => {
  const {signal} = new AbortController()
  await expect(validateRevision(createRuntime(RESULTS), snapshot, signal)).resolves.toMatchObject([
    {message: 'Required'},
  ])
})
