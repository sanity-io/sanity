import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {releasesUsEnglishLocaleBundle} from '../../../i18n'
import {CardinalityViewPicker} from '../CardinalityViewPicker'
import {type CardinalityView} from '../queryParamUtils'

const NOOP_VIEW_CHANGE = (_view: CardinalityView) => () => undefined

/**
 * Chromatic sentinel for the releases-overview cardinality picker after the
 * ui5 Flex/Text migration: calendar-icon labels when only one view is
 * available, and the bleed menu button when both releases and scheduled
 * drafts are enabled. Fixture flags only — no release store.
 */
export function CardinalityViewPickerStory() {
  return (
    <TestWrapper i18nBundles={[releasesUsEnglishLocaleBundle]} schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 360}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              releases only
            </Text>
            <CardinalityViewPicker
              allReleases={[]}
              cardinalityView="releases"
              isDraftModelEnabled={false}
              isReleasesEnabled
              isScheduledDraftsEnabled={false}
              loading={false}
              onCardinalityViewChange={NOOP_VIEW_CHANGE}
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              scheduled drafts only
            </Text>
            <CardinalityViewPicker
              allReleases={[]}
              cardinalityView="drafts"
              isDraftModelEnabled={false}
              isReleasesEnabled={false}
              isScheduledDraftsEnabled
              loading={false}
              onCardinalityViewChange={NOOP_VIEW_CHANGE}
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              both · menu
            </Text>
            <CardinalityViewPicker
              allReleases={[]}
              cardinalityView="releases"
              isDraftModelEnabled
              isReleasesEnabled
              isScheduledDraftsEnabled
              loading={false}
              onCardinalityViewChange={NOOP_VIEW_CHANGE}
            />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
