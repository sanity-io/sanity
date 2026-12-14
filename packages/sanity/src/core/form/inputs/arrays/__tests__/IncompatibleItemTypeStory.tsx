import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {IncompatibleItemType} from '../ArrayOfObjectsInput/List/IncompatibleItemType'
import {mutedStyles} from '../common/typography'

const styles = stylex.create({
  page: {
    maxWidth: 420,
  },
  narrow: {
    maxWidth: 240,
  },
})

/**
 * Chromatic sentinel for incompatible array-item chrome after the ui5 Box
 * migration. The closed prompt pairs a Box icon gutter with a growing
 * zero-basis Box holding ellipsis text — if the migrated Box loses its
 * min-width semantics the ellipsis silently turns into overflow, so one
 * state narrows the card until the prompt actually truncates. Values are
 * fixtures (popover stays closed; Menu/Popover animate).
 */
export function IncompatibleItemTypeStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.page}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text
              display="block"
              type="supporting"
              weight="medium"
              xstyle={mutedStyles.text}
              hasCapsize
            >
              object value
            </Text>
            <IncompatibleItemType value={{_type: 'legacyBlock', title: 'Legacy block'}} />
          </VStack>
          <VStack gap={2}>
            <Text
              display="block"
              type="supporting"
              weight="medium"
              xstyle={mutedStyles.text}
              hasCapsize
            >
              string value
            </Text>
            <IncompatibleItemType value="legacy-string-item" />
          </VStack>
          <VStack gap={2}>
            <Text
              display="block"
              type="supporting"
              weight="medium"
              xstyle={mutedStyles.text}
              hasCapsize
            >
              long type name (ellipsis)
            </Text>
            <div {...stylex.props(styles.narrow)}>
              <IncompatibleItemType
                value={{_type: 'legacyMarketingHeroBannerWithCallToActionBlock', title: 'Legacy'}}
              />
            </div>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
