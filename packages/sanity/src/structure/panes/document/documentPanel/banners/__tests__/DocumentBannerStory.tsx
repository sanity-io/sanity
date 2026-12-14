import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Box, Text, type TextProps, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {type CardTone} from '../../../../../../ui-components/tones/tones'
import {Banner} from '../Banner'

const TONES: CardTone[] = ['transparent', 'primary', 'caution', 'critical', 'suggest']

/**
 * Chromatic sentinel for ui5 Box padding on document-pane Banner chrome
 * (tones, icon, action). Static copy only. Shared with the co-located
 * Storybook CSF file. The banner reads the workspace's beta flags, so it
 * renders inside the mock studio.
 */
export function DocumentBannerStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Box padding={4} style={{maxWidth: 560}} tone="default">
        <VStack gap={3}>
          {TONES.map((tone) => (
            <VStack key={tone} gap={2}>
              <Text muted size={1} weight="medium" as="div" trim={true}>
                tone="{tone}"
              </Text>
              <Banner
                action={{text: 'Review'}}
                content={
                  <Text
                    size={1}
                    as="div"
                    trim={true}
                    tone={
                      tone === 'primary' || tone === 'transparent'
                        ? undefined
                        : (tone as TextProps['tone'])
                    }
                    style={tone === 'primary' ? {color: 'var(--card-fg-color)'} : undefined}
                  >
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
            <Text muted size={1} weight="medium" as="div" trim={true}>
              content only
            </Text>
            <Banner
              content={
                <Text size={1} as="div" trim={true}>
                  Linked to Canvas
                </Text>
              }
            />
          </VStack>
        </VStack>
      </Box>
    </TestWrapper>
  )
}
