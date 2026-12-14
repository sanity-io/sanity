import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import {clsx} from 'clsx'
import {
  type ElementType,
  type HTMLProps,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useId,
  useRef,
} from 'react'
import {KitTabListContext} from 'sanity/_singletons'

import {renderIcon} from '../controls/internal/renderIcon'
import {text as textStyle} from '../menu/text.css'
import {type MenuTone} from '../menu/types'
import {baseValue, propsClassName, setRef} from '../menu/utils'
import {
  gapDefs,
  paddingDefs,
  type PaddingProps,
  type Radius,
  resolveProps,
  type Responsive,
  shapeDefs,
  type Space,
} from '../props'
import {tab, tabContent, tabEllipsis, tabIcon, tabLabel, tabMuted} from './Tab.css'
import {tabTone} from './tabTone.css'

/** @public */
export interface TabOwnProps extends PaddingProps {
  /** The id of the `TabPanel` this tab shows */
  'aria-controls': string
  'id': string
  /** Moves the keyboard focus to the tab when it turns `true`, as `TabList` does for arrow keys */
  'focused'?: boolean
  'fontSize'?: number | number[]
  'gap'?: Responsive<Space>
  'icon'?: ElementType | ReactNode
  'iconRight'?: ElementType | ReactNode
  'label'?: ReactNode
  /** Writes the label in the muted color of the tab's state */
  'muted'?: boolean
  'radius'?: Responsive<Radius>
  'selected'?: boolean
  'tone'?: MenuTone
}

/** @public */
export type TabProps = TabOwnProps &
  Omit<
    HTMLProps<HTMLButtonElement>,
    'as' | 'children' | 'label' | 'type' | 'width' | keyof TabOwnProps
  >

/**
 * A tab of a `TabList`. The selected tab is the one with `selected`, which is in the tab order
 * and which `aria-selected` marks. Pass `id` and `aria-controls` to tie it to its `TabPanel`.
 *
 * @public
 */
export function Tab(props: TabProps) {
  const {
    className,
    disabled,
    focused,
    fontSize: fontSizeProp = 1,
    gap = 3,
    icon,
    iconRight,
    label,
    muted,
    onBlur,
    onFocus,
    padding = 2,
    paddingBottom,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingX,
    paddingY,
    radius = 2,
    ref: forwardedRef,
    selected,
    style,
    tone = 'default',
    ...rest
  } = props

  const inList = use(KitTabListContext)
  const value = useId()
  const elementRef = useRef<HTMLButtonElement | null>(null)
  const focusedRef = useRef(false)
  const fontSize = baseValue(fontSizeProp) ?? 1

  const handleRef = useCallback(
    (element: HTMLButtonElement | null) => {
      elementRef.current = element
      setRef(forwardedRef, element)
    },
    [forwardedRef],
  )

  useEffect(() => {
    if (focused && !focusedRef.current && elementRef.current) {
      elementRef.current.focus()
      focusedRef.current = true
    }
  }, [focused])

  const paddingClassName = propsClassName(
    {padding, paddingX, paddingY, paddingTop, paddingRight, paddingBottom, paddingLeft},
    paddingDefs,
  )
  const gapClassName = propsClassName({gap}, gapDefs)
  const shape = resolveProps({radius, className, style}, shapeDefs)

  const elementProps = {
    'data-ui': 'Tab',
    ...rest,
    'aria-selected': selected ? ('true' as const) : ('false' as const),
    'className': clsx(tab, tabTone[disabled ? 'default' : tone], shape.className),
    'data-disabled': disabled ? '' : undefined,
    'data-selected': selected ? '' : undefined,
    'data-tone': disabled ? 'default' : tone,
    'onBlur': (event: React.FocusEvent<HTMLButtonElement>) => {
      focusedRef.current = false
      onBlur?.(event)
    },
    'onFocus': (event: React.FocusEvent<HTMLButtonElement>) => {
      focusedRef.current = true
      onFocus?.(event)
    },
    'ref': handleRef,
    'role': 'tab',
    'style': shape.style,
    'tabIndex': selected ? 0 : -1,
  }

  const content = (icon || label || iconRight) && (
    <span className={clsx(tabContent, paddingClassName, gapClassName)}>
      {icon && (
        <span className={clsx(textStyle, tabIcon)} data-size={fontSize}>
          {renderIcon(icon)}
        </span>
      )}
      {label && (
        <span
          className={clsx(textStyle, tabLabel, muted && tabMuted)}
          data-size={fontSize}
          data-weight="medium"
        >
          <span className={tabEllipsis}>{label}</span>
        </span>
      )}
      {iconRight && (
        <span className={clsx(textStyle, tabIcon)} data-size={fontSize}>
          {renderIcon(iconRight)}
        </span>
      )}
    </span>
  )

  if (inList) {
    return (
      <BaseTabs.Tab {...elementProps} disabled={disabled} value={value}>
        {content}
      </BaseTabs.Tab>
    )
  }

  return (
    <button {...elementProps} disabled={disabled} type="button">
      {content}
    </button>
  )
}
