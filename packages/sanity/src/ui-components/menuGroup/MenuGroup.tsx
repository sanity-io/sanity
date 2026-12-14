import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'

import {type IconLike, renderIcon} from '../_shared/icon'
import {selectableVars} from '../_shared/selectable'
import {type StateTone} from '../_shared/tones'
import {Menu} from '../menu/Menu'
import {Popover, type PopoverProps} from '../popover/Popover'
import {Tooltip, type TooltipProps} from '../tooltip/Tooltip'

/** How long the pointer may be away from the row and its submenu before the submenu closes. */
const CLOSE_DELAY_MS = 150

const styles = stylex.create({
  row: {
    appearance: 'none',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    margin: 0,
    padding: primitives['--sanity-space-3'],
    borderWidth: 0,
    borderRadius: primitives['--sanity-radius-2'],
    cursor: 'pointer',
    font: 'inherit',
    outline: 'none',
    textAlign: 'start',
    gap: primitives['--sanity-space-2'],
    backgroundColor: {
      'default': 'var(--_sel-bg)',
      ':hover': 'var(--_sel-hovered-bg)',
      ':focus': 'var(--_sel-hovered-bg)',
      ':active': 'var(--_sel-pressed-bg)',
    },
    color: {
      'default': 'var(--_sel-fg)',
      ':hover': 'var(--_sel-hovered-fg)',
      ':focus': 'var(--_sel-hovered-fg)',
      ':active': 'var(--_sel-pressed-fg)',
    },
  },
  icon: {
    alignItems: 'center',
    color: 'var(--_sel-icon)',
    display: 'flex',
    flex: 'none',
    height: '21px',
    justifyContent: 'center',
    width: '21px',
  },
  text: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  chevron: {
    alignItems: 'center',
    color: 'var(--_sel-icon)',
    display: 'flex',
    flex: 'none',
    height: '21px',
    justifyContent: 'center',
    width: '21px',
  },
  wrapper: {
    display: 'block',
    position: 'relative',
  },
})

/** @internal */
export type MenuGroupProps = {
  icon?: IconLike
  popover?: Omit<PopoverProps, 'content' | 'open'>
  text: ReactNode
  tone?: StateTone
  children?: ReactNode
}

/**
 * Customized menu group: a row that opens a submenu beside it, when the pointer rests on it, when
 * it is clicked, or with the right arrow key.
 *
 * @internal
 */
export const MenuGroup = (
  props: MenuGroupProps &
    Omit<ComponentProps<'button'>, 'as' | 'height' | 'ref' | 'tabIndex' | 'popover'> & {
      tooltipProps?: TooltipProps | null
    },
) => {
  const {
    children: items,
    disabled,
    icon,
    popover: popoverProps,
    text,
    tone = 'default',
    tooltipProps,
    className,
    style,
    ...rest
  } = props
  const [open, setOpen] = useState(false)
  const [row, setRow] = useState<HTMLButtonElement | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const openMenu = () => {
    clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const scheduleClose = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS)
  }
  const closeAndRestoreFocus = () => {
    clearTimeout(closeTimer.current)
    setOpen(false)
    row?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    rest.onKeyDown?.(event)
    if (event.defaultPrevented || disabled) return
    if (event.key === 'ArrowRight' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      event.stopPropagation()
      openMenu()
    }
  }

  const {className: rowClassName, style: rowStyle} = stylex.props(styles.row)
  const {className: wrapperClassName} = stylex.props(styles.wrapper)

  const children = (
    <div
      className={wrapperClassName}
      onBlur={(event) => {
        // The row and the submenu are one unit: only focus that leaves both closes the submenu
        if (!event.currentTarget.contains(event.relatedTarget)) scheduleClose()
      }}
      onFocus={() => clearTimeout(closeTimer.current)}
      onPointerEnter={openMenu}
      onPointerLeave={scheduleClose}
    >
      <button
        aria-expanded={open}
        aria-haspopup="menu"
        data-ui="MenuGroup"
        disabled={disabled}
        role="menuitem"
        tabIndex={-1}
        type="button"
        {...rest}
        className={[rowClassName, className].filter(Boolean).join(' ')}
        onClick={(event) => {
          rest.onClick?.(event)
          openMenu()
        }}
        onKeyDown={handleKeyDown}
        ref={setRow}
        style={{
          ...rowStyle,
          ...selectableVars('selectable', tone, {disabled, pressed: open, transparent: true}),
          ...style,
        }}
      >
        {icon ? <span {...stylex.props(styles.icon)}>{renderIcon(icon, {size: 'md'})}</span> : null}
        <span {...stylex.props(styles.text)}>
          <Text
            color="inherit"
            hasTruncateTooltip={false}
            maxLines={1}
            type="label"
            weight="medium"
          >
            {text}
          </Text>
        </span>
        <span {...stylex.props(styles.chevron)}>
          <ChevronRightIcon />
        </span>
      </button>
      <Popover
        placement="right-start"
        {...popoverProps}
        content={
          open ? (
            <Menu onEscape={closeAndRestoreFocus} shouldFocus={null}>
              {items}
            </Menu>
          ) : null
        }
        open={open}
        referenceElement={row}
      />
    </div>
  )

  if (tooltipProps) {
    return (
      <Tooltip content={tooltipProps?.content} portal {...tooltipProps}>
        {/* This div is needed to make the tooltip work in disabled menu items */}
        <div>{children}</div>
      </Tooltip>
    )
  }

  return children
}
