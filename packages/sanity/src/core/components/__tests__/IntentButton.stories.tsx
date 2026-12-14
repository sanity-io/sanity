import {EditIcon} from '@sanity/icons/Edit'
import {Box, Flex, Text, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {type ButtonTone} from '../../../ui-components/tones/tones'
import {IntentButton} from '../IntentButton'

const TONES: ButtonTone[] = ['default', 'primary', 'positive', 'caution', 'critical']
const PARAMS = {id: 'author-tolstoy', type: 'author'}

/**
 * The `ui-components` `Button` bound to a router intent ("edit this
 * document", "create this type") instead of an `onClick`. Enabled, it renders
 * `as={IntentLink}`: a real anchor whose `href` the router resolves, so the
 * target can be right-clicked, opened in a new tab or copied. Disabled, it
 * renders `as="a" role="link" aria-disabled="true"` with no `href`. Everything
 * cosmetic passes through to `Button`. Rendered inside `TestWrapper` for the
 * router (with an intents route) that `IntentLink` resolves against.
 */
const meta = {
  title: 'Studio/Intent Button',
  component: IntentButton,
  decorators: [
    (Story) => (
      <TestWrapper schemaTypes={[]}>
        <Story />
      </TestWrapper>
    ),
  ],
  args: {intent: 'edit', params: PARAMS, text: 'Edit'},
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/**
 * The tone sweep, the enabled anchor beside the disabled `aria-disabled`
 * link, and the button trailing a reference row where it typically lives.
 */
export const AllVariants: Story = {
  render: () => (
    <VStack gap={5}>
      <Flex alignItems="center" gap={3}>
        {TONES.map((tone) => (
          <VStack gap={3} key={tone}>
            <IntentButton intent="edit" params={PARAMS} text="Edit" tone={tone} />
            <Text align="center" muted size={0} as="div" trim={true}>
              {tone}
            </Text>
          </VStack>
        ))}
      </Flex>
      <Flex alignItems="center" gap={4}>
        <VStack gap={3}>
          <IntentButton intent="edit" mode="ghost" params={PARAMS} text="Edit author" />
          <Text align="center" muted size={0} as="div" trim={true}>
            enabled: anchor with href
          </Text>
        </VStack>
        <VStack gap={3}>
          <IntentButton disabled intent="edit" mode="ghost" params={PARAMS} text="Edit author" />
          <Text align="center" muted size={0} as="div" trim={true}>
            disabled: aria-disabled link
          </Text>
        </VStack>
      </Flex>
      <Box tone="default" padding={2} radius={2} shadow={1} maxWidth="420px">
        <Flex alignItems="center" gap={3} paddingLeft={2}>
          <Box flexBasis="0%" flexGrow={1}>
            <VStack gap={2}>
              <Text muted size={0} as="div" trim={true}>
                Author
              </Text>
              <Text size={1} truncate={1} weight="medium" as="div" trim={true}>
                Leo Tolstoy
              </Text>
            </VStack>
          </Box>
          <IntentButton
            icon={EditIcon}
            intent="edit"
            mode="ghost"
            params={PARAMS}
            text="Open author"
          />
        </Flex>
      </Box>
    </VStack>
  ),
}
