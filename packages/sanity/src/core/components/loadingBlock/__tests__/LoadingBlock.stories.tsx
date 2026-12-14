import {Box, Flex, Text, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {type ReactNode} from 'react'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {toneProps} from '../../../../ui-components/tones/tones'
import {LoadingBlock} from '../LoadingBlock'

/** A fixed-size bordered frame so the block's centring is visible. */
function Region(props: {children: ReactNode}) {
  return (
    <Box {...toneProps('transparent')} border height="140px" radius={2} width="280px">
      {props.children}
    </Box>
  )
}

/**
 * A generic loading container: a centred `Spinner` and an optional label. The
 * timing is deliberate anti-flash behaviour: nothing is painted for the first
 * 750ms, then the spinner fades in; with `showText` the label, stacked below
 * the spinner, fades in after 2000ms. `fill` absolutely positions
 * the block over a `position: relative` parent (pane overlays); without it the
 * block stretches to its flow container with a 75px floor. Rendered inside
 * `TestWrapper` because the default "Loading" label resolves through studio
 * i18n. Chromatic captures with animations paused at their end state, so the
 * snapshot shows the settled spinner and label rather than the initial blank.
 */
const meta = {
  title: 'Studio/Loading Block',
  component: LoadingBlock,
  decorators: [
    (Story) => (
      <TestWrapper schemaTypes={[]}>
        <Story />
      </TestWrapper>
    ),
  ],
  parameters: {chromatic: {pauseAnimationAtEnd: true}},
} satisfies Meta<typeof LoadingBlock>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The bare spinner, the spinner with the default label, a custom label, and
 * `fill` covering a taller region the way a pane covers its content while a
 * document resolves.
 */
export const AllVariants: Story = {
  render: () => (
    <VStack gap={4}>
      <Flex gap={4} flexWrap="wrap">
        <VStack gap={2}>
          <Text muted size={0} as="div" trim={true}>
            spinner only
          </Text>
          <Region>
            <LoadingBlock />
          </Region>
        </VStack>
        <VStack gap={2}>
          <Text muted size={0} as="div" trim={true}>
            showText
          </Text>
          <Region>
            <LoadingBlock showText />
          </Region>
        </VStack>
        <VStack gap={2}>
          <Text muted size={0} as="div" trim={true}>
            custom title
          </Text>
          <Region>
            <LoadingBlock showText title="Fetching documents" />
          </Region>
        </VStack>
      </Flex>
      <VStack gap={2}>
        <Text muted size={0} as="div" trim={true}>
          fill
        </Text>
        <Box tone="default" border overflow="hidden" radius={2} width="320px">
          <Flex
            alignItems="center"
            justifyContent="space-between"
            padding={3}
            style={{borderBottom: '1px solid var(--card-border-color)'}}
          >
            <VStack gap={2}>
              <Text size={1} weight="semibold" as="div" trim={true}>
                Anna Karenina
              </Text>
              <Text muted size={0} as="div" trim={true}>
                Book · Draft
              </Text>
            </VStack>
          </Flex>
          <div style={{position: 'relative', height: 200}}>
            <LoadingBlock fill showText title="Loading document" />
          </div>
        </Box>
      </VStack>
    </VStack>
  ),
}
