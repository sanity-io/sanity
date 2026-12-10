import {Button, Card, Flex, Text} from '@sanity/ui'
import {type NavbarProps} from 'sanity'

// Before and after (10 Dec, Faheem): the open beta review is deployed twice, on the same project and dataset.
// - after: main with the open PRs (variants-open-beta-review.sanity.studio)
// - before: main only (variants-open-beta-before.sanity.studio)
// A strip above the navbar says which one this is and opens the same page in the other one, so reviewers can flip between them.
// SANITY_STUDIO_REVIEW_SIDE picks the side at build time; with no side, there is no strip.

type ReviewSide = 'before' | 'after'

const SIDES: Record<ReviewSide, {origin: string; label: string}> = {
  before: {origin: 'https://variants-open-beta-before.sanity.studio', label: 'Before: main today'},
  after: {
    origin: 'https://variants-open-beta-review.sanity.studio',
    label: 'After: main with the open PRs',
  },
}

function readSide(): ReviewSide | null {
  const value = process.env.SANITY_STUDIO_REVIEW_SIDE
  return value === 'before' || value === 'after' ? value : null
}

export const reviewSide = readSide()

// The sanity.studio address opens the studio inside the Sanity dashboard, in a frame. Moving only the frame does nothing
// useful, so the whole tab goes to the other studio's address, which opens it in the dashboard at the same path.
function openOtherSide(other: ReviewSide) {
  const {pathname, search, hash} = window.location
  const url = `${SIDES[other].origin}${pathname}${search}${hash}`
  try {
    ;(window.top ?? window).location.href = url
  } catch {
    window.open(url, '_blank', 'noopener')
  }
}

export function ReviewBuildSwitch(props: NavbarProps) {
  if (!reviewSide) return props.renderDefault(props)
  const other: ReviewSide = reviewSide === 'before' ? 'after' : 'before'
  return (
    <>
      <Card
        tone={reviewSide === 'before' ? 'caution' : 'primary'}
        paddingX={3}
        paddingY={1}
        borderBottom
      >
        <Flex align="center" gap={3} justify="center">
          <Text size={1} weight="medium">
            You are on {SIDES[reviewSide].label}
          </Text>
          <Button
            fontSize={1}
            mode="ghost"
            padding={2}
            text={`Open this page in ${SIDES[other].label}`}
            onClick={() => openOtherSide(other)}
          />
        </Flex>
      </Card>
      {props.renderDefault(props)}
    </>
  )
}
