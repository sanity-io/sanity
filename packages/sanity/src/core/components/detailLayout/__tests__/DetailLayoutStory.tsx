import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import noop from 'lodash-es/noop.js'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../astryx'
import {DetailBackButton} from '../DetailBackButton'
import {DetailIdentity} from '../DetailIdentity'
import {DetailPropertiesPanel} from '../DetailPropertiesPanel'

// Six+ lines / ~450 chars so Chromatic captures the four-line clamp and
// overflow:hidden, not a description that merely sits on the clamp boundary.
const CLAMPED_DESCRIPTION =
  'This description is long enough to overflow the four-line clamp on DetailIdentity. ' +
  'The extra sentences exist so Chromatic captures overflow:hidden, not a description that merely ' +
  'sits on the clamp boundary. Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' +
  'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, ' +
  'quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. ' +
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.'

/**
 * Chromatic sentinel for the post-migration ui5 detail layout: identity
 * (placeholder opacity, four-line overflow clamp), properties panel
 * (glyph column alignment, title-leading offset), and the bleed back
 * button whose negative margin lines the label up with the pane edge.
 * Copy is a fixture (no live releases).
 */
export function DetailLayoutStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 720}}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" type="label" color="secondary" hasCapsize>
              titled with description
            </Text>
            <HStack align="start" gap={5} justify="between">
              <DetailIdentity
                description={CLAMPED_DESCRIPTION}
                title="Summer editorial"
                titleAs="h1"
                titlePlaceholder="Untitled release"
              />
              <DetailPropertiesPanel
                sections={[
                  {
                    title: 'Schedule',
                    rows: [
                      {icon: <CalendarIcon />, label: 'When', value: 'As soon as possible'},
                      {icon: <EarthGlobeIcon />, label: 'Timezone', value: 'Europe/Oslo'},
                    ],
                  },
                  {
                    title: 'Created by',
                    rows: [{label: 'Author', value: 'Ada Lovelace'}],
                  },
                ]}
              />
            </HStack>
          </VStack>
          <VStack gap={2}>
            <Text as="div" type="label" color="secondary" hasCapsize>
              placeholder title
            </Text>
            <DetailIdentity title={undefined} titlePlaceholder="Untitled release" />
          </VStack>
          <VStack align="start" gap={2}>
            <Text as="div" type="label" color="secondary" hasCapsize>
              back button
            </Text>
            <DetailBackButton onClick={noop} text="Back to all releases" />
            <DetailBackButton onClick={noop} text="Back to all variants" />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
