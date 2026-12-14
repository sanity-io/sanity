import * as stylex from '@stylexjs/stylex'
import {type ElementType, type HTMLProps, type RefAttributes} from 'react'

import {StudioCard, type StudioCardOwnProps} from '../../../core/astryx'
import {usePane} from './usePane'
import {usePaneLayout} from './usePaneLayout'

const styles = stylex.create({
  root: {
    flex: 1,
    outline: 'none',
    position: 'relative',
  },
})

interface PaneContentProps {
  as?: ElementType | keyof React.JSX.IntrinsicElements
  overflow?: StudioCardOwnProps['overflow']
  padding?: number | number[]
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
  const {ref, as, children, overflow, padding, ...restProps} = props
  const {collapsed} = usePane()
  const {collapsed: layoutCollapsed} = usePaneLayout()

  return (
    <StudioCard
      data-testid="pane-content"
      as={as}
      {...restProps}
      hidden={collapsed}
      overflow={layoutCollapsed ? undefined : overflow}
      padding={padding}
      ref={ref}
      tone="inherit"
      xstyle={styles.root}
    >
      {children}
    </StudioCard>
  )
}
