import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType} from 'react'

import {StudioCard} from '../../../../astryx'

const layout = stylex.create({
  displayflex: {display: 'flex'},
})

interface TableEmptyStateProps {
  emptyState: string | ComponentType
  colSpan: number
}

const emptyCellStyle = {
  textAlign: 'center' as const,
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

const emptyRowStyle = {
  justifyContent: 'center',
  alignItems: 'center',
  height: '100%',
}

/**
 * @internal
 */
export const TableEmptyState = ({emptyState, colSpan}: TableEmptyStateProps) => {
  if (typeof emptyState === 'string') {
    return (
      <StudioCard
        padding={4}
        borderBottom
        as="tr"
        style={emptyRowStyle}
        xstyle={layout.displayflex}
      >
        <td colSpan={colSpan} style={emptyCellStyle}>
          <Text as="div" hasCapsize type="supporting" color="secondary">
            {emptyState}
          </Text>
        </td>
      </StudioCard>
    )
  }

  const EmptyStateComponent = emptyState
  return (
    <StudioCard padding={4} borderBottom as="tr" style={emptyRowStyle} xstyle={layout.displayflex}>
      <td colSpan={colSpan} style={emptyCellStyle}>
        <EmptyStateComponent />
      </td>
    </StudioCard>
  )
}
