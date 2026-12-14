import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type StringDiff, type StringDiffSegment} from '../../types'
import {DiffCard} from './DiffCard'

const HOVER_UNDERLINE = `linear-gradient(
  to bottom,
  var(--card-bg-color) 0,
  var(--card-bg-color) 33.333%,
  currentColor 33.333%,
  currentColor 100%
)`

const styles = stylex.create({
  rounded: {
    borderRadius: primitives['--sanity-radius-1'],
  },
  segment: {
    backgroundImage: {'default': null, ':hover': HOVER_UNDERLINE},
    backgroundPositionY: {'default': null, ':hover': 'bottom'},
    backgroundRepeat: {'default': null, ':hover': 'repeat-x'},
    backgroundSize: {'default': null, ':hover': '1px 3px'},
    boxShadow: {'default': null, ':hover': '0 0 0 1px var(--card-bg-color)'},
    display: 'inline',
    lineHeight: 'calc(1.25em + 2px)',
    paddingBottom: {'default': null, ':hover': 3},
    zIndex: {'default': null, ':hover': 1},
  },
  inserted: {
    textDecoration: 'none',
  },
  inline: {
    display: 'inline',
  },
})

function ChangeSegment(props: {as: 'ins' | 'del'; children: ReactNode}) {
  const {as: Element, children} = props

  return (
    <Element {...stylex.props(styles.segment, Element === 'ins' && styles.inserted)}>
      <Text as="span" color="inherit" type="body">
        {children}
      </Text>
    </Element>
  )
}

/** @internal */
export function DiffStringSegment(props: {segment: StringDiffSegment}): React.JSX.Element {
  const {segment} = props
  const {text} = segment
  const {t} = useTranslation()

  if (segment.action === 'added') {
    return (
      <DiffCard
        annotation={segment.annotation}
        disableHoverEffect
        tooltip={{description: t('changes.added-label')}}
        as="span"
        xstyle={styles.rounded}
      >
        <ChangeSegment as="ins">{text}</ChangeSegment>
      </DiffCard>
    )
  }

  if (segment.action === 'removed') {
    return (
      <DiffCard
        annotation={segment.annotation}
        as="span"
        disableHoverEffect
        tooltip={{description: t('changes.removed-label')}}
        xstyle={styles.rounded}
      >
        <ChangeSegment as="del">{text}</ChangeSegment>
      </DiffCard>
    )
  }

  return (
    <StudioCard as="span" radius={2} xstyle={styles.inline}>
      {text}
    </StudioCard>
  )
}

/** @internal */
export function DiffString(props: {diff: StringDiff}) {
  const {diff} = props

  return (
    <>
      {(diff.segments || []).map((segment, segmentIndex) => (
        <DiffStringSegment
          // oxlint-disable-next-line no-array-index-key
          key={segmentIndex}
          segment={segment}
        />
      ))}
    </>
  )
}
