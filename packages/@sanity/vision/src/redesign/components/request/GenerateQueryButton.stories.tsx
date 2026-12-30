import {type Meta, type StoryObj} from '@storybook/react-vite'
import {type ReactNode} from 'react'
import {fn, expect, screen, userEvent, within} from 'storybook/test'
import {Box, Eyebrow, Flex, VStack} from 'ui5'

import {HighlightedCode} from '../HighlightedCode'
import {VisionTooltip} from '../VisionTooltip'
import {GenerateQueryButton} from './GenerateQueryButton'

/**
 * Labelled Agent Actions entry point under the query in Vision's query editor. The sparkles
 * icon stays and twinkles now and then, with "Generate" written out beside it.
 * The twinkle is switched off under `prefers-reduced-motion`.
 */
const meta = {
  title: 'Vision/Generate Query Button',
  component: GenerateQueryButton,
  args: {
    text: 'Generate',
    onClick: fn(),
  },
} satisfies Meta<typeof GenerateQueryButton>

export default meta
type Story = StoryObj<typeof meta>

function QueryEndChrome({action}: {action: ReactNode}) {
  return (
    <Box border padding={4} radius={2} style={{maxWidth: 480}}>
      <VStack gap={3}>
        <Eyebrow muted size={1}>
          Query
        </Eyebrow>
        <HighlightedCode code={'*[_type == "author"]'} language="groq" size={1} />
        <Flex>{action}</Flex>
      </VStack>
    </Box>
  )
}

/** Resting control as it sits in the query editor label row. */
export const Default: Story = {
  play: async ({args, canvasElement}) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', {name: 'Generate'})
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalled()
  },
}

/**
 * In-context: under the query's last line, where the control lives, lined up with the
 * query text.
 */
export const UnderQuery: Story = {
  render: (args) => <QueryEndChrome action={<GenerateQueryButton {...args} />} />,
}

/**
 * Wrapped in a tooltip, as the AI credits note wraps it under the query: the
 * tooltip has to reach the underlying button to open on hover.
 */
export const InTooltip: Story = {
  render: (args) => (
    // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- story fixture, not shipped copy
    <VisionTooltip content="Uses AI credits" placement="bottom" portal>
      <GenerateQueryButton {...args} />
    </VisionTooltip>
  ),
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await userEvent.hover(canvas.getByRole('button', {name: 'Generate'}))
    await expect(await screen.findByText('Uses AI credits')).toBeVisible()
  },
}
