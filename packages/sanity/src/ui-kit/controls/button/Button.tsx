import {clsx} from 'clsx'
import {type KeyboardEvent, type MouseEvent, type ElementType, type ReactNode} from 'react'
import {KitThemeContext} from 'sanity/_singletons'

import {Spinner} from '../../display/Spinner/Spinner'
import {flexParentDefs, gapDefs, paddingDefs, shapeDefs} from '../../props'
import {getKitTheme} from '../../theme/kitTheme'
import {type KitTone} from '../../theme/types'
import {useKitTheme} from '../../theme/useKitTheme'
import {ControlText, type ControlTextWeight} from '../internal/ControlText'
import {renderIcon} from '../internal/renderIcon'
import {resolveControlProps} from '../internal/resolveControlProps'
import {
  type ControlFlexJustify,
  type ControlRadius,
  type ControlScale,
  type PolymorphicProps,
  type SelectableTone,
} from '../types'
import {button, buttonFill, buttonLoading, buttonRow, buttonTextBox} from './Button.css'
import {buttonColors} from './buttonColors.css'

/** @public */
export type ButtonMode = 'default' | 'ghost' | 'bleed'

/** @public */
export type ButtonTextAlign = 'left' | 'right' | 'center'

/** @public */
export type ButtonTone = SelectableTone

/** @public */
export type ButtonWidth = 'fill'

/** The `level` of a `ui5` button: its importance, which picks the mode. @public */
export type ButtonLevel = 'primary' | 'secondary' | 'tertiary'

/** The `density` of a `ui5` button: sets padding and gap together. @public */
export type ButtonDensity = 'regular' | 'loose'

/** @public */
export interface ButtonOwnProps {
  /** Font size of the label and icons, 0-4, or one per breakpoint */
  fontSize?: ControlScale
  mode?: ButtonMode
  /** Icon in the start position: a component (`AddIcon`) or an element */
  icon?: ElementType | ReactNode
  /** Icon in the end position */
  iconRight?: ElementType | ReactNode
  /** The `ui5` spelling of `icon` */
  iconStart?: ElementType | ReactNode
  /** The `ui5` spelling of `iconRight` */
  iconEnd?: ElementType | ReactNode
  justify?: ControlFlexJustify | readonly ControlFlexJustify[]
  /** Shows a spinner over the button and disables it */
  loading?: boolean
  selected?: boolean
  /**
   * The `ui5` prop: sets `aria-pressed` and nothing else. `@sanity/ui` v4's `Button` has no pressed
   * look, it styles `selected` only, so a pressed button is drawn like any other until it is
   * `selected`.
   */
  pressed?: boolean
  gap?: ControlScale
  muted?: boolean
  text?: ReactNode
  textAlign?: ButtonTextAlign
  textWeight?: ControlTextWeight
  tone?: ButtonTone
  type?: 'button' | 'reset' | 'submit'
  width?: ButtonWidth
  /** `ui5` importance: `primary` is a filled button, `secondary` ghost, `tertiary` bleed */
  level?: ButtonLevel
  /** `ui5` spacing: sets padding and gap together */
  density?: ButtonDensity
  /** `ui5` spelling of `width="fill"` */
  fullWidth?: boolean
  padding?: ControlScale
  paddingX?: ControlScale
  paddingY?: ControlScale
  paddingTop?: ControlScale
  paddingRight?: ControlScale
  paddingBottom?: ControlScale
  paddingLeft?: ControlScale
  radius?: ControlRadius
}

/** @public */
export type ButtonProps<E extends ElementType = 'button'> = PolymorphicProps<ButtonOwnProps, E>

function preventDefault(event: MouseEvent) {
  event.preventDefault()
}

function preventEnter(event: KeyboardEvent) {
  if (event.key === 'Enter') event.preventDefault()
}

const LEVEL_MODE = {primary: 'default', secondary: 'ghost', tertiary: 'bleed'} as const

/**
 * The colours of a button that has no tone of its own are the ones of the surface it is on, as in
 * `@sanity/ui` v4: a ghost button in a caution card is a caution button. The theme has no button
 * colours for the neutral surface, which gets the `transparent` ones.
 */
function toneOnSurface(surface: KitTone): keyof (typeof buttonColors)['ghost'] {
  return surface === 'neutral' ? 'transparent' : surface
}

/**
 * A button with the API of `@sanity/ui` v4 `Button` and the additions of `ui5`'s: `iconStart`,
 * `iconEnd`, `level`, `density`, `pressed` and `fullWidth`. A call that passes any of the `ui5`
 * props gets the `ui5` spacing (`density="regular"`, padding 2) instead of v4's (padding 3).
 *
 * @public
 */
export function Button<E extends ElementType = 'button'>(props: ButtonProps<E>) {
  const {
    as,
    children,
    className,
    density,
    disabled,
    fontSize = 1,
    fullWidth,
    gap,
    icon,
    iconEnd,
    iconRight,
    iconStart,
    justify = 'center',
    level,
    loading,
    mode,
    muted = false,
    onAuxClick,
    onClick,
    onKeyDown,
    padding,
    paddingBottom,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingX,
    paddingY,
    pressed,
    radius = 2,
    ref,
    selected,
    style,
    text,
    textAlign,
    textWeight,
    tone,
    type,
    width,
    ...rest
  } = props as ButtonProps & {ref?: React.Ref<HTMLElement>}
  const Component: ElementType = as || 'button'

  const isUi5 =
    level !== undefined ||
    density !== undefined ||
    fullWidth !== undefined ||
    pressed !== undefined ||
    iconStart !== undefined ||
    iconEnd !== undefined ||
    tone === 'neutral'
  const spacing = isUi5 ? (density === 'loose' ? 3 : 2) : 3
  const resolvedMode: ButtonMode = mode ?? (level ? LEVEL_MODE[level] : 'default')
  const resolvedTone = tone === 'neutral' || !tone ? 'default' : tone
  const surface = useKitTheme()
  const surfaceTone = surface.tone
  const colorTone = resolvedTone === 'default' ? toneOnSurface(surfaceTone) : resolvedTone
  const isDisabled = Boolean(loading || disabled)
  // Only a `button` is disabled by the attribute: any other element keeps its click handler and
  // its default action (an anchor navigates, on click and on Enter) unless they are blocked here
  const isBlocked = isDisabled && Component !== 'button'
  const startIcon = icon ?? iconStart
  const endIcon = iconRight ?? iconEnd

  const boxProps = resolveControlProps(
    {
      padding: padding ?? spacing,
      paddingX,
      paddingY,
      paddingTop,
      paddingBottom,
      paddingLeft,
      paddingRight,
    },
    paddingDefs,
  )
  const rowProps = resolveControlProps(
    {gap: gap ?? spacing, justifyContent: justify},
    {gap: gapDefs.gap, justifyContent: flexParentDefs.justifyContent},
  )
  const rootProps = resolveControlProps({radius}, shapeDefs, {className, style})

  const hasContent = startIcon || text || endIcon
  const textProps = {muted, align: textAlign, size: fontSize, weight: textWeight} as const

  // What is inside a button inherits its state colours as the `--card-*` variables, so a `Card` in
  // it declares its own again, as a `Card` in a `button` Card does
  const contentTheme = getKitTheme(surface.scheme, surface.tone, true)

  return (
    <KitThemeContext.Provider value={contentTheme}>
      <Component
        data-ui="Button"
        data-as={typeof as === 'string' ? as : undefined}
        data-mode={resolvedMode}
        data-tone={resolvedTone}
        aria-busy={loading || undefined}
        aria-pressed={pressed}
        {...rest}
        aria-disabled={isBlocked ? true : rest['aria-disabled']}
        onAuxClick={isBlocked ? preventDefault : onAuxClick}
        onClick={isBlocked ? preventDefault : onClick}
        onKeyDown={isBlocked ? preventEnter : onKeyDown}
        ref={ref}
        className={clsx(
          button,
          resolvedMode === 'default' && tone === 'neutral'
            ? buttonColors.default.neutral
            : buttonColors[resolvedMode][colorTone],
          rootProps.className,
          (width === 'fill' || fullWidth) && buttonFill,
        )}
        style={rootProps.style}
        data-disabled={isDisabled}
        data-selected={selected ? '' : undefined}
        disabled={typeof Component === 'string' && Component !== 'button' ? undefined : isDisabled}
        type={Component === 'button' ? (type ?? 'button') : type}
      >
        {loading && (
          <div className={buttonLoading} data-ui="ButtonLoading">
            <Spinner aria-hidden />
          </div>
        )}
        {hasContent && (
          <span className={boxProps.className} style={boxProps.style}>
            <span className={clsx(buttonRow, rowProps.className)} style={rowProps.style}>
              {startIcon && <ControlText size={fontSize}>{renderIcon(startIcon)}</ControlText>}
              {text && (
                <span className={buttonTextBox}>
                  <ControlText {...textProps} textOverflow="ellipsis">
                    {text}
                  </ControlText>
                </span>
              )}
              {endIcon && <ControlText size={fontSize}>{renderIcon(endIcon)}</ControlText>}
            </span>
          </span>
        )}
        {children && (
          <span className={boxProps.className} style={boxProps.style}>
            {children}
          </span>
        )}
      </Component>
    </KitThemeContext.Provider>
  )
}
