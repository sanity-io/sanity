import {describe, expect, test} from 'vitest'

import {defineCapability} from '../../defineCapability'
import {getCapabilityDocumentAction, getCapabilityDocumentActions} from '../documentAction'

const base = {name: 'review', title: 'Review', description: 'Reviews.', run: () => null}
const forAll = defineCapability({...base, target: 'document'})
const forArticles = defineCapability({...base, target: 'document', documentTypes: ['article']})
const withoutAction = defineCapability({
  ...base,
  target: 'document',
  surfaces: {documentAction: false},
})
const forStudio = defineCapability({...base, target: 'studio'})

describe('getCapabilityDocumentActions', () => {
  test('returns the same component every time', () => {
    expect(getCapabilityDocumentActions([forAll], 'page')).toEqual([
      getCapabilityDocumentAction(forAll),
    ])
  })

  test('follows the document types and leaves out capabilities without an action', () => {
    const all = [forAll, forArticles, withoutAction, forStudio]

    expect(getCapabilityDocumentActions(all, 'article')).toHaveLength(2)
    expect(getCapabilityDocumentActions(all, 'page')).toHaveLength(1)
  })
})
