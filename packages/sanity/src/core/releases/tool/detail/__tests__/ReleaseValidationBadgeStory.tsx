import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {releasesUsEnglishLocaleBundle} from '../../../i18n'
import {ReleaseValidationBadge} from '../ReleaseValidationBadge'
import {type DocumentInRelease} from '../types'

function bundleDoc({
  id,
  isValidating = false,
  hasError = false,
}: {
  id: string
  isValidating?: boolean
  hasError?: boolean
}): DocumentInRelease {
  return {
    memoKey: id,
    document: {
      _id: id,
      _type: 'article',
      _createdAt: '2024-01-01T00:00:00.000Z',
      _updatedAt: '2024-01-01T00:00:00.000Z',
      _rev: '1',
      publishedDocumentExists: true,
    },
    validation: {isValidating, hasError, validation: []},
  }
}

/**
 * Chromatic sentinel for the release properties validation status after
 * the ui5 Text migration: muted empty copy, default "Validating",
 * positive "Valid", and critical "Errors". Fixture documents only — no
 * live validation or relative time.
 */
export function ReleaseValidationBadgeStory() {
  return (
    <TestWrapper i18nBundles={[releasesUsEnglishLocaleBundle]} schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 320}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              empty
            </Text>
            <ReleaseValidationBadge documents={[]} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              validating
            </Text>
            <ReleaseValidationBadge
              documents={[bundleDoc({id: 'doc-validating', isValidating: true})]}
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              valid
            </Text>
            <ReleaseValidationBadge documents={[bundleDoc({id: 'doc-valid'})]} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              errors
            </Text>
            <ReleaseValidationBadge documents={[bundleDoc({id: 'doc-errors', hasError: true})]} />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
