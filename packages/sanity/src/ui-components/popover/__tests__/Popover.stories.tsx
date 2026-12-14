import {Box, Text, Flex, Grid, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {Button} from '../../button/Button'
import {Popover} from '../Popover'

/**
 * The studio's `ui-components` popover: controlled by `open`, anchored to its
 * child or `referenceElement`, and drawn in the browser's top layer with CSS
 * anchor positioning, so it fades in and flips at the viewport edge without a
 * portal. Everything floating in the studio (hover cards, inline pickers) sits
 * on this surface.
 */
const meta = {
  title: 'UI Components/Popover',
  component: Popover,
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

const popoverContent = (
  <Box padding={3} style={{maxWidth: 220}}>
    <VStack gap={3}>
      <Text size={1} weight="medium" as="div" trim={true}>
        Popover content
      </Text>
      <Text size={1} muted as="div" trim={true}>
        Animates in by default.
      </Text>
    </VStack>
  </Box>
)

export const Default: Story = {
  render: () => (
    <Flex alignItems="center" justifyContent="center" style={{minHeight: 240}}>
      <Popover content={popoverContent} open placement="bottom" portal>
        <Button mode="ghost" text="Anchor" />
      </Popover>
    </Flex>
  ),
}

const placementContent = (
  <Box padding={3}>
    <Text size={1} as="div" trim={true}>
      Placement
    </Text>
  </Box>
)

function PlacementCell(props: {placement: 'top' | 'right' | 'bottom' | 'left'}) {
  return (
    <Flex justifyContent="center" paddingY={5}>
      <Popover content={placementContent} open placement={props.placement} portal>
        <Button mode="ghost" text={props.placement} />
      </Popover>
    </Flex>
  )
}

/**
 * The four cardinal placements, all statically open. The popover computes its
 * position from the anchor; generous spacing keeps the open popovers from
 * overlapping each other.
 */
export const Placements: Story = {
  render: () => (
    <Grid gap={6} gridTemplateColumns="repeat(2, minmax(0, 1fr))" paddingX={4} paddingY={6}>
      {(['top', 'right', 'bottom', 'left'] as const).map((placement) => (
        <PlacementCell key={placement} placement={placement} />
      ))}
    </Grid>
  ),
}
