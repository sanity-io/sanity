import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type CardTone, Card} from '@sanity/ui'
import {Text, type TextProps, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {Banner} from '../../../../../../document-editor/banners/Banner'
import {DraftsBadge, ReleaseBadge, VariantBadge} from '../VariantBannerChips'

const TONES: CardTone[] = ['transparent', 'primary', 'caution', 'critical', 'suggest']

/**
 * Chromatic sentinel for ui5 Box padding on document-pane Banner chrome
 * (tones, icon, action) and the variant/release/drafts chips that sit in
 * those sentences (lead+chip nowrap, truncated long names). Static copy
 * only. The banner reads the workspace's beta flags, so it renders inside
 * the mock studio.
 */
export function DocumentBannerStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 560}}>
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
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              variant chips
            </Text>
            <Banner
              content={
                <Text size={1} as="div" trim={true}>
                  No version for the <VariantBadge variantLead="variant">EU Store</VariantBadge> in
                  the{' '}
                  <ReleaseBadge releaseLead="release" releaseTone="caution">
                    Spring launch
                  </ReleaseBadge>
                  . Create one in <DraftsBadge draftsTone="caution">Drafts</DraftsBadge>.
                </Text>
              }
              icon={InfoOutlineIcon}
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              truncated chip
            </Text>
            <div style={{maxWidth: 240}}>
              <Banner
                content={
                  <Text size={1} as="div" trim={true}>
                    No{' '}
                    <VariantBadge variantLead="variant">
                      Seasonal campaign with a very long name
                    </VariantBadge>
                  </Text>
                }
                icon={InfoOutlineIcon}
              />
            </div>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
