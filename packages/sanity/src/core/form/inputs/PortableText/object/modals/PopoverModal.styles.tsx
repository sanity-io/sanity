import * as stylex from '@stylexjs/stylex'

import {Box, type BoxProps} from '../../../../../../kit'
import {Popover, type PopoverProps} from '../../../../../../ui-components/popover/Popover'

const styles = stylex.create({
  popoverWrapper: {
    overflow: 'auto',
    maxHeight: '60vh',
  },
  contentScroller: {
    // Prevent overflow caused by change indicator
    overflowX: 'hidden',
  },
  contentHeader: {
    boxShadow: '0 1px 0 var(--card-shadow-outline-color)',
    position: 'relative',
    zIndex: 10,
    minHeight: 'auto',
  },
})

export function RootPopover(props: PopoverProps) {
  return <Popover {...props} wrapperXstyle={[styles.popoverWrapper, props.wrapperXstyle]} />
}

export function ContentScrollerBox(props: BoxProps) {
  return <Box {...props} xstyle={[styles.contentScroller, props.xstyle]} />
}

export function ContentHeaderBox(props: BoxProps) {
  return <Box {...props} xstyle={[styles.contentHeader, props.xstyle]} />
}
