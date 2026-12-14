import {type Path, type PortableTextTextBlock} from '@sanity/types'
import {Box, Text, VStack} from '@sanity/ui'
import {type CSSProperties, type MouseEvent, useCallback, use} from 'react'
import {DiffContext, ReviewChangesContext} from 'sanity/_singletons'

import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useDiffAnnotationColor} from '../../../../diff/annotations/hooks'
import {DiffTooltip} from '../../../../diff/components/DiffTooltip'
import {isHeader} from '../helpers'
import {type PortableTextDiff} from '../types'
import {restyledBlock, restyledContent} from './Block.css'
import {Blockquote} from './Blockquote'
import {Header} from './Header'
import {Paragraph} from './Paragraph'

const EMPTY_PATH: Path = []

export function Block(props: {
  diff: PortableTextDiff
  block: PortableTextTextBlock
  children: React.JSX.Element
}): React.JSX.Element {
  const {diff, block, children} = props
  const color = useDiffAnnotationColor(diff, EMPTY_PATH)
  const {path: fullPath} = use(DiffContext)
  const {onSetFocus} = use(ReviewChangesContext)
  const {t} = useTranslation()
  const isRemoved = diff.action === 'removed'
  let returned = children

  const handleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      event.stopPropagation()

      if (!isRemoved) {
        onSetFocus(fullPath)
      }
    },
    [fullPath, isRemoved, onSetFocus],
  )

  if (block.style === 'blockquote') {
    returned = <Blockquote>{returned}</Blockquote>
  } else if (block.style && isHeader(block)) {
    returned = <Header style={block.style}>{returned}</Header>
  } else {
    returned = <Paragraph>{returned}</Paragraph>
  }

  let fromStyle: string | undefined
  // If style was changed, indicate that
  if (
    diff.origin.action === 'changed' &&
    diff.origin.fields.style &&
    diff.origin.fields.style.action === 'changed' &&
    diff.origin.fields.style.annotation
  ) {
    fromStyle = diff?.origin?.fromValue?.style

    const style = color
      ? ({'--annotation-bg': color.background, '--annotation-fg': color.text} as CSSProperties)
      : undefined

    returned = (
      <Box
        tone="default"
        className={restyledBlock}
        padding={3}
        border
        radius={2}
        diff-block-action={diff.action}
        data-block-note={`changed_from_style_${fromStyle || 'undefined'}`}
      >
        <VStack gap={2}>
          <DiffTooltip
            annotations={[diff.origin.fields.style?.annotation]}
            diff={diff.origin.fields.style}
          >
            <Text size={0} as="div" trim={true}>
              {t('changes.portable-text.block-style-changed', {fromStyle, toStyle: block.style})}
            </Text>
          </DiffTooltip>
          <Box className={restyledContent} style={style}>
            {returned}
          </Box>
        </VStack>
      </Box>
    )
  }

  return (
    <div
      onClick={handleClick}
      data-diff-block-action={diff.action}
      data-block-note={`changed_from_style_${fromStyle || 'undefined'}`}
    >
      {returned}
    </div>
  )
}
