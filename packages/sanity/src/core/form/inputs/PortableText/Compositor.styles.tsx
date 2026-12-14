import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Box, type BoxProps, Layer, type LayerProps} from '../../../../kit'
import {sx} from '../../../../kit/sx'

const styles = stylex.create({
  root: {
    position: 'relative',
  },
  wrapper: {
    overflow: 'clip',
    position: 'relative',
    zIndex: 1,
    padding: 1,
  },
  border: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    boxShadow: `inset 0 0 0 1px ${semantic['--sanity-color-input-default-enabled-border']}`,
    zIndex: 2,
    borderRadius: primitives['--sanity-radius-2'],
    pointerEvents: 'none',
  },
  borderFocused: {
    boxShadow: `inset 0 0 0 1px var(--card-focus-ring-color), inset 0 0 0 1px ${semantic['--sanity-color-input-default-enabled-border']}`,
  },
  expandedLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    height: {'default': null, ':is(*) > div': '100%'},
  },
  stringDiffContainer: {
    height: '100%',
  },
})

export function Root(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx([styles.root], className, style)} />
}

/** Clips the editor to the input's rounded border. */
export function Wrapper(props: BoxProps) {
  return <Box {...props} xstyle={[styles.wrapper, props.xstyle]} />
}

/** Draws the input's border, and its focus ring while the editor is focused and editable. */
export function BorderOverlay(props: {focused: boolean}) {
  return (
    <div data-border="" {...stylex.props(styles.border, props.focused && styles.borderFocused)} />
  )
}

// This element only wraps the input when in "fullscreen" mode
export function ExpandedLayer(props: LayerProps) {
  return <Layer {...props} xstyle={[styles.expandedLayer, props.xstyle]} />
}

export function StringDiffContainer(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx([styles.stringDiffContainer], className, style)} />
}
