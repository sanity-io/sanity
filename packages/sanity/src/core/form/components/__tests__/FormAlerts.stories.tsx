import {type Meta, type StoryObj} from '@storybook/react-vite'

import {Box, Card, KitRoot, Text, VStack} from '../../../../kit'
import {Alert} from '../Alert'
import {AlertStrip} from '../AlertStrip'
import {Details} from '../Details'

const SUFFIX = (
  <Box padding={3}>
    <Text size={1} as="div" trim={true} tone="critical">
      Reset this field
    </Text>
  </Box>
)

/**
 * Chromatic sentinel for form alert primitives after the move to the Studio kit. Warning vs error tones, suffix divider, closed
 * AlertStrip, and open Details all depend on Box padding against Card tones
 * — a mix TypeScript will not catch. Copy is a fixture (no timestamps).
 */
const meta = {
  title: 'Form/Alerts',
  component: Alert,
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  args: {title: 'Incompatible value'},
  render: () => (
    <KitRoot>
      <Card padding={4} maxWidth="480px">
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              alert warning
            </Text>
            <Alert status="warning" title="Incompatible value">
              <Text size={1} as="div" trim={true} tone="caution">
                Expected type string, got number.
              </Text>
            </Alert>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              alert error with suffix
            </Text>
            <Alert status="error" suffix={SUFFIX} title="Could not resolve value">
              <Text size={1} as="div" trim={true} tone="critical">
                The stored value does not match the schema.
              </Text>
            </Alert>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              alert strip closed
            </Text>
            <AlertStrip status="warning" title="Missing keys">
              Array items are missing required _key values.
            </AlertStrip>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              details open
            </Text>
            <Details open title="Validation details">
              <Text size={1} as="div" trim={true}>
                Title is required.
              </Text>
            </Details>
          </VStack>
        </VStack>
      </Card>
    </KitRoot>
  ),
}
