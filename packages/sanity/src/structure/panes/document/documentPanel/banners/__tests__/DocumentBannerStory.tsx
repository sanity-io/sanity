import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {StudioCard, type StudioCardTone} from '../../../../../../core/astryx'
import {textStyles} from '../../../textStyles'
import {Banner} from '../Banner'

const styles = stylex.create({
  card: {
    maxWidth: 560,
  },
})

const TONES: StudioCardTone[] = ['transparent', 'primary', 'caution', 'critical', 'suggest']

/**
 * Chromatic sentinel for ui5 Box padding on document-pane Banner chrome
 * (tones, icon, action). Static copy only. Shared with the co-located
 * Storybook CSF file. The banner reads the workspace's beta flags, so it
 * renders inside the mock studio.
 */
export function DocumentBannerStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.card}>
        <VStack gap={3}>
          {TONES.map((tone) => (
            <VStack key={tone} gap={2}>
              <Text
                type="supporting"
                color="inherit"
                weight="medium"
                as="div"
                hasCapsize
                xstyle={textStyles.muted}
              >
                tone="{tone}"
              </Text>
              <Banner
                action={{text: 'Review'}}
                content={
                  <Text type="supporting" color="inherit" as="div" hasCapsize>
                    Document has unpublished changes
                  </Text>
                }
                icon={
                  tone === 'caution' || tone === 'critical' ? WarningOutlineIcon : InfoOutlineIcon
                }
                tone={tone}
              />
            </VStack>
          ))}
          <VStack gap={2}>
            <Text
              type="supporting"
              color="inherit"
              weight="medium"
              as="div"
              hasCapsize
              xstyle={textStyles.muted}
            >
              content only
            </Text>
            <Banner
              content={
                <Text type="supporting" color="inherit" as="div" hasCapsize>
                  Linked to Canvas
                </Text>
              }
            />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
