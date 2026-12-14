import {Box, Flex, type FlexProps} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ReactNode} from 'react'

import {type CardTone, toneProps} from '../../../../../ui-components/tones/tones'
import {DragHandle} from '../common/DragHandle'
import {dragHandleCard, root} from './CellLayout.css'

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
export function CellLayout(props: RowLayoutProps & Omit<FlexProps, 'tone' | 'children'>) {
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
  const rootToneProps = toneProps(tone ?? 'default')

  return (
    <Flex
      flexDirection="column"
      border
      aria-selected={selected}
      radius={1}
      {...rootToneProps}
      {...rest}
      className={clsx(root, rootToneProps.className, className)}
    >
      {children}

      {dragHandle && (
        <Flex margin={1} radius={2} className={dragHandleCard} data-ui="DragHandleCard">
          <DragHandle grid mode="ghost" readOnly={!!readOnly} />
        </Flex>
      )}

      {presence && (
        <Flex alignItems="center" height="33px" marginX={1} position="absolute" right={0} top={0}>
          {presence}
        </Flex>
      )}

      <Flex alignItems="center" justifyContent="space-between" minHeight="33px" paddingX={1}>
        <Flex>{validation}</Flex>
        <Box>{footer}</Box>
        {menu}
      </Flex>
    </Flex>
  )
}
