import {type ReleaseDocument} from '@sanity/client'
import {describe, expect, it} from 'vitest'

import {type TargetPerspective} from '../../../../../../core/perspective/types'
import {type DocumentBannerId} from '../../../documentPanel/banners/types'
import {bannerOffersAddToRelease} from '../bannerOffersAddToRelease'

function release(state: ReleaseDocument['state'], releaseType: 'asap' | 'scheduled') {
  return {
    _id: '_.releases.rSummer',
    _type: 'system.release',
    name: 'rSummer',
    state,
    metadata: {title: 'Summer sale', releaseType},
  } as ReleaseDocument
}

const openRelease = release('active', 'asap')
const scheduledRelease = release('scheduled', 'scheduled')

describe('bannerOffersAddToRelease', () => {
  it.each<[DocumentBannerId | undefined, TargetPerspective, boolean]>([
    ['document-not-in-release', openRelease, true],
    ['document-not-in-release', 'agent-abc123', true],
    ['document-not-in-release', scheduledRelease, false],
    ['document-not-in-variant', openRelease, true],
    ['document-not-in-variant', scheduledRelease, false],
    ['document-not-in-variant', 'drafts', false],
    ['document-not-in-variant', 'published', false],
    ['see-draft', openRelease, false],
    [undefined, openRelease, false],
  ])('%s in %o: %s', (bannerId, selectedPerspective, expected) => {
    expect(bannerOffersAddToRelease(bannerId, selectedPerspective)).toBe(expected)
  })
})
