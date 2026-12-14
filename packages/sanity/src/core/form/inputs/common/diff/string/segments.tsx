import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type StringDiffSegment} from '@sanity/diff'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type PropsWithChildren} from 'react'

import {RELEASE_TYPES_TONES} from '../../../../../releases/util/const'
import {getReleaseTone} from '../../../../../releases/util/getReleaseTone'
import {type ProvenanceDiffAnnotation} from '../../../../store/types/diff'

type SegmentTone =
  | 'default'
  | 'neutral'
  | 'primary'
  | 'positive'
  | 'caution'
  | 'critical'
  | 'suggest'

const styles = stylex.create({
  segment: {
    textDecoration: 'none',
  },
  deleted: {
    '::before': {
      content: 'attr(data-text)',
      textDecoration: 'line-through',
    },
    'opacity': 0.5,
    'textDecoration': 'line-through',
  },
  inserted: {
    textDecoration: 'none',
  },
  default: {
    backgroundColor: semantic['--sanity-color-bleed-default-pressed-bg'],
    color: semantic['--sanity-color-bleed-default-pressed-fg'],
  },
  neutral: {
    backgroundColor: semantic['--sanity-color-bleed-default-pressed-bg'],
    color: semantic['--sanity-color-bleed-default-pressed-fg'],
  },
  primary: {
    backgroundColor: semantic['--sanity-color-bleed-primary-pressed-bg'],
    color: semantic['--sanity-color-bleed-primary-pressed-fg'],
  },
  positive: {
    backgroundColor: semantic['--sanity-color-bleed-positive-pressed-bg'],
    color: semantic['--sanity-color-bleed-positive-pressed-fg'],
  },
  caution: {
    backgroundColor: semantic['--sanity-color-bleed-caution-pressed-bg'],
    color: semantic['--sanity-color-bleed-caution-pressed-fg'],
  },
  critical: {
    backgroundColor: semantic['--sanity-color-bleed-critical-pressed-bg'],
    color: semantic['--sanity-color-bleed-critical-pressed-fg'],
  },
  suggest: {
    backgroundColor: semantic['--sanity-color-bleed-suggest-pressed-bg'],
    color: semantic['--sanity-color-bleed-suggest-pressed-fg'],
  },
})

interface SegmentProps {
  segment: StringDiffSegment<ProvenanceDiffAnnotation>
}

export const DeletedSegment: ComponentType<SegmentProps> = ({segment}) => (
  <del
    {...stylex.props(styles.segment, styles.critical, styles.deleted)}
    data-text={segment.text}
    contentEditable={false}
    aria-hidden
    inert
  />
)

export const InsertedSegment: ComponentType<PropsWithChildren<SegmentProps>> = ({
  children,
  segment,
}) => {
  const tone = segmentTone(segment)

  return (
    <ins {...stylex.props(styles.segment, styles.inserted, tone && styles[tone])}>{children}</ins>
  )
}

function segmentTone(
  segment: StringDiffSegment<ProvenanceDiffAnnotation>,
): SegmentTone | undefined {
  if (
    segment.action !== 'unchanged' &&
    typeof segment.annotation.provenance.bundle !== 'undefined'
  ) {
    if (segment.annotation.provenance.bundle === 'drafts') {
      return RELEASE_TYPES_TONES.asap.tone
    }

    return getReleaseTone(segment.annotation.provenance.bundle)
  }

  return undefined
}
