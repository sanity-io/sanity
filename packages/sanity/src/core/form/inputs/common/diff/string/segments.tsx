import {type StringDiffSegment} from '@sanity/diff'
import {clsx} from 'clsx'
import {
  type ComponentProps,
  type ComponentType,
  type ElementType,
  type PropsWithChildren,
} from 'react'

import {type BadgeTone, type ButtonTone} from '../../../../../../ui-kit'
import {RELEASE_TYPES_TONES} from '../../../../../releases/util/const'
import {getReleaseTone} from '../../../../../releases/util/getReleaseTone'
import {type ProvenanceDiffAnnotation} from '../../../../store/types/diff'
import {segmentToneClass} from './segments.css'

interface StyledSegmentProps extends ComponentProps<'span'> {
  as?: 'del' | 'ins'
  $tone?: ButtonTone
}

function Segment(props: StyledSegmentProps) {
  const {as, $tone, className, ...rest} = props
  const Component = (as ?? 'span') as ElementType

  return (
    <Component
      data-diff-segment=""
      {...rest}
      className={clsx($tone && segmentToneClass[$tone], className)}
    />
  )
}

interface SegmentProps {
  segment: StringDiffSegment<ProvenanceDiffAnnotation>
}

export const DeletedSegment: ComponentType<SegmentProps> = ({segment}) => (
  <Segment
    as="del"
    data-text={segment.text}
    contentEditable={false}
    aria-hidden
    inert
    $tone="critical"
  />
)

export const InsertedSegment: ComponentType<PropsWithChildren<SegmentProps>> = ({
  children,
  segment,
}) => {
  return (
    <Segment as="ins" $tone={segmentTone(segment)}>
      {children}
    </Segment>
  )
}

function segmentTone(segment: StringDiffSegment<ProvenanceDiffAnnotation>): BadgeTone | undefined {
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
