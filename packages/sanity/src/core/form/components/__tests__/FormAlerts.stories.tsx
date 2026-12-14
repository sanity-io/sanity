import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../../astryx'
import {Alert} from '../Alert'
import {AlertStrip} from '../AlertStrip'
import {Details} from '../Details'

const styles = stylex.create({
  card: {
    maxWidth: '480px',
  },
  suffix: {
    padding: primitives['--sanity-space-3'],
  },
  critical: {
    color: semantic['--sanity-color-badge-critical-fg'],
  },
  caution: {
    color: semantic['--sanity-color-badge-caution-fg'],
  },
})

const SUFFIX = (
  <div {...stylex.props(styles.suffix)}>
    <Text type="supporting" color="inherit" display="block" hasCapsize xstyle={styles.critical}>
      Reset this field
    </Text>
  </div>
)

/**
 * Chromatic sentinel for form alert primitives. Warning vs error tones, suffix divider, closed
 * AlertStrip, and open Details all depend on padding against Card tones. Copy is a fixture (no
 * timestamps).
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
    <StudioCard padding={4} xstyle={styles.card}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text type="label" color="secondary" display="block" hasCapsize>
            alert warning
          </Text>
          <Alert status="warning" title="Incompatible value">
            <Text
              type="supporting"
              color="inherit"
              display="block"
              hasCapsize
              xstyle={styles.caution}
            >
              Expected type string, got number.
            </Text>
          </Alert>
        </VStack>
        <VStack gap={2}>
          <Text type="label" color="secondary" display="block" hasCapsize>
            alert error with suffix
          </Text>
          <Alert status="error" suffix={SUFFIX} title="Could not resolve value">
            <Text
              type="supporting"
              color="inherit"
              display="block"
              hasCapsize
              xstyle={styles.critical}
            >
              The stored value does not match the schema.
            </Text>
          </Alert>
        </VStack>
        <VStack gap={2}>
          <Text type="label" color="secondary" display="block" hasCapsize>
            alert strip closed
          </Text>
          <AlertStrip status="warning" title="Missing keys">
            Array items are missing required _key values.
          </AlertStrip>
        </VStack>
        <VStack gap={2}>
          <Text type="label" color="secondary" display="block" hasCapsize>
            details open
          </Text>
          <Details open title="Validation details">
            <Text type="supporting" color="primary" display="block" hasCapsize>
              Title is required.
            </Text>
          </Details>
        </VStack>
      </VStack>
    </StudioCard>
  ),
}
