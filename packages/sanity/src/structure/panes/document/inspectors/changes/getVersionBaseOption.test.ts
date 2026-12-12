import {type TFunction} from 'sanity/i18n'
import {describe, expect, it} from 'vitest'

import {getVersionBaseOption} from './getVersionBaseOption'

const t = ((key: string) => key) as TFunction

describe('getVersionBaseOption', () => {
  it('labels a published base as published', () => {
    expect(getVersionBaseOption({versionBaseId: 'doc-1', selected: true, t})).toEqual({
      label: 'timeline.since-version-base-published',
      selected: true,
    })
  })

  it.each([['drafts.doc-1'], ['versions.rOther.doc-1']])(
    'labels a %s base as the source document',
    (versionBaseId) => {
      expect(getVersionBaseOption({versionBaseId, selected: false, t})).toEqual({
        label: 'timeline.since-version-base-source',
        selected: false,
      })
    },
  )

  it('offers no entry without a base', () => {
    expect(getVersionBaseOption({versionBaseId: null, selected: false, t})).toBeUndefined()
  })
})
