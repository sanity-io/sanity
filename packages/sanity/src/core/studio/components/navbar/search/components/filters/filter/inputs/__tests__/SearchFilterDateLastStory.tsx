import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {TestWrapper} from '../../../../../../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../../../../../../astryx'
import {mutedStyles} from '../../../../../../../../../form/inputs/arrays/common/typography'
import {SearchProvider} from '../../../../../contexts/search/SearchProvider'
import {SearchFilterDateLastInput} from '../date/DateLast'

const NOOP = () => undefined

/**
 * Chromatic sentinel for the global-search "last N units" filter after the
 * ui5 Flex/Box migration. Number TextInput and unit Select still come from
 * Sanity UI; their radius and the fullscreen font-size bump sit in a Flex
 * gap TypeScript will not catch. Copy comes from the studio locale bundle
 * (no queries, no live dates).
 */
export function SearchFilterDateLastStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 420}}>
        <VStack gap={8}>
          <SearchProvider>
            <VStack gap={2}>
              <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
                seven days
              </Text>
              <SearchFilterDateLastInput onChange={NOOP} value={{unit: 'day', unitValue: 7}} />
            </VStack>
            <VStack gap={2}>
              <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
                empty months
              </Text>
              <SearchFilterDateLastInput onChange={NOOP} value={{unit: 'month', unitValue: null}} />
            </VStack>
          </SearchProvider>
          <SearchProvider fullscreen>
            <VStack gap={2}>
              <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
                two years fullscreen
              </Text>
              <SearchFilterDateLastInput onChange={NOOP} value={{unit: 'year', unitValue: 2}} />
            </VStack>
          </SearchProvider>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
