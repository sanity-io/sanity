import {Box, Flex, VStack} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ReactNode, useRef} from 'react'

import {type CardTone, toneProps} from '../../../../../ui-components/tones/tones'
import {useDidUpdate} from '../../../hooks/useDidUpdate'
import {DragHandle} from '../common/DragHandle'
import {root} from './RowLayout.css'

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
  const rootToneProps = toneProps(tone ?? 'default')

  useDidUpdate(focused, (hadFocus, hasFocus) => {
    if (!hadFocus && hasFocus) {
      elementRef.current?.focus()
    }
  })

  return (
    <Box
      ref={elementRef}
      aria-selected={selected}
      radius={1}
      padding={1}
      {...rootToneProps}
      className={clsx(root, rootToneProps.className)}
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
              style={{lineHeight: 0}}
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
    </Box>
  )
}
