import {HStack} from '@astryxdesign/core/HStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ReactNode} from 'react'

import {StudioCard, type StudioCardTone} from '../../../../astryx'
import {DragHandle} from '../common/DragHandle'

interface RowLayoutProps {
  tone?: StudioCardTone
  dragHandle?: boolean
  presence?: ReactNode
  validation?: ReactNode
  menu?: ReactNode
  footer?: ReactNode
  selected?: boolean
  children?: ReactNode
  readOnly?: boolean
  /** A `@sanity/ui` 4 radius index. */
  radius?: number
}

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    position: 'relative',
    transitionProperty: 'border-color',
    transitionDuration: '250ms',
    // Set on the sortable item that is being dragged (see `list.tsx`), as `.moving &` was
    boxShadow: 'var(--array-item-moving-shadow, none)',
  },
  selected: {
    boxShadow: `0 0 0 2px var(--card-focus-ring-color)`,
  },
  dragHandle: {
    position: 'absolute',
    top: 0,
    left: 0,
    display: 'flex',
    margin: primitives['--sanity-space-1'],
    // Show the handle while the cell is hovered or has focus inside, when there is a pointer to hover with
    opacity: {
      'default': null,
      '@media (hover: hover)': {
        default: 0,
        [stylex.when.ancestor(':hover')]: 1,
        [stylex.when.ancestor(':focus-within')]: 1,
      },
    },
  },
  presence: {
    position: 'absolute',
    top: 0,
    right: 0,
    height: '33px',
    marginInline: primitives['--sanity-space-1'],
  },
  footer: {
    minHeight: '33px',
  },
})

/**
 * Use this to get the layout for grid items
 */
export function CellLayout(props: RowLayoutProps & ComponentProps<'div'>) {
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
    radius = 1,
    ...rest
  } = props

  return (
    <StudioCard
      border
      selected={selected}
      aria-selected={selected}
      radius={radius}
      tone={tone}
      {...rest}
      xstyle={[stylex.defaultMarker(), styles.root, selected && styles.selected]}
    >
      {children}

      {dragHandle && (
        <StudioCard radius={2} tone="inherit" data-ui="DragHandleCard" xstyle={styles.dragHandle}>
          <DragHandle $grid mode="ghost" readOnly={!!readOnly} />
        </StudioCard>
      )}

      {presence && (
        <HStack align="center" xstyle={styles.presence}>
          {presence}
        </HStack>
      )}

      <HStack align="center" justify="between" paddingInline={1} xstyle={styles.footer}>
        <HStack>{validation}</HStack>
        <div>{footer}</div>
        {menu}
      </HStack>
    </StudioCard>
  )
}
