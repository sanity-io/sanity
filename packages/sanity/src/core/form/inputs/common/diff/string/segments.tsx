import {type StringDiffSegment} from '@sanity/diff'
import {clsx} from 'clsx'
import {
  type ComponentProps,
  type ComponentType,
  type ElementType,
  type PropsWithChildren,
} from 'react'

import {type BadgeTone, type ButtonTone} from '../../../../../../ui-components/tones/tones'
import {RELEASE_TYPES_TONES} from '../../../../../releases/util/const'
import {getReleaseTone} from '../../../../../releases/util/getReleaseTone'
import {type ProvenanceDiffAnnotation} from '../../../../store/types/diff'
import {segmentStyle} from './segments.css'

interface StyledSegmentProps extends ComponentProps<'span'> {
  $tone?: ButtonTone
  as?: 'span' | 'del' | 'ins'
}

export function Segment({$tone, as = 'span', className, ...props}: StyledSegmentProps) {
  const Component = as as ElementType<ComponentProps<'span'>>
  return (
    <Component
      {...props}
      className={clsx(segmentStyle, className)}
      data-tone={typeof $tone === 'undefined' ? undefined : $tone}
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
