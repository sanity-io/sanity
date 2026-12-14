import {Button as AstryxButton} from '@astryxdesign/core/Button'
import * as stylex from '@stylexjs/stylex'
import {
  type CSSProperties,
  type ElementType,
  type HTMLProps,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from 'react'

import {type IconLike, renderIcon} from '../_shared/icon'
import {selectableStyle, selectableVars} from '../_shared/selectable'
import {spacePx} from '../_shared/space'
import {type StateTone} from '../_shared/tones'
import {Tooltip, type TooltipProps} from '../tooltip/Tooltip'

const styles = stylex.create({
  tooltipWrapper: {
    display: 'inline-flex',
  },
  // A button never shrinks below its label in a flex row, as the `@sanity/ui` button did
  root: {
    flexShrink: 0,
  },
  fill: {
    width: '100%',
  },
  rounded: {
    borderRadius: '9999px',
  },
  dimmed: {
    opacity: 0.5,
  },
  themed: {
    borderStyle: 'solid',
    borderWidth: '1px',
  },
  paddingY: (value: string) => ({
    paddingBlock: value,
  }),
  paddingLeft: (value: string) => ({
    paddingInlineStart: value,
  }),
  justify: (value: string) => ({
    justifyContent: value,
  }),
})

const withoutDestinationCache = new Map<ElementType, ElementType>()

/**
 * Astryx renders a link as `as` only with a destination, and hands it the `href` (and a `to`) it
 * resolved. A caller's own link component, or a plain anchor with no destination, owns its
 * destination, so the one Astryx hands over is dropped.
 */
function withoutDestination(element: ElementType): ElementType {
  let wrapped = withoutDestinationCache.get(element)
  if (!wrapped) {
    const Element = element
    wrapped = function WithoutDestination({
      href: _href,
      to: _to,
      ...rest
    }: Record<string, unknown>) {
      return <Element {...rest} />
    }
    withoutDestinationCache.set(element, wrapped)
  }
  return wrapped
}

/** @internal */
export type ButtonMode = 'default' | 'ghost' | 'bleed'

type BaseButtonProps = {
  /**
   * The element or component the button renders as, such as `'a'` or a router link that resolves
   * its own destination. With an `href`, it is the component the anchor renders as, and an element
   * name has no effect: a button with an `href` renders an anchor.
   */
  as?: ElementType
  icon?: IconLike
  iconRight?: IconLike
  justify?: CSSProperties['justifyContent']
  loading?: boolean
  mode?: ButtonMode
  /** Not used: Astryx sizes the button. Accepted so that a spread of v4 props stays off the DOM. */
  padding?: number
  /** `@sanity/ui` 4 spacing index of the vertical padding. */
  paddingY?: number
  /** `@sanity/ui` 4 spacing index of the leading padding. */
  paddingLeft?: number
  selected?: boolean
  tone?: StateTone
  type?: 'button' | 'reset' | 'submit'
  width?: 'fill'
  size?: 'default' | 'large'
  radius?: 'full'
  /** Not used: Astryx sets the space between the icon and the text. */
  gap?: number
  space?: number
}

type ButtonWithText = {
  text: string
  tooltipProps?: TooltipProps | null
  icon?: IconLike
}

type IconButton = {
  text?: undefined
  icon?: IconLike
  /**
   * When using a button with an icon, tooltipProps are required to enforce consistency in UI.
   */
  tooltipProps: TooltipProps | null
}

/** @internal */
export type ButtonProps = BaseButtonProps & (ButtonWithText | IconButton)

/**
 * The props of a button whose text, icon and tooltip are all optional, for a caller that fills
 * them in itself, such as the buttons of a dialog footer.
 *
 * @internal
 */
export type LooseButtonProps = BaseButtonProps & {
  text?: string
  tooltipProps?: TooltipProps | null
} & Omit<HTMLProps<HTMLButtonElement>, 'as' | 'size' | 'title' | 'width' | 'ref'>

/**
 * Astryx has a variant for the neutral, primary and critical solid button. The other tones, and
 * the ghost and bleed modes, take their colours from the theme through `selectableStyle`.
 */
function resolveVariant(
  mode: ButtonMode,
  tone: StateTone,
): {variant: 'primary' | 'secondary' | 'ghost' | 'destructive'; themed: boolean} {
  if (mode !== 'default') return {variant: 'ghost', themed: true}
  if (tone === 'primary') return {variant: 'primary', themed: false}
  if (tone === 'critical') return {variant: 'destructive', themed: false}
  if (tone === 'default' || tone === 'neutral') return {variant: 'secondary', themed: false}
  return {variant: 'secondary', themed: true}
}

/**
 * Customized Astryx <Button> with pre-defined layout options and the props of the `@sanity/ui`
 * button the studio used before.
 *
 * @internal
 */
export function Button({
  ref,
  size = 'default',
  mode = 'default',
  padding: _padding,
  paddingY,
  paddingLeft,
  tone = 'default',
  tooltipProps,
  as,
  icon,
  iconRight,
  justify,
  loading,
  selected,
  text,
  width,
  radius,
  gap: _gap,
  space: _space,
  disabled,
  style,
  className,
  children,
  ...rest
}: ButtonProps &
  Omit<HTMLProps<HTMLButtonElement>, 'as' | 'size' | 'title' | 'width' | 'ref'> &
  RefAttributes<HTMLButtonElement>) {
  const {variant, themed} = resolveVariant(mode, tone)
  const iconOnly = text === undefined && children === undefined
  const ariaLabel = rest['aria-label']
  const label =
    text ??
    ariaLabel ??
    (typeof tooltipProps?.content === 'string' ? tooltipProps.content : undefined) ??
    ''

  const href = (rest as {href?: string}).href
  // A button that renders as an element or component of the caller's, which finds its destination
  // itself. Astryx renders a disabled link as a button, so a disabled one is kept apart from it
  // and stays a link that does nothing.
  const rendersAsElement = as !== undefined && !href
  const onClick = rest.onClick
  const handleClick = rendersAsElement
    ? (event: MouseEvent<HTMLButtonElement>) => {
        if (disabled) {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        onClick?.(event)
      }
    : onClick
  const xstyle = [
    styles.root,
    themed && selectableStyle,
    themed && styles.themed,
    width === 'fill' && styles.fill,
    radius === 'full' && styles.rounded,
    rendersAsElement && disabled && styles.dimmed,
    paddingY !== undefined && styles.paddingY(spacePx(paddingY)),
    paddingLeft !== undefined && styles.paddingLeft(spacePx(paddingLeft)),
    justify !== undefined && styles.justify(justify),
  ]

  const button = (
    <AstryxButton
      {...(rest as Record<string, unknown>)}
      aria-disabled={rendersAsElement && disabled ? true : rest['aria-disabled']}
      as={rendersAsElement ? withoutDestination(as) : href ? (as as never) : undefined}
      className={className}
      data-selected={selected ? '' : undefined}
      endContent={renderIcon(iconRight) as ReactElement<never> | undefined}
      href={rendersAsElement ? '' : href}
      icon={renderIcon(icon)}
      isDisabled={rendersAsElement ? undefined : disabled}
      isIconOnly={iconOnly && Boolean(icon)}
      isLoading={loading}
      label={label}
      onClick={handleClick}
      ref={ref}
      size={size === 'large' ? 'lg' : 'md'}
      style={{
        ...(themed
          ? selectableVars(mode === 'default' ? 'solid' : mode, tone, {selected, disabled})
          : null),
        ...style,
      }}
      variant={variant}
      xstyle={xstyle as never}
    >
      {children as ReactNode}
    </AstryxButton>
  )

  if (tooltipProps) {
    return (
      <Tooltip content={tooltipProps?.content} portal {...tooltipProps}>
        {/* This span is needed to make the tooltip work in disabled buttons */}
        <span {...stylex.props(styles.tooltipWrapper)}>{button}</span>
      </Tooltip>
    )
  }

  return button
}
