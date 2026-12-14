import * as stylex from '@stylexjs/stylex'
import {
  Children,
  Fragment,
  type ComponentProps,
  isValidElement,
  type ReactNode,
  type Ref,
  startTransition,
  useRef,
  useState,
} from 'react'

import {useClickOutsideEvent} from '../hooks/useClickOutside'
import {Popover} from '../overlays/Popover'
import {Box} from '../primitives/Box'
import {Button} from '../primitives/Button'
import {type Responsive} from '../primitives/responsive'
import {Stack} from '../primitives/Stack'
import {Text} from '../primitives/Text'
import {type KitOwnProps} from '../primitives/types'
import {sx} from '../sx'

const styles = stylex.create({
  root: {
    display: 'flex',
    alignItems: 'center',
    lineHeight: 0,
    listStyleType: 'none',
    marginBlock: 0,
    marginInline: 0,
    paddingBlock: 0,
    paddingInline: 0,
    whiteSpace: 'nowrap',
  },
  expand: {margin: -4},
})

/** @beta */
export interface BreadcrumbsProps
  extends Omit<ComponentProps<'ol'>, 'children' | 'ref'>, KitOwnProps {
  children?: ReactNode
  /** The space step on both sides of the separator */
  gap?: Responsive<number>
  /** Collapses the middle crumbs behind a button once there are more crumbs than this */
  maxLength?: number
  ref?: Ref<HTMLOListElement>
  separator?: ReactNode
}

/**
 * A row of crumbs, `separator` between them (a slash by default). With `maxLength`, the crumbs in
 * the middle are replaced by a button that lists them in a popover.
 */
export function Breadcrumbs(props: BreadcrumbsProps) {
  const {children, className, gap = 2, maxLength, ref, separator, style, xstyle, ...rest} = props
  const [open, setOpen] = useState(false)
  const expandElementRef = useRef<HTMLButtonElement | null>(null)
  const popoverElementRef = useRef<HTMLDivElement | null>(null)

  const collapse = () => startTransition(() => setOpen(false))
  const expand = () => startTransition(() => setOpen(true))

  useClickOutsideEvent(collapse, () => [expandElementRef.current, popoverElementRef.current])

  const rawItems = Children.toArray(children).filter(isValidElement)
  const length = rawItems.length
  let items: ReactNode[] = rawItems

  if (maxLength && length > maxLength) {
    const beforeLength = Math.ceil(maxLength / 2)
    const afterLength = Math.floor(maxLength / 2)

    items = [
      ...rawItems.slice(0, beforeLength - 1),
      <Popover
        key="button"
        constrainSize
        content={
          <Stack as="ol" overflow="auto" padding={gap} gap={gap}>
            {rawItems.slice(beforeLength - 1, length - afterLength)}
          </Stack>
        }
        open={open}
        placement="top"
        portal
        ref={popoverElementRef}
      >
        <Button
          fontSize={1}
          mode="bleed"
          onClick={open ? collapse : expand}
          padding={1}
          ref={expandElementRef}
          selected={open}
          text="…"
          xstyle={styles.expand}
        />
      </Popover>,
      ...rawItems.slice(length - afterLength),
    ]
  }

  return (
    <ol data-ui="Breadcrumbs" {...rest} {...sx([styles.root, xstyle], className, style)} ref={ref}>
      {items.map((item, itemIndex) => (
        // oxlint-disable-next-line no-array-index-key
        <Fragment key={itemIndex}>
          {itemIndex > 0 && (
            <Box aria-hidden as="li" paddingX={gap}>
              {separator || <Text muted>/</Text>}
            </Box>
          )}
          <Box as="li">{item}</Box>
        </Fragment>
      ))}
    </ol>
  )
}
