import * as stylex from '@stylexjs/stylex'
import {type ReactNode, type RefAttributes} from 'react'

import {
  Box,
  type BoxProps,
  Container,
  type ContainerProps,
  type Responsive,
  themeValues,
} from '../../../kit'

type PopoverContainerWidth = number | 'auto'

const styles = stylex.create({
  // Make sure that the width is constrained by available space.
  constrained: {maxWidth: '100%'},
})

interface PopoverContainerProps extends Omit<ContainerProps, 'width'> {
  children: ReactNode
  width?: Responsive<PopoverContainerWidth>
}

/** A width in px for a container width index, none for `auto` so the width before it applies. */
function toWidth(width: PopoverContainerWidth | null | undefined): string | null {
  return width === undefined || width === null || width === 'auto'
    ? null
    : `${themeValues.container[width]}px`
}

function toWidths(
  width: Responsive<PopoverContainerWidth>,
): readonly (PopoverContainerWidth | null | undefined)[] {
  return typeof width === 'number' || width === 'auto' ? [width] : width
}

// This is a workaround to make sure that the container gets the correct width when used inside a popover.
// The default `Container` uses `maxWidth` which doesn't work well with popovers because the popover
// calculates its width based on the content width.
export function PopoverContainer(props: PopoverContainerProps & RefAttributes<HTMLDivElement>) {
  const {ref, width = [], ...restProps} = props
  const widths = toWidths(width)

  if (widths.length === 0) {
    return <Container {...restProps} data-ui="PopoverContainer" ref={ref} />
  }

  return (
    <Box
      {...(restProps as BoxProps)}
      data-ui="PopoverContainer"
      marginX="auto"
      ref={ref}
      width={widths.map(toWidth)}
      xstyle={styles.constrained}
    />
  )
}
