import {Flex, Text} from '@sanity/ui'
import {type ComponentType} from 'react'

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

/**
 * @internal
 */
export const TableEmptyState = ({emptyState, colSpan}: TableEmptyStateProps) => {
  if (typeof emptyState === 'string') {
    return (
      <Flex
        tone="default"
        borderBottom
        padding={4}
        as="tr"
        alignItems="center"
        justifyContent="center"
        height="100%"
      >
        <td colSpan={colSpan} style={emptyCellStyle}>
          <Text muted size={1} as="div" trim={true}>
            {emptyState}
          </Text>
        </td>
      </Flex>
    )
  }

  const EmptyStateComponent = emptyState
  return (
    <Flex
      tone="default"
      borderBottom
      padding={4}
      as="tr"
      alignItems="center"
      justifyContent="center"
      height="100%"
    >
      <td colSpan={colSpan} style={emptyCellStyle}>
        <EmptyStateComponent />
      </td>
    </Flex>
  )
}
