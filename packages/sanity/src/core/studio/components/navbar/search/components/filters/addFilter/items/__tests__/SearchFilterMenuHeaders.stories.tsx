import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {StudioCard} from '../../../../../../../../../astryx'
import {mutedStyles} from '../../../../../../../../../form/inputs/arrays/common/typography'
import {type FilterMenuItemHeader} from '../../../../../types'
import {MenuItemHeader} from '../MenuItemHeader'

const DEFAULT_HEADER: FilterMenuItemHeader = {title: 'Document fields', type: 'header'}
const CAUTION_HEADER: FilterMenuItemHeader = {
  title: 'Deprecated fields',
  tone: 'caution',
  type: 'header',
}
const CRITICAL_HEADER: FilterMenuItemHeader = {
  title: 'Invalid filters',
  tone: 'critical',
  type: 'header',
}

/**
 * Chromatic sentinel for add-filter menu section headers after the ui5
 * Box migration. Default / caution / critical Card tones sit under
 * Box paddingTop — a mix TypeScript will not catch. Titles are fixtures.
 */
const meta = {
  title: 'Studio/Search Filter Menu Headers',
  component: MenuItemHeader,
} satisfies Meta<typeof MenuItemHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Tones: Story = {
  args: {item: DEFAULT_HEADER},
  render: () => (
    <StudioCard padding={4} style={{maxWidth: 320}}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
            default
          </Text>
          <MenuItemHeader item={DEFAULT_HEADER} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
            caution
          </Text>
          <MenuItemHeader item={CAUTION_HEADER} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
            critical
          </Text>
          <MenuItemHeader item={CRITICAL_HEADER} />
        </VStack>
      </VStack>
    </StudioCard>
  ),
}
