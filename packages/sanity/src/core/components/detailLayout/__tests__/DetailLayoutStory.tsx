import {CalendarIcon} from '@sanity/icons/Calendar'
import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import {EditIcon} from '@sanity/icons/Edit'
import {Card} from '@sanity/ui'
import noop from 'lodash-es/noop.js'
import {Text, Flex, VStack} from 'ui5'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Button} from '../../../../ui-components/button/Button'
import {ContextMenuButton} from '../../contextMenuButton/ContextMenuButton'
import {DetailActionRail} from '../DetailActionRail'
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
 * (glyph column alignment, title-leading offset), the bleed back button
 * whose negative margin lines the label up with the pane edge, and the
 * top-right action rail (icon-only secondary, prominent primary, overflow
 * menu) shared by releases and variant-definition pages. Copy is a fixture
 * (no live releases).
 */
export function DetailLayoutStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 720}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              titled with description
            </Text>
            <Flex alignItems="flex-start" gap={4} justifyContent="space-between">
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
            </Flex>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              placeholder title
            </Text>
            <DetailIdentity title={undefined} titlePlaceholder="Untitled release" />
          </VStack>
          <Flex alignItems="flex-start" flexDirection="column" gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              back button
            </Text>
            <DetailBackButton onClick={noop} text="Back to all releases" />
            <DetailBackButton onClick={noop} text="Back to all variants" />
          </Flex>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              action rail
            </Text>
            <Flex justifyContent="flex-end">
              <DetailActionRail
                secondary={
                  <Button
                    icon={EditIcon}
                    mode="bleed"
                    onClick={noop}
                    tooltipProps={{content: 'Edit details'}}
                  />
                }
                primary={<Button onClick={noop} text="Run release" tone="positive" />}
                menu={<ContextMenuButton onClick={noop} />}
              />
            </Flex>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
