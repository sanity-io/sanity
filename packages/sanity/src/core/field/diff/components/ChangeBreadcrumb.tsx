import {Icon} from '@astryxdesign/core/Icon'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import * as stylex from '@stylexjs/stylex'
import {Children, Fragment, isValidElement, startTransition, useRef, useState} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Popover} from '../../../../ui-components/popover/Popover'
import {useClickOutsideEvent} from '../../../astryx'
import {mutedStyles} from '../../../form/inputs/arrays/common/typography'
import {type ChangeTitlePath, type FieldChangeNode} from '../../types'
import {ChangeTitleSegment} from './ChangeTitleSegment'

const MAX_LENGTH = 4

const styles = stylex.create({
  list: {
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  item: {
    margin: 0,
    padding: 0,
  },
  separator: {
    paddingInline: primitives['--sanity-space-2'],
  },
  separatorIcon: {
    display: 'block',
  },
  hiddenList: {
    display: 'flex',
    flexDirection: 'column',
    gap: primitives['--sanity-space-2'],
    listStyle: 'none',
    margin: 0,
    overflow: 'auto',
    padding: primitives['--sanity-space-2'],
  },
})

/**
 * The crumbs of a long title path collapse into an ellipsis button, which lists the hidden ones in
 * a popover.
 */
function CollapsedItems({items}: {items: React.ReactNode[]}) {
  const [open, setOpen] = useState(false)
  const expandElementRef = useRef<HTMLButtonElement | null>(null)
  const popoverElementRef = useRef<HTMLDivElement | null>(null)

  const collapse = () => startTransition(() => setOpen(false))
  const expand = () => startTransition(() => setOpen(true))

  useClickOutsideEvent(open ? collapse : false, () => [
    expandElementRef.current,
    popoverElementRef.current,
  ])

  return (
    <Popover
      content={
        <ol {...stylex.props(styles.hiddenList)}>
          {items.map((item, index) => (
            // oxlint-disable-next-line no-array-index-key
            <li key={index} {...stylex.props(styles.item)}>
              {item}
            </li>
          ))}
        </ol>
      }
      open={open}
      placement="top"
      ref={popoverElementRef}
    >
      <Button
        mode="bleed"
        onClick={open ? collapse : expand}
        ref={expandElementRef}
        selected={open}
        style={{margin: '-4px'}}
        text="…"
      />
    </Popover>
  )
}

function getVisibleItems(rawItems: React.ReactNode[]): React.ReactNode[] {
  const len = rawItems.length

  if (len <= MAX_LENGTH) {
    return rawItems
  }

  const beforeLength = Math.ceil(MAX_LENGTH / 2)
  const afterLength = Math.floor(MAX_LENGTH / 2)

  return [
    ...rawItems.slice(0, beforeLength - 1),
    <CollapsedItems key="button" items={rawItems.slice(beforeLength - 1, len - afterLength)} />,
    ...rawItems.slice(len - afterLength),
  ]
}

/** @internal */
export function ChangeBreadcrumb(props: {change?: FieldChangeNode; titlePath: ChangeTitlePath}) {
  const {change, titlePath} = props

  const rawItems = Children.toArray(
    titlePath.map((titleSegment, idx) => {
      const showSegment = typeof titleSegment === 'string' || !change || change.showIndex

      if (!showSegment) {
        return null
      }

      // oxlint-disable-next-line no-array-index-key
      return <ChangeTitleSegment key={idx} change={change} segment={titleSegment} />
    }),
  ).filter(isValidElement)

  const items = getVisibleItems(rawItems)

  return (
    <ol data-ui="Breadcrumbs" {...stylex.props(styles.list)}>
      {items.map((item, itemIndex) => (
        // oxlint-disable-next-line no-array-index-key
        <Fragment key={itemIndex}>
          {itemIndex > 0 && (
            <li aria-hidden {...stylex.props(styles.item, styles.separator)}>
              <Icon
                color="inherit"
                icon={ChevronRightIcon}
                size="md"
                xstyle={[styles.separatorIcon, mutedStyles.text]}
              />
            </li>
          )}
          <li {...stylex.props(styles.item)}>{item}</li>
        </Fragment>
      ))}
    </ol>
  )
}
