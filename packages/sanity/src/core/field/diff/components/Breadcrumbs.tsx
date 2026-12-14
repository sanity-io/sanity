import {Box, Flex, Text} from '@sanity/ui'
import {
  Children,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  startTransition,
  useRef,
  useState,
} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {useClickOutsideEvent} from '../../../../ui-components/hooks/useClickOutsideEvent'
import {Popover} from '../../../../ui-components/popover/Popover'
import {breadcrumbs, collapsedList, expandButton} from './Breadcrumbs.css'

interface BreadcrumbsProps {
  children?: ReactNode
  /** Past this many items, the ones in the middle collapse behind an expand button. */
  maxLength?: number
  separator?: ReactNode
}

/**
 * A row of crumbs with a separator between them. Of a long trail, the first crumbs, an expand
 * button that opens the hidden ones in a popover, and the last crumbs show.
 */
export function Breadcrumbs(props: BreadcrumbsProps) {
  const {children, maxLength, separator} = props
  const [open, setOpen] = useState(false)
  const expandElementRef = useRef<HTMLButtonElement | null>(null)
  const popoverElementRef = useRef<HTMLDivElement | null>(null)

  const collapse = () => startTransition(() => setOpen(false))
  const expand = () => startTransition(() => setOpen(true))

  useClickOutsideEvent(collapse, () => [expandElementRef.current, popoverElementRef.current])

  const rawItems = Children.toArray(children).filter(isValidElement)
  const length = rawItems.length

  let items: ReactElement[] = rawItems
  if (maxLength && length > maxLength) {
    const beforeLength = Math.ceil(maxLength / 2)
    const afterLength = Math.floor(maxLength / 2)

    items = [
      ...rawItems.slice(0, beforeLength - 1),
      <Popover
        key="button"
        constrainSize
        content={
          <Flex
            as="ol"
            className={collapsedList}
            flexDirection="column"
            gap={2}
            overflow="auto"
            padding={2}
          >
            {rawItems.slice(beforeLength - 1, length - afterLength)}
          </Flex>
        }
        open={open}
        placement="top"
        ref={popoverElementRef}
      >
        <Button
          className={expandButton}
          mode="bleed"
          onClick={open ? collapse : expand}
          paddingY={1}
          ref={expandElementRef}
          selected={open}
          text="…"
        />
      </Popover>,
      ...rawItems.slice(length - afterLength),
    ]
  }

  return (
    <ol className={breadcrumbs} data-ui="Breadcrumbs">
      {items.map((item, itemIndex) => (
        // oxlint-disable-next-line no-array-index-key
        <Fragment key={itemIndex}>
          {itemIndex > 0 && (
            <Box aria-hidden as="li" paddingX={2}>
              {separator || (
                <Text muted size={1}>
                  /
                </Text>
              )}
            </Box>
          )}
          <Box as="li">{item}</Box>
        </Fragment>
      ))}
    </ol>
  )
}
