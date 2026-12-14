import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {Caption, Surface} from '../../__tests__/storyLayout'
import {ProgressIcon} from '../ProgressIcon'

/**
 * A determinate progress indicator: when the total is known, a filling arc
 * says exactly how much is done, not just that something is happening. The
 * pie-style fill sweeps clockwise from 12 o'clock as `progress` goes from `0`
 * to `1` (a fraction, not a percentage). Sized at `1em` and drawn in
 * `currentColor`, it scales and tints with the enclosing text — the studio
 * uses it in `ValidationProgressIndicator` to show validation completing
 * across a release.
 */
const meta = {
  title: 'UI Components/Progress Icon',
  component: ProgressIcon,
  args: {progress: 0.5},
} satisfies Meta<typeof ProgressIcon>

export default meta
type Story = StoryObj<typeof meta>

const FRACTIONS = [0, 0.25, 0.5, 0.75, 1]
const SIZES = [0, 1, 2, 3, 4] as const
const MARGINS = ['-0.3125rem', '-0.375rem', '-0.4375rem', '-0.5rem', '-0.5625rem'] as const

/** The icon at the size of a text size step, trimmed to its drawing as the call sites do. */
function SizedProgressIcon(props: {progress: number; size: (typeof SIZES)[number]}) {
  return (
    <span
      style={{
        color: 'var(--sanity-color-surface-default-icon)',
        display: 'inline-flex',
        fontSize: `var(--sanity-font-text-${props.size}-font-size)`,
        margin: MARGINS[props.size],
      }}
    >
      <ProgressIcon progress={props.progress} />
    </span>
  )
}

/**
 * The sweep from empty to full, the text-size ladder, and the in-context
 * treatment from its call site. Note the known limitation at exactly
 * `progress={1}`: a 360° sweep has coincident start and end points, and an SVG
 * elliptical arc between coincident points draws nothing, so the fill
 * collapses to a sliver instead of a full disc.
 */
export const AllVariants: Story = {
  render: () => (
    <VStack gap={8} padding={5}>
      <HStack align="center" gap={5}>
        {FRACTIONS.map((progress) => (
          <VStack align="center" gap={2} key={progress}>
            <SizedProgressIcon progress={progress} size={4} />
            <Caption>{progress}</Caption>
          </VStack>
        ))}
      </HStack>
      <HStack align="center" gap={5}>
        {SIZES.map((size) => (
          <VStack align="center" gap={2} key={size}>
            <SizedProgressIcon progress={0.66} size={size} />
            <Caption>size {size}</Caption>
          </VStack>
        ))}
      </HStack>
      <HStack>
        <Surface padding={2} style={{borderRadius: 9999}} tone="primary">
          <HStack align="center" gap={2}>
            <span
              style={{
                color: 'var(--sanity-color-surface-primary-icon)',
                display: 'inline-flex',
                fontSize: 'var(--sanity-font-text-1-font-size)',
                margin: MARGINS[1],
              }}
            >
              <ProgressIcon progress={0.4} />
            </span>
            <span style={{fontSize: 'var(--sanity-font-text-1-font-size)'}}>Validating 4 / 10</span>
          </HStack>
        </Surface>
      </HStack>
    </VStack>
  ),
}
