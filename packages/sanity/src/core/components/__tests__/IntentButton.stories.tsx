import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {EditIcon} from '@sanity/icons/Edit'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {type StateTone} from '../../../ui-components/_shared/tones'
import {StudioCard} from '../../astryx'
import {IntentButton} from '../IntentButton'

const TONES: StateTone[] = ['default', 'primary', 'positive', 'caution', 'critical']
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
    <VStack gap={8}>
      <HStack align="center" gap={3}>
        {TONES.map((tone) => (
          <VStack gap={3} key={tone}>
            <IntentButton intent="edit" params={PARAMS} text="Edit" tone={tone} />
            <Text
              as="div"
              type="supporting"
              size="xsm"
              color="secondary"
              hasCapsize
              justify="center"
            >
              {tone}
            </Text>
          </VStack>
        ))}
      </HStack>
      <HStack align="center" gap={5}>
        <VStack gap={3}>
          <IntentButton intent="edit" mode="ghost" params={PARAMS} text="Edit author" />
          <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize justify="center">
            enabled: anchor with href
          </Text>
        </VStack>
        <VStack gap={3}>
          <IntentButton disabled intent="edit" mode="ghost" params={PARAMS} text="Edit author" />
          <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize justify="center">
            disabled: aria-disabled link
          </Text>
        </VStack>
      </HStack>
      <StudioCard padding={2} radius={2} shadow={1} style={{maxWidth: 420}}>
        <HStack align="center" gap={3} paddingInlineStart={2}>
          <VStack gap={2} style={{flex: 1}}>
            <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
              Author
            </Text>
            <Text
              as="div"
              type="label"
              color="inherit"
              hasCapsize
              maxLines={1}
              hasTruncateTooltip={false}
            >
              Leo Tolstoy
            </Text>
          </VStack>
          <IntentButton
            icon={EditIcon}
            intent="edit"
            mode="ghost"
            params={PARAMS}
            text="Open author"
          />
        </HStack>
      </StudioCard>
    </VStack>
  ),
}
