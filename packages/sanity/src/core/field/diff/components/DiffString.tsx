import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Card, Text} from '../../../../ui-kit'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type StringDiff, type StringDiffSegment} from '../../types'
import {DiffCard} from './DiffCard'
import {changeSegment, roundedCard} from './DiffString.css'

function RoundedCard({className, ...props}: ComponentProps<'span'>) {
  return <span {...props} className={clsx(roundedCard, className)} />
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
        as={RoundedCard}
      >
        <Text className={changeSegment} as="ins" style={{textDecoration: 'none'}}>
          {text}
        </Text>
      </DiffCard>
    )
  }

  if (segment.action === 'removed') {
    return (
      <DiffCard
        annotation={segment.annotation}
        as={RoundedCard}
        disableHoverEffect
        tooltip={{description: t('changes.removed-label')}}
      >
        <Text className={changeSegment} as="del">
          {text}
        </Text>
      </DiffCard>
    )
  }

  return (
    <Card as="span" radius={2} style={{display: 'inline'}}>
      {text}
    </Card>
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
