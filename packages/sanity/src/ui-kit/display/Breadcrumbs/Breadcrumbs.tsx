import {clsx} from 'clsx'
import {
  Children,
  type ComponentPropsWithRef,
  Fragment,
  isValidElement,
  lazy,
  type ReactElement,
  type ReactNode,
  Suspense,
  useState,
} from 'react'

import {gapDefs, paddingDefs, type Responsive, type Space} from '../../props'
import {resolveKitProps} from '../../typography/resolveKitProps'
import {Text} from '../../typography/Text/Text'
import {breadcrumbs, expand, item} from './Breadcrumbs.css'

const CollapsedItems = lazy(() => import('./CollapsedItems'))

const separatorDefs = {paddingX: paddingDefs.paddingX}
const hiddenDefs = {...paddingDefs, ...gapDefs}

/** @beta */
export interface BreadcrumbsProps extends Omit<ComponentPropsWithRef<'ol'>, 'type'> {
  /** The space on both sides of a separator. Defaults to `2`. */
  gap?: Responsive<Space>
  /** How many items show before the rest collapse behind a button that opens them */
  maxLength?: number
  /** Defaults to a muted `/` */
  separator?: ReactNode
  /** @deprecated Use `gap` instead */
  space?: never
}

/**
 * A trail of links, separated, that collapses its middle when it is longer than `maxLength`.
 * @beta
 */
export function Breadcrumbs({
  children,
  className,
  gap = 2,
  maxLength,
  separator,
  ...props
}: BreadcrumbsProps) {
  const [open, setOpen] = useState(false)
  const rawItems = Children.toArray(children).filter(isValidElement)
  const len = rawItems.length
  const separatorClassName = resolveKitProps({paddingX: gap}, separatorDefs).className
  const hidden = resolveKitProps({padding: gap, gap}, hiddenDefs)

  let items: ReactElement[] = rawItems
  if (maxLength && len > maxLength) {
    const beforeLength = Math.ceil(maxLength / 2)
    const afterLength = Math.floor(maxLength / 2)

    items = [
      ...rawItems.slice(0, beforeLength - 1),
      <Suspense
        key="button"
        fallback={
          <button className={expand} type="button">
            <Text as="span" size={1} trim>
              …
            </Text>
          </button>
        }
      >
        <CollapsedItems
          className={hidden.className}
          items={rawItems.slice(beforeLength - 1, len - afterLength)}
          onOpenChange={setOpen}
          open={open}
          style={hidden.style}
        />
      </Suspense>,
      ...rawItems.slice(len - afterLength),
    ]
  }

  return (
    <ol data-ui="Breadcrumbs" {...props} className={clsx(breadcrumbs, className)}>
      {items.map((breadcrumb, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <li aria-hidden className={clsx(item, separatorClassName)}>
              {separator || (
                <Text as="span" muted trim>
                  /
                </Text>
              )}
            </li>
          )}
          <li className={item}>{breadcrumb}</li>
        </Fragment>
      ))}
    </ol>
  )
}
