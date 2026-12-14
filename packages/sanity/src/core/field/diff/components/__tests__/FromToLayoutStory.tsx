import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {StudioCard} from '../../../../astryx'
import {FromTo} from '../FromTo'

function DiffSide({label, detail}: {label: string; detail?: string}) {
  return (
    <StudioCard border padding={3} radius={2}>
      <VStack gap={2}>
        <Text as="div" hasCapsize type="label">
          {label}
        </Text>
        {detail && (
          <Text as="div" color="secondary" hasCapsize type="supporting">
            {detail}
          </Text>
        )}
      </VStack>
    </StudioCard>
  )
}

// A two-line "from" next to a one-line "to" so the columns differ in height
// and `align` visibly moves the shorter side.
const TALL_FROM = <DiffSide detail="hero-2023.jpg · 1.2 MB" label="Previous file" />
const SHORT_TO = <DiffSide label="Current file" />

/**
 * Chromatic sentinel for the review-changes FromTo layout after the ui5 Flex
 * migration: inline vs grid column templates, the arrow slot for from+to vs
 * to-only, and `align` (top vs center) on uneven column heights — including
 * the `align="center" layout="grid"` call ImageFieldDiff makes. Labels are
 * fixtures (no document values, no timestamps).
 */
export function FromToLayoutStory() {
  return (
    <StudioCard padding={4} style={{maxWidth: 560}}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            inline, align top (default)
          </Text>
          <FromTo from={TALL_FROM} to={SHORT_TO} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            inline, align center
          </Text>
          <FromTo align="center" from={TALL_FROM} to={SHORT_TO} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            grid from and to (FileFieldDiff)
          </Text>
          <FromTo from={TALL_FROM} layout="grid" to={SHORT_TO} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            grid, align center (ImageFieldDiff)
          </Text>
          <FromTo align="center" from={TALL_FROM} layout="grid" to={SHORT_TO} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            to only
          </Text>
          <FromTo to={<DiffSide label="Added" />} />
        </VStack>
      </VStack>
    </StudioCard>
  )
}
