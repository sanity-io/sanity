import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type Annotation, type FieldChangeNode, type FromToIndex} from '../../types'
import {getAnnotationAtPath} from '../annotations/helpers'
import {DiffCard} from './DiffCard'

const styles = stylex.create({
  padded: {
    padding: primitives['--sanity-space-1'],
  },
  // The `ins` and `del` elements carry the text decoration of the change, so they take the font of
  // the text inside them
  mark: {
    font: 'inherit',
  },
  inserted: {
    textDecoration: 'none',
  },
})

function SegmentText(props: {as?: 'ins' | 'del'; children: ReactNode}) {
  const {as, children} = props
  const text = (
    <Text as="div" color="inherit" hasCapsize type="label">
      {children}
    </Text>
  )

  if (as === 'ins') {
    return <ins {...stylex.props(styles.mark, styles.inserted)}>{text}</ins>
  }

  if (as === 'del') {
    return <del {...stylex.props(styles.mark)}>{text}</del>
  }

  return text
}

/** @internal */
export function ChangeTitleSegment(props: {
  change?: FieldChangeNode
  segment: string | FromToIndex
}) {
  const {change, segment} = props

  if (typeof segment === 'string') {
    return (
      <div title={segment}>
        <Text as="div" hasCapsize hasTruncateTooltip={false} maxLines={1} type="label">
          {segment}
        </Text>
      </div>
    )
  }

  const {hasMoved, fromIndex, toIndex, annotation} = segment
  const created = typeof fromIndex === 'undefined'
  const deleted = typeof toIndex === 'undefined'
  if (created) {
    // Item was created
    return <CreatedTitleSegment annotation={annotation} change={change} toIndex={toIndex} />
  }

  if (deleted) {
    // Item was deleted
    return <DeletedTitleSegment annotation={annotation} fromIndex={fromIndex} />
  }

  if (hasMoved && typeof toIndex !== 'undefined' && typeof fromIndex !== 'undefined') {
    // Item was moved
    return <MovedTitleSegment annotation={annotation} fromIndex={fromIndex} toIndex={toIndex} />
  }

  // Changed/unchanged
  const readableIndex = (toIndex || 0) + 1
  return (
    <div {...stylex.props(styles.padded)}>
      <Text as="div" hasCapsize type="label">
        #{readableIndex}
      </Text>
    </div>
  )
}

function CreatedTitleSegment(props: {
  annotation: Annotation | undefined
  change?: FieldChangeNode
  toIndex?: number
}) {
  const {annotation: annotationProp, change, toIndex = 0} = props
  const {t} = useTranslation()
  const readableIndex = toIndex + 1
  const description = t('changes.array.item-added-in-position', {position: readableIndex})
  const content = <>#{readableIndex}</>
  const diffAnnotation = change?.diff ? getAnnotationAtPath(change.diff, []) : undefined
  const annotation = diffAnnotation || annotationProp

  if (annotation) {
    return (
      <DiffCard annotation={annotation} tooltip={{description}} xstyle={styles.padded}>
        <SegmentText as="ins">{content}</SegmentText>
      </DiffCard>
    )
  }

  return (
    <Text as="div" hasCapsize type="label">
      {content}
    </Text>
  )
}

function DeletedTitleSegment(props: {annotation: Annotation | undefined; fromIndex?: number}) {
  const {annotation, fromIndex = 0} = props
  const {t} = useTranslation()
  const readableIndex = fromIndex + 1
  const description = t('changes.array.item-removed-from-position', {position: readableIndex})
  return (
    <DiffCard annotation={annotation || null} tooltip={{description}} xstyle={styles.padded}>
      <SegmentText as="del">#{readableIndex}</SegmentText>
    </DiffCard>
  )
}

function MovedTitleSegment(props: {
  annotation: Annotation | undefined
  fromIndex: number
  toIndex: number
}) {
  const {annotation, fromIndex, toIndex} = props
  const {t} = useTranslation()
  const indexDiff = toIndex - fromIndex
  const indexSymbol = indexDiff < 0 ? '↑' : '↓'
  const positions = Math.abs(indexDiff)
  const direction = indexDiff < 0 ? 'up' : 'down'
  const description = t('changes.array.item-moved', {
    count: positions,
    context: direction,
  })

  return (
    <>
      <div {...stylex.props(styles.padded)}>
        <SegmentText>#{toIndex + 1}</SegmentText>
      </div>
      <DiffCard annotation={annotation} tooltip={{description}} xstyle={styles.padded}>
        <SegmentText>
          {indexSymbol}
          {Math.abs(indexDiff)}
        </SegmentText>
      </DiffCard>
    </>
  )
}
