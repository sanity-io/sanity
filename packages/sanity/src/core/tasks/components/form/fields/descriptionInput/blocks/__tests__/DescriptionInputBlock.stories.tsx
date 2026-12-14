import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {StudioCard} from '../../../../../../../astryx'
import {TextWithTone} from '../../../../../../../components/textWithTone/TextWithTone'
import {DescriptionInputBlock} from '../DescriptionInputBlock'

/**
 * Chromatic sentinel for ui5 Box padding on task description blocks
 * (`paddingTop={2} paddingBottom={3}`). Copy is static (no timestamps).
 */
const meta = {
  title: 'Tasks/Description Input Block',
  component: DescriptionInputBlock,
} satisfies Meta<typeof DescriptionInputBlock>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  args: {children: 'Review the hero image crop.'},
  render: () => (
    <StudioCard padding={4} style={{maxWidth: 360}}>
      <VStack gap={8}>
        <VStack gap={2}>
          <TextWithTone tone="neutral" muted size={1} weight="medium">
            short
          </TextWithTone>
          <DescriptionInputBlock>Review the hero image crop.</DescriptionInputBlock>
        </VStack>
        <VStack gap={2}>
          <TextWithTone tone="neutral" muted size={1} weight="medium">
            wrapped
          </TextWithTone>
          <DescriptionInputBlock>
            A longer task description that should wrap inside the Box padding so a padding-top or
            padding-bottom regression is visible in Chromatic.
          </DescriptionInputBlock>
        </VStack>
      </VStack>
    </StudioCard>
  ),
}
