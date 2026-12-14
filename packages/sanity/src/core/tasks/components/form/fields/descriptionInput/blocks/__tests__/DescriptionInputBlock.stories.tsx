import {Box, Text, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {toneProps} from '../../../../../../../../ui-components/tones/tones'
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
    <Box {...toneProps('default')} padding={4} style={{maxWidth: 360}}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            short
          </Text>
          <DescriptionInputBlock>Review the hero image crop.</DescriptionInputBlock>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            wrapped
          </Text>
          <DescriptionInputBlock>
            A longer task description that should wrap inside the Box padding so a padding-top or
            padding-bottom regression is visible in Chromatic.
          </DescriptionInputBlock>
        </VStack>
      </VStack>
    </Box>
  ),
}
