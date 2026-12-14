import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import noop from 'lodash-es/noop.js'

import {StudioCard} from '../../../astryx'
import {NotFoundScreen} from '../NotFoundScreen'
import {NoToolsScreen} from '../NoToolsScreen'
import {ToolNotFoundScreen} from '../ToolNotFoundScreen'

const FRAME_STYLE = {height: 220}

/**
 * Chromatic sentinel for studio boot/navigation cards after the ui5 Box/Flex
 * migration. These screens mix Box padding with caution/primary Card tones
 * and a ghost button — a combination TypeScript will not catch if Box tokens
 * or icon alignment drift. Copy is hardcoded (no i18n, no timestamps).
 */
const meta = {
  title: 'Studio/Boot Screens',
  component: NoToolsScreen,
} satisfies Meta<typeof NoToolsScreen>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  render: () => (
    <StudioCard padding={4}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text color="secondary" type="supporting" weight="medium" as="div" hasCapsize>
            no tools
          </Text>
          <div style={FRAME_STYLE}>
            <NoToolsScreen />
          </div>
        </VStack>
        <VStack gap={2}>
          <Text color="secondary" type="supporting" weight="medium" as="div" hasCapsize>
            tool not found
          </Text>
          <div style={FRAME_STYLE}>
            <ToolNotFoundScreen toolName="vision" />
          </div>
        </VStack>
        <VStack gap={2}>
          <Text color="secondary" type="supporting" weight="medium" as="div" hasCapsize>
            workspace not found
          </Text>
          <div style={FRAME_STYLE}>
            <NotFoundScreen onNavigateToDefaultWorkspace={noop} />
          </div>
        </VStack>
      </VStack>
    </StudioCard>
  ),
}
