import {type ElementType, type HTMLProps, type RefAttributes} from 'react'

import {Card, type LayoutProps} from '../../../kit'
import {paneContentStyles} from './PaneContent.styles'
import {usePane} from './usePane'
import {usePaneLayout} from './usePaneLayout'

type BoxOverflow = Extract<LayoutProps['overflow'], string>

interface PaneContentProps {
  as?: ElementType | keyof React.JSX.IntrinsicElements
  overflow?: BoxOverflow
  padding?: number | number[]
}

/**
 * @hidden
 * @internal
 */
export function PaneContent(
  props: PaneContentProps &
    Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'ref' | 'width'> &
    RefAttributes<HTMLDivElement>,
) {
  const {ref, as, children, overflow, padding, ...restProps} = props
  const {collapsed} = usePane()
  const {collapsed: layoutCollapsed} = usePaneLayout()

  return (
    <Card
      data-testid="pane-content"
      as={as}
      {...restProps}
      flex={1}
      hidden={collapsed}
      overflow={layoutCollapsed ? undefined : overflow}
      padding={padding}
      ref={ref}
      tone="inherit"
      xstyle={paneContentStyles.root}
    >
      {children}
    </Card>
  )
}
