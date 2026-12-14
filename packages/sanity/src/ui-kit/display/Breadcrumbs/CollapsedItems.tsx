import {clsx} from 'clsx'
import {type CSSProperties, type ReactElement, useState} from 'react'

import {Button} from '../../controls/button/Button'
import {useClickOutsideEvent} from '../../hooks/useClickOutsideEvent'
import {useGlobalKeyDown} from '../../hooks/useGlobalKeyDown'
import {Popover} from '../../overlays/popover/Popover'
import {expand, hiddenItems, item} from './Breadcrumbs.css'

interface CollapsedItemsProps {
  /** The class and inline style of the list, which carry the `gap` of the breadcrumbs */
  className: string | undefined
  items: ReactElement[]
  onOpenChange: (open: boolean) => void
  open: boolean
  style: CSSProperties | undefined
}

/**
 * The button that stands in for the collapsed items of `Breadcrumbs`, and the popover that lists
 * them. Loaded on demand, so the popover stays out of the chunks that render before it.
 */
export default function CollapsedItems({
  className,
  items,
  onOpenChange,
  open,
  style,
}: CollapsedItemsProps) {
  const [buttonElement, setButtonElement] = useState<HTMLButtonElement | null>(null)
  const [popoverElement, setPopoverElement] = useState<HTMLDivElement | null>(null)

  useClickOutsideEvent(open && (() => onOpenChange(false)), () => [buttonElement, popoverElement])
  useGlobalKeyDown((event) => {
    if (open && event.key === 'Escape') onOpenChange(false)
  })

  return (
    <Popover
      constrainSize
      content={
        <ol className={clsx(hiddenItems, className)} style={style}>
          {items.map((hiddenItem, index) => (
            <li key={index} className={item}>
              {hiddenItem}
            </li>
          ))}
        </ol>
      }
      data-ui="BreadcrumbsPopup"
      open={open}
      placement="top"
      portal
      ref={setPopoverElement}
      shadow={2}
    >
      <Button
        className={expand}
        data-ui="BreadcrumbsExpand"
        fontSize={1}
        mode="bleed"
        onClick={() => onOpenChange(!open)}
        padding={1}
        ref={setButtonElement}
        selected={open}
        text="…"
      />
    </Popover>
  )
}
