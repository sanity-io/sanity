import {clsx} from 'clsx'
import {type ElementType, type HTMLProps, type RefAttributes} from 'react'

import {Card, type OverflowProps, type PaddingProps} from '../../../ui-kit'
import {paneContent} from './PaneContent.css'
import {usePane} from './usePane'
import {usePaneLayout} from './usePaneLayout'

interface PaneContentProps {
  as?: ElementType | keyof React.JSX.IntrinsicElements
  overflow?: OverflowProps['overflow']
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
    <Card
      as={as}
      data-testid="pane-content"
      {...restProps}
      className={clsx(paneContent, className)}
      flex={1}
      hidden={collapsed}
      overflow={layoutCollapsed ? undefined : overflow}
      padding={padding}
      ref={ref}
      tone="inherit"
    >
      {children}
    </Card>
  )
}
