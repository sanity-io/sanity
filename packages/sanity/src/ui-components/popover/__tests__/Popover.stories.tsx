import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {Button} from '../../button/Button'
import {Popover} from '../Popover'

/**
 * The studio's `ui-components` popover, built on the Astryx popover hook. It keeps the contract
 * of the popover the studio had before: it is open when `open` says so, anchored to its child or
 * to `referenceElement`, and the caller closes it. Everything floating in the studio (menus,
 * hover cards, inline pickers) sits on this surface.
 */
const meta = {
  title: 'UI Components/Popover',
  component: Popover,
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

const popoverContent = (
  <VStack gap={3} padding={3} style={{maxWidth: 220}}>
    <Text display="block" type="label" weight="medium">
      Popover content
    </Text>
    <Text color="secondary" display="block" type="supporting">
      Animates in by default.
    </Text>
  </VStack>
)

export const Default: Story = {
  render: () => (
    <HStack align="center" justify="center" style={{minHeight: 240}}>
      <Popover content={popoverContent} open placement="bottom" portal>
        <Button mode="ghost" text="Anchor" />
      </Popover>
    </HStack>
  ),
}

const placementContent = (
  <VStack padding={3}>
    <Text display="block" type="supporting" color="primary">
      Placement
    </Text>
  </VStack>
)

function PlacementCell(props: {placement: 'top' | 'right' | 'bottom' | 'left'}) {
  return (
    <HStack justify="center" paddingBlock={8}>
      <Popover content={placementContent} open placement={props.placement} portal>
        <Button mode="ghost" text={props.placement} />
      </Popover>
    </HStack>
  )
}

/**
 * The four cardinal placements, all statically open. The popover computes its
 * position from the anchor; generous spacing keeps the open popovers from
 * overlapping each other.
 */
export const Placements: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 40,
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        padding: '40px 20px',
      }}
    >
      {(['top', 'right', 'bottom', 'left'] as const).map((placement) => (
        <PlacementCell key={placement} placement={placement} />
      ))}
    </div>
  ),
}
