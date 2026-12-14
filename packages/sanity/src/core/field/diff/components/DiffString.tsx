import {Text} from '@sanity/ui'
import {clsx} from 'clsx'

import {toneClassName} from '../../../../ui-components/tones/tones'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type StringDiff, type StringDiffSegment} from '../../types'
import {DiffCard} from './DiffCard'
import {changeSegment, roundedCard, unchangedSegment} from './DiffString.css'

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
        className={roundedCard}
      >
        <Text as="ins" className={changeSegment} style={{textDecoration: 'none'}}>
          {text}
        </Text>
      </DiffCard>
    )
  }

  if (segment.action === 'removed') {
    return (
      <DiffCard
        annotation={segment.annotation}
        as="span"
        className={roundedCard}
        disableHoverEffect
        tooltip={{description: t('changes.removed-label')}}
      >
        <Text as="del" className={changeSegment}>
          {text}
        </Text>
      </DiffCard>
    )
  }

  return <span className={clsx(toneClassName('default'), unchangedSegment)}>{text}</span>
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
