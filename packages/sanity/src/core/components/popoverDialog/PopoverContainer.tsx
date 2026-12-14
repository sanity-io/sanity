import {media} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties, type HTMLProps, type ReactNode, type RefAttributes} from 'react'

/**
 * A container width: an index of the theme's container widths (0 to 5), or `auto`.
 *
 * @internal
 */
export type PopoverContainerWidth = number | 'auto'

/** The most entries a responsive width has: the base one, and one for each theme breakpoint. */
const BREAKPOINT_COUNT = 7

// This is a workaround to make sure that the container gets the correct width when used inside a
// popover. A container with a `max-width` does not work well with popovers because the popover
// calculates its width based on the content width.
const styles = stylex.create({
  root: {
    // Constrained by the room that is available
    maxWidth: '100%',
    // One custom property per breakpoint, set inline from the `width` prop. An entry that is not
    // set repeats the one before it.
    width: {
      default: 'var(--popover-container-width-0)',
      [media.media0]: 'var(--popover-container-width-1)',
      [media.media1]: 'var(--popover-container-width-2)',
      [media.media2]: 'var(--popover-container-width-3)',
      [media.media3]: 'var(--popover-container-width-4)',
      [media.media4]: 'var(--popover-container-width-5)',
      [media.media5]: 'var(--popover-container-width-6)',
    },
  },
})

function widthVars(width: PopoverContainerWidth | PopoverContainerWidth[]): CSSProperties {
  const widths = Array.isArray(width) ? width : [width]
  const vars: Record<string, string> = {}

  for (let index = 0; index < BREAKPOINT_COUNT; index++) {
    const value = widths[Math.min(index, widths.length - 1)] ?? 'auto'
    vars[`--popover-container-width-${index}`] =
      value === 'auto' ? 'auto' : `var(--sanity-container-${value})`
  }

  return vars
}

interface PopoverContainerProps extends Omit<HTMLProps<HTMLDivElement>, 'width' | 'ref'> {
  children: ReactNode
  width?: PopoverContainerWidth | PopoverContainerWidth[]
}

export function PopoverContainer(props: PopoverContainerProps & RefAttributes<HTMLDivElement>) {
  const {ref, width = [], className, style, ...restProps} = props
  const {className: rootClassName, style: rootStyle} = stylex.props(styles.root)

  return (
    <div
      {...restProps}
      className={[rootClassName, className].filter(Boolean).join(' ')}
      data-ui="PopoverContainer"
      ref={ref}
      style={{...rootStyle, ...widthVars(width), ...style}}
    />
  )
}
