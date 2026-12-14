import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {type ReactNode} from 'react'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../astryx'
import {LoadingBlock} from '../LoadingBlock'

/** A fixed-size bordered frame so the block's centring is visible. */
function Region(props: {children: ReactNode}) {
  return (
    <StudioCard border radius={2} style={{height: 140, width: 280}} tone="transparent">
      {props.children}
    </StudioCard>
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
    <VStack gap={5}>
      <HStack gap={5} wrap="wrap">
        <VStack gap={2}>
          <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
            spinner only
          </Text>
          <Region>
            <LoadingBlock />
          </Region>
        </VStack>
        <VStack gap={2}>
          <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
            showText
          </Text>
          <Region>
            <LoadingBlock showText />
          </Region>
        </VStack>
        <VStack gap={2}>
          <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
            custom title
          </Text>
          <Region>
            <LoadingBlock showText title="Fetching documents" />
          </Region>
        </VStack>
      </HStack>
      <VStack gap={2}>
        <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
          fill
        </Text>
        <StudioCard border overflow="hidden" radius={2} style={{width: 320}}>
          <HStack
            align="center"
            justify="between"
            padding={3}
            style={{borderBottom: '1px solid var(--card-border-color)'}}
          >
            <VStack gap={2}>
              <Text as="div" type="supporting" weight="semibold" color="inherit" hasCapsize>
                Anna Karenina
              </Text>
              <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
                Book · Draft
              </Text>
            </VStack>
          </HStack>
          <div style={{position: 'relative', height: 200}}>
            <LoadingBlock fill showText title="Loading document" />
          </div>
        </StudioCard>
      </VStack>
    </VStack>
  ),
}
