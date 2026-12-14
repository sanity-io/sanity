import {clsx} from 'clsx'
import {type ElementType, type HTMLProps, type RefAttributes} from 'react'
import {Box, type Overflow, type PaddingProps} from '@sanity/ui'

import {paneContentRoot} from './PaneContent.css'
import {usePane} from './usePane'
import {usePaneLayout} from './usePaneLayout'

interface PaneContentProps {
  as?: ElementType | keyof React.JSX.IntrinsicElements
  overflow?: Overflow
  padding?: PaddingProps['padding']
}

/**
 * @hidden
 * @internal
 */
export function PaneContent(
  props: PaneContentProps &
    Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'ref'> &
    RefAttributes<HTMLDivElement>,
) {
  const {ref, as, children, className, overflow, padding, ...restProps} = props
  const {collapsed} = usePane()
  const {collapsed: layoutCollapsed} = usePaneLayout()

  return (
    <Box
      as={as}
      className={clsx(paneContentRoot, className)}
      data-testid="pane-content"
      {...(restProps as object)}
      flexBasis="0%"
      flexGrow={1}
      flexShrink={1}
      hidden={collapsed}
      overflow={layoutCollapsed ? undefined : overflow}
      padding={padding}
      ref={ref}
    >
      {children}
    </Box>
  )
}
