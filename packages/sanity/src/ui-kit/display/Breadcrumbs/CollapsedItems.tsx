import {Popover} from '@base-ui/react/popover'
import {clsx} from 'clsx'
import {type CSSProperties, type ReactElement} from 'react'

import {Text} from '../../typography/Text/Text'
import {expand, hiddenItems, item, popup, positioner} from './Breadcrumbs.css'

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
 * them. Loaded on demand, so Base UI's popover stays out of the chunks that render before it.
 */
export default function CollapsedItems({
  className,
  items,
  onOpenChange,
  open,
  style,
}: CollapsedItemsProps) {
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger className={expand} data-ui="BreadcrumbsExpand">
        <Text as="span" size={1} trim>
          …
        </Text>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className={positioner} side="top" sideOffset={4}>
          <Popover.Popup className={popup} data-ui="BreadcrumbsPopup">
            <ol className={clsx(hiddenItems, className)} style={style}>
              {items.map((hiddenItem, index) => (
                <li key={index} className={item}>
                  {hiddenItem}
                </li>
              ))}
            </ol>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
