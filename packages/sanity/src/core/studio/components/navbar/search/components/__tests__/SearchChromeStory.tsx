import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {TestWrapper} from '../../../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../../../astryx'
import {mutedStyles} from '../../../../../../form/inputs/arrays/common/typography'
import {SearchProvider} from '../../contexts/search/SearchProvider'
import {CustomTextInput} from '../common/CustomTextInput'
import {DateIncludeTimeFooter} from '../filters/filter/inputs/date/dateIncludeTimeFooter/DateIncludeTimeFooter'
import {Instructions} from '../Instructions'
import {NoResults} from '../NoResults'
import {SearchHeader} from '../SearchHeader'

const NOOP = () => undefined

/**
 * Chromatic sentinel for the search chrome: the empty-state instructions row (icon + muted copy),
 * the no-results message (two centered muted lines), the calendar include-time footer (label +
 * switch), the text input host (clear button + fill), and the compact vs fullscreen SearchHeader.
 * Copy comes from the studio locale bundle (no live queries, no dates).
 */
export function SearchChromeStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 420}}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
              instructions
            </Text>
            <Instructions />
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
              no results
            </Text>
            <NoResults />
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
              include time off
            </Text>
            <DateIncludeTimeFooter onChange={NOOP} value={false} />
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
              include time on
            </Text>
            <DateIncludeTimeFooter onChange={NOOP} value />
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
              text input empty
            </Text>
            <CustomTextInput
              isLabelHidden
              label="Search"
              onChange={NOOP}
              placeholder="Search"
              value=""
            />
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
              text input filled
            </Text>
            <CustomTextInput
              hasClear
              isLabelHidden
              label="Search"
              onChange={NOOP}
              placeholder="Search"
              value="Acme"
            />
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
              text input fullscreen host
            </Text>
            <CustomTextInput
              hasBackground
              hasClear
              isLabelHidden
              label="Search"
              onChange={NOOP}
              placeholder="Search"
              size="lg"
              value="Acme"
            />
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
              header
            </Text>
            <SearchProvider>
              <SearchHeader />
            </SearchProvider>
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
              header fullscreen
            </Text>
            <SearchProvider fullscreen>
              <SearchHeader onClose={NOOP} />
            </SearchProvider>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
