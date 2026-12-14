import {clsx} from 'clsx'
import {type ComponentProps, type ReactNode} from 'react'

import {Box, Card, type CardTone, Flex} from '../../../../../ui-kit'
import {DragHandle} from '../common/DragHandle'
import {dragHandleCard, footerFlex, presenceFlex, root} from './CellLayout.css'

interface RowLayoutProps {
  tone?: CardTone
  dragHandle?: boolean
  presence?: ReactNode
  validation?: ReactNode
  menu?: ReactNode
  footer?: ReactNode
  selected?: boolean
  children?: ReactNode
  readOnly?: boolean
}

/**
 * Use this to get the layout for grid items
 */
export function CellLayout(props: RowLayoutProps & ComponentProps<typeof Card>) {
  const {
    validation,
    selected,
    tone,
    presence,
    children,
    dragHandle,
    menu,
    footer,
    readOnly,
    className,
    ...rest
  } = props

  return (
    <Card
      className={clsx(root, className)}
      data-array-cell-layout=""
      display="flex"
      border
      selected={selected}
      aria-selected={selected}
      radius={1}
      tone={tone}
      {...rest}
    >
      {children}

      {dragHandle && (
        <Card
          className={dragHandleCard}
          margin={1}
          radius={2}
          display="flex"
          tone="inherit"
          data-ui="DragHandleCard"
        >
          <DragHandle $grid mode="ghost" readOnly={!!readOnly} />
        </Card>
      )}

      {presence && (
        <Flex alignItems="center" className={presenceFlex} marginX={1}>
          {presence}
        </Flex>
      )}

      <Flex alignItems="center" className={footerFlex} paddingX={1} justifyContent="space-between">
        <Flex>{validation}</Flex>
        <Box>{footer}</Box>
        {menu}
      </Flex>
    </Card>
  )
}
