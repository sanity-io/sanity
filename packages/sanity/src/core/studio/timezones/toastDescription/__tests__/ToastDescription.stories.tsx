import {Box, Text, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import ToastDescription from '../ToastDescription'

/**
 * Chromatic sentinel for the time zone toast body: calendar icon inline with
 * the semibold title, and the optional smaller body line below. Copy is a
 * fixture (the real toast formats the selected time zone name).
 */
const meta = {
  title: 'Studio/Time Zone Toast Description',
  component: ToastDescription,
  args: {title: 'Time zone updated'},
} satisfies Meta<typeof ToastDescription>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  render: () => (
    <Box tone="default" padding={4} maxWidth="420px">
      <VStack gap={5}>
        <VStack gap={2}>
          <Text as="div" muted size={1} weight="medium" trim>
            title and body
          </Text>
          <Box tone="default" border padding={3} radius={3}>
            <ToastDescription
              title="Time zone updated"
              body="Scheduled publishing times now display in Europe/Oslo (GMT+1)."
            />
          </Box>
        </VStack>
        <VStack gap={2}>
          <Text as="div" muted size={1} weight="medium" trim>
            title only
          </Text>
          <Box tone="default" border padding={3} radius={3}>
            <ToastDescription title="Time zone updated" />
          </Box>
        </VStack>
      </VStack>
    </Box>
  ),
}
