import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {Card, Text} from '../../../../kit'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type StringDiff, type StringDiffSegment} from '../../types'
import {DiffCard} from './DiffCard'

const styles = stylex.create({
  roundedCard: {
    display: 'inline',
    borderRadius: primitives['--sanity-radius-1'],
  },
  changeSegment: {
    display: 'inline',
    lineHeight: 'calc(1.25em + 2px)',
    paddingBottom: {'default': null, ':hover': 3},
    backgroundImage: {
      'default': null,
      ':hover':
        'linear-gradient(to bottom, var(--card-bg-color) 0, var(--card-bg-color) 33.333%, currentColor 33.333%, currentColor 100%)',
    },
    backgroundSize: {'default': null, ':hover': '1px 3px'},
    backgroundRepeat: {'default': null, ':hover': 'repeat-x'},
    backgroundPositionY: {'default': null, ':hover': 'bottom'},
    boxShadow: {'default': null, ':hover': '0 0 0 1px var(--card-bg-color)'},
    zIndex: {'default': null, ':hover': 1},
  },
  noDecoration: {
    textDecorationLine: 'none',
  },
  inline: {
    display: 'inline',
  },
})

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
        xstyle={styles.roundedCard}
      >
        <Text as="ins" trim={false} xstyle={[styles.changeSegment, styles.noDecoration]}>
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
        xstyle={styles.roundedCard}
        disableHoverEffect
        tooltip={{description: t('changes.removed-label')}}
      >
        <Text as="del" trim={false} xstyle={styles.changeSegment}>
          {text}
        </Text>
      </DiffCard>
    )
  }

  return (
    <Card as="span" radius={2} xstyle={styles.inline}>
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
