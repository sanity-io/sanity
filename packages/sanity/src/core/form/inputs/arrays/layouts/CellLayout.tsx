import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {Box, Card, type CardProps, type CardTone, Flex} from '../../../../../kit'
import {DragHandle} from '../common/DragHandle'
import {movingItemMarker} from '../common/list.stylex'
import {cellMarker} from './layouts.stylex'

interface RowLayoutProps {
  tone?: CardTone
  dragHandle?: boolean
  presence?: ReactNode
  validation?: ReactNode
  menu?: ReactNode
  footer?: ReactNode
  selected?: boolean
  readOnly?: boolean
  children?: ReactNode
}

const MOVING_SHADOW = [
  '0 0 0 0',
  '0 8px 17px 2px var(--card-shadow-umbra-color)',
  '0 3px 14px 2px var(--card-shadow-penumbra-color)',
  '0 5px 5px -3px var(--card-shadow-ambient-color)',
].join(', ')

const CELL_MARKER = stylex.props(cellMarker).className

const styles = stylex.create({
  root: {
    'display': 'flex',
    'flexDirection': 'column',
    'transitionProperty': 'border-color',
    'transitionDuration': '250ms',
    'boxSizing': 'border-box',
    'position': 'relative',
    // The kit Card's `border` is a real border in `--card-border-color`, and its elevation is a
    // box-shadow layer. A dragged cell lifts and loses its border, a selected one swaps it for the
    // focus ring.
    'borderColor': {
      default: 'var(--card-border-color)',
      [stylex.when.ancestor(':is(*)', movingItemMarker)]: 'transparent',
    },
    '--kit-elevation': {
      default: '0 0 #0000',
      [stylex.when.ancestor(':is(*)', movingItemMarker)]: MOVING_SHADOW,
    },
  },
  selected: {
    'borderColor': 'var(--card-focus-ring-color)',
    '--kit-focus': '0 0 0 1px var(--card-focus-ring-color)',
  },
  dragHandleCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    opacity: {
      'default': 1,
      '@media (hover: hover)': {
        default: 0,
        [stylex.when.ancestor(':hover', cellMarker)]: 1,
        [stylex.when.ancestor(':focus-within', cellMarker)]: 1,
      },
    },
  },
  presence: {
    position: 'absolute',
    top: 0,
    right: 0,
    height: 33,
  },
  footer: {
    minHeight: 33,
  },
})

/**
 * Use this to get the layout for grid items
 */
export function CellLayout(props: RowLayoutProps & Omit<CardProps, keyof RowLayoutProps>) {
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
    xstyle,
    className,
    ...rest
  } = props

  return (
    <Card
      border
      aria-selected={selected}
      radius={1}
      tone={tone}
      {...rest}
      xstyle={[styles.root, selected && styles.selected, xstyle]}
      className={[CELL_MARKER, className].filter(Boolean).join(' ')}
    >
      {children}

      {dragHandle && (
        <Card
          margin={1}
          radius={2}
          display="flex"
          tone="inherit"
          data-ui="DragHandleCard"
          xstyle={styles.dragHandleCard}
        >
          <DragHandle $grid mode="ghost" readOnly={!!readOnly} />
        </Card>
      )}

      {presence && (
        <Flex alignItems="center" marginX={1} xstyle={styles.presence}>
          {presence}
        </Flex>
      )}

      <Flex alignItems="center" paddingX={1} justifyContent="space-between" xstyle={styles.footer}>
        <Flex>{validation}</Flex>
        <Box>{footer}</Box>
        {menu}
      </Flex>
    </Card>
  )
}
