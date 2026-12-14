import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useRef} from 'react'

import {StudioCard, type StudioCardTone} from '../../../../astryx'
import {useDidUpdate} from '../../../hooks/useDidUpdate'
import {DragHandle} from '../common/DragHandle'

interface RowLayoutProps {
  tone?: StudioCardTone
  dragHandle?: boolean
  focused?: boolean
  presence?: ReactNode
  validation?: ReactNode
  menu?: ReactNode
  footer?: ReactNode
  selected?: boolean
  children?: ReactNode
  readOnly: boolean
}

const styles = stylex.create({
  root: {
    position: 'relative',
    borderWidth: 1,
    borderStyle: 'solid',
    transitionProperty: 'border-color',
    transitionDuration: '250ms',
    // The sortable item being dragged sets these (see `list.tsx`), as `.moving &` did
    borderColor: {
      'default': 'var(--array-item-moving-border, transparent)',
      ':hover': semantic['--sanity-color-shadow-umbra'],
    },
    boxShadow: 'var(--array-item-moving-shadow, none)',
  },
  selected: {
    borderColor: 'var(--card-focus-ring-color)',
  },
  content: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  aside: {
    flex: '0 0 auto',
    lineHeight: 0,
  },
  asideItem: {
    flex: '0 0 auto',
  },
})

export function RowLayout(props: RowLayoutProps) {
  const {
    validation,
    selected,
    tone,
    presence,
    focused,
    children,
    dragHandle,
    menu,
    footer,
    readOnly,
  } = props

  const elementRef = useRef<HTMLDivElement | null>(null)

  useDidUpdate(focused, (hadFocus, hasFocus) => {
    if (!hadFocus && hasFocus) {
      elementRef.current?.focus()
    }
  })

  return (
    <StudioCard
      ref={elementRef}
      selected={selected}
      aria-selected={selected}
      radius={1}
      padding={1}
      tone={tone}
      xstyle={[styles.root, selected && styles.selected]}
    >
      <VStack gap={1}>
        <HStack align="center" gap={1}>
          {dragHandle && <DragHandle paddingY={3} readOnly={readOnly} />}

          <div {...stylex.props(styles.content)}>{children}</div>

          {(presence || validation || menu) && (
            <HStack align="center" gap={2} xstyle={styles.aside}>
              {presence && <div {...stylex.props(styles.asideItem)}>{presence}</div>}
              {validation && <div {...stylex.props(styles.asideItem)}>{validation}</div>}
              {menu}
            </HStack>
          )}
        </HStack>
        {footer}
      </VStack>
    </StudioCard>
  )
}
