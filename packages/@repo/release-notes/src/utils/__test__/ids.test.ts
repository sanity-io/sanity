import {describe, expect, test} from 'vitest'

import {getSanityDocumentIdsForBaseVersion} from '../ids'

describe('getSanityDocumentIdsForBaseVersion', () => {
  test('keeps the ids of releases from main as they were before sources existed', () => {
    const baseVersionId = Buffer.from('6.28.0').toString('base64url')
    expect(getSanityDocumentIdsForBaseVersion('6.28.0')).toEqual(
      getSanityDocumentIdsForBaseVersion('6.28.0', 'studio'),
    )
    expect(getSanityDocumentIdsForBaseVersion('6.28.0').releaseId).toBe(`rstudio-${baseVersionId}`)
    expect(getSanityDocumentIdsForBaseVersion('6.28.0').changelogDocumentId.published).toBe(
      `studio-${baseVersionId}`,
    )
  })

  test('gives a maintenance branch ids of its own for the same base version', () => {
    const main = getSanityDocumentIdsForBaseVersion('6.28.0')
    const v6 = getSanityDocumentIdsForBaseVersion('6.28.0', 'studio-v6')

    expect(v6.releaseId).not.toBe(main.releaseId)
    expect(v6.changelogDocumentId.published).not.toBe(main.changelogDocumentId.published)
    expect(v6.apiVersionDocId.published).not.toBe(main.apiVersionDocId.published)
    expect(v6.changelogDocumentId.version).toBe(
      `versions.${v6.releaseId}.${v6.changelogDocumentId.published}`,
    )
  })
})
