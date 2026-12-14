import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useRef} from 'react'

import {Box, Card, type CardTone, Flex, VStack} from '../../../../../kit'
import {useDidUpdate} from '../../../hooks/useDidUpdate'
import {DragHandle} from '../common/DragHandle'
import {movingItemMarker} from '../common/list.stylex'

interface RowLayoutProps {
  tone?: CardTone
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
    'position': 'relative',
    'borderWidth': 1,
    'borderStyle': 'solid',
    'borderColor': {
      'default': 'transparent',
      ':hover': 'var(--card-shadow-umbra-color)',
      [stylex.when.ancestor(':is(*)', movingItemMarker)]: 'var(--card-shadow-umbra-color)',
    },
    'transitionProperty': 'border-color',
    'transitionDuration': '250ms',
    // The kit Card composes its box-shadow from layers, so the lift goes in the elevation layer
    // and the focus layer keeps working
    '--kit-elevation': {
      default: '0 0 #0000',
      [stylex.when.ancestor(':is(*)', movingItemMarker)]: [
        '0 8px 17px 2px var(--card-shadow-umbra-color)',
        '0 3px 14px 2px var(--card-shadow-penumbra-color)',
        '0 5px 5px -3px var(--card-shadow-ambient-color)',
      ].join(', '),
    },
  },
  selected: {
    borderColor: 'var(--card-focus-ring-color)',
  },
  actions: {
    lineHeight: 0,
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
    <Card
      ref={elementRef}
      aria-selected={selected}
      radius={1}
      padding={1}
      tone={tone}
      xstyle={[styles.root, selected && styles.selected]}
    >
      <VStack gap={1}>
        <Flex alignItems="center" gap={1}>
          {dragHandle && <DragHandle paddingY={3} readOnly={readOnly} />}

          <Box flexBasis="0%" flexGrow={1}>
            {children}
          </Box>

          {(presence || validation || menu) && (
            <Flex
              alignItems="center"
              flexBasis="auto"
              flexGrow={0}
              flexShrink={0}
              gap={2}
              xstyle={styles.actions}
            >
              {presence && (
                <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
                  {presence}
                </Box>
              )}
              {validation && (
                <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
                  {validation}
                </Box>
              )}
              {menu}
            </Flex>
          )}
        </Flex>
        {footer}
      </VStack>
    </Card>
  )
}
