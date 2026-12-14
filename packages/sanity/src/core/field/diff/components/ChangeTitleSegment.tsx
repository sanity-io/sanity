import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {Box, Text} from '../../../../kit'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type Annotation, type FieldChangeNode, type FromToIndex} from '../../types'
import {getAnnotationAtPath} from '../annotations/helpers'
import {DiffCard} from './DiffCard'

const styles = stylex.create({
  roundedCard: {
    padding: primitives['--sanity-space-1'],
  },
  annotationText: {
    color: 'inherit',
  },
  noDecoration: {
    textDecorationLine: 'none',
  },
})

/** @internal */
export function ChangeTitleSegment(props: {
  change?: FieldChangeNode
  segment: string | FromToIndex
}) {
  const {change, segment} = props

  if (typeof segment === 'string') {
    return (
      <Box>
        <Text title={segment} size={1} weight="medium" truncate={1} as="div" trim={true}>
          {segment}
        </Text>
      </Box>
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
    <Box padding={1}>
      <Text size={1} weight="medium" as="div" trim={true}>
        #{readableIndex}
      </Text>
    </Box>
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
      <DiffCard annotation={annotation} tooltip={{description}} xstyle={styles.roundedCard}>
        <Text
          size={1}
          weight="medium"
          as="ins"
          xstyle={[styles.annotationText, styles.noDecoration]}
          trim={true}
        >
          {content}
        </Text>
      </DiffCard>
    )
  }

  return (
    <Text size={1} weight="medium" as="div" trim={true}>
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
    <DiffCard annotation={annotation || null} xstyle={styles.roundedCard} tooltip={{description}}>
      <Text size={1} weight="medium" as="del" xstyle={styles.annotationText} trim={true}>
        #{readableIndex}
      </Text>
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
      <Box padding={1}>
        <Text size={1} weight="medium" as="div" xstyle={styles.annotationText} trim={true}>
          #{toIndex + 1}
        </Text>
      </Box>
      <DiffCard annotation={annotation} xstyle={styles.roundedCard} tooltip={{description}}>
        <Text size={1} weight="medium" as="div" xstyle={styles.annotationText} trim={true}>
          {indexSymbol}
          {Math.abs(indexDiff)}
        </Text>
      </DiffCard>
    </>
  )
}
