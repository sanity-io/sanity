import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {Caption} from '../../../../../ui-components/__tests__/storyLayout'
import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {StudioCard} from '../../../../astryx'
import {ReleasesMenuItemIndicator, ReleasesMenuLabelIndicator} from '../ReleasesLayerIndicator'

/**
 * Chromatic sentinel for the releases-menu stack line: a 1px `--card-border-color`
 * connector that first / within / last MenuItem rows and the type-label box
 * share. Painted from props (no live releases). The line is CSS on the
 * wrapper; TypeScript cannot see a token or offset drift.
 */
export function ReleasesLayerIndicatorStory() {
  return (
    <StudioCard padding={4} style={{maxWidth: 320}}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Caption weight="medium">stack line (first / within / last)</Caption>
          <StudioCard padding={1} radius={2} shadow={2}>
            <Menu>
              <ReleasesMenuItemIndicator inRange first last={false} isDefaultPerspective={false}>
                <MenuItem text="First in range" />
              </ReleasesMenuItemIndicator>
              <ReleasesMenuItemIndicator
                inRange
                first={false}
                last={false}
                isDefaultPerspective={false}
              >
                <MenuItem text="Within range" />
              </ReleasesMenuItemIndicator>
              <ReleasesMenuItemIndicator inRange first={false} last isDefaultPerspective={false}>
                <MenuItem text="Last in range" />
              </ReleasesMenuItemIndicator>
            </Menu>
          </StudioCard>
        </VStack>
        <VStack gap={2}>
          <Caption weight="medium">default perspective (taller join)</Caption>
          <StudioCard padding={1} radius={2} shadow={2}>
            <Menu>
              <ReleasesMenuItemIndicator inRange first last={false} isDefaultPerspective>
                <MenuItem text="Published" />
              </ReleasesMenuItemIndicator>
              <ReleasesMenuItemIndicator inRange first={false} last isDefaultPerspective={false}>
                <MenuItem text="Asap release" />
              </ReleasesMenuItemIndicator>
            </Menu>
          </StudioCard>
        </VStack>
        <VStack gap={2}>
          <Caption weight="medium">out of range (no line)</Caption>
          <StudioCard padding={1} radius={2} shadow={2}>
            <Menu>
              <ReleasesMenuItemIndicator
                inRange={false}
                first={false}
                last={false}
                isDefaultPerspective={false}
              >
                <MenuItem text="Filtered out" />
              </ReleasesMenuItemIndicator>
            </Menu>
          </StudioCard>
        </VStack>
        <VStack gap={2}>
          <Caption weight="medium">type label</Caption>
          <StudioCard padding={1} radius={2} shadow={2}>
            <VStack gap={2}>
              <ReleasesMenuLabelIndicator withinRange>
                <Text as="div" color="secondary" hasCapsize type="supporting">
                  ASAP (line through label)
                </Text>
              </ReleasesMenuLabelIndicator>
              <ReleasesMenuLabelIndicator withinRange={false}>
                <Text as="div" color="secondary" hasCapsize type="supporting">
                  Scheduled (no line)
                </Text>
              </ReleasesMenuLabelIndicator>
            </VStack>
          </StudioCard>
        </VStack>
      </VStack>
    </StudioCard>
  )
}
