import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {Surface} from '../../__tests__/storyLayout'
import {ErrorBoundary} from '../ErrorBoundary'

function ThrowingField(): never {
  throw new Error("Cannot read properties of undefined (reading 'title')")
}

/**
 * The studio's `ui-components` ErrorBoundary. It routes caught render errors to the workspace
 * `onUncaughtError` config (via the workspace context, when one is present) and forwards to the
 * `onCatch` prop. On a caught error the boundary swaps its children for a raw dump of the error
 * message. There is no reset API — once caught,
 * recovery requires remounting the boundary (e.g. bumping a React `key`).
 */
const meta = {
  title: 'UI Components/Error Boundary',
  component: ErrorBoundary,
  decorators: [
    (Story) => (
      <VStack gap={3} padding={5} style={{maxWidth: 480}}>
        <Surface border padding={3}>
          <Text color="inherit" display="block" type="supporting">
            A healthy sibling, unaffected by the crash below.
          </Text>
        </Surface>
        <Surface border padding={3}>
          <Story />
        </Surface>
      </VStack>
    ),
  ],
} satisfies Meta<typeof ErrorBoundary>

export default meta
type Story = StoryObj<typeof meta>

/**
 * A child that throws during render, next to a sibling that stays alive: the
 * boundary contains the failure to its own subtree and renders the caught
 * fallback (the raw error message) in place of its children.
 */
export const Caught: Story = {
  args: {
    onCatch: () => null,
    children: <ThrowingField />,
  },
}
