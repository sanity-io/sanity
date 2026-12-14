import {Box, type BoxProps, Code, Text, VStack} from '@sanity/ui'
import {type ElementType, type ReactNode, useCallback, useEffect, useRef, useState} from 'react'

import {toneProps} from '../../../../ui-components/tones/tones'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {pathToString} from '../../paths/helpers'
import {type FieldChangeNode} from '../../types'
import {FromToArrow} from './FromToArrow'

/** @internal */
export interface DiffInspectWrapperProps {
  children: ReactNode
  change: FieldChangeNode
  as?: ElementType
}

/** @internal */
export function DiffInspectWrapper(
  props: DiffInspectWrapperProps & Omit<BoxProps, 'as'>,
): React.JSX.Element {
  const {children, as, change, ...restProps} = props
  const isHovering = useRef(false)
  const [isInspecting, setIsInspecting] = useState(false)

  const toggleInspect = useCallback(() => setIsInspecting((state) => !state), [setIsInspecting])
  const handleMouseEnter = useCallback(() => (isHovering.current = true), [])
  const handleMouseLeave = useCallback(() => (isHovering.current = false), [isHovering])

  useEffect(() => {
    function onKeyDown(evt: KeyboardEvent) {
      const {metaKey, key} = evt
      if (metaKey && key === 'i' && isHovering.current) {
        toggleInspect()
      }
    }

    window.addEventListener('keydown', onKeyDown, false)
    return () => window.removeEventListener('keydown', onKeyDown, false)
  }, [toggleInspect])

  return (
    <Box as={as} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave} {...restProps}>
      {isInspecting ? <DiffInspector change={change} /> : children}
    </Box>
  )
}

const MetaLabel = ({title}: {title: string}) => (
  <Box padding={3} display="inline-block" position="absolute" top={0} right={0}>
    <Text muted size={1} weight="medium" as="div" trim={true}>
      {title}
    </Text>
  </Box>
)

function DiffInspector({change}: {change: FieldChangeNode}): React.JSX.Element | null {
  const {t} = useTranslation()
  return (
    <VStack gap={3}>
      <Box
        as="pre"
        {...toneProps('transparent')}
        padding={3}
        position="relative"
        overflowX="auto"
        radius={1}
      >
        <MetaLabel title={t('changes.inspector.meta-label')} />
        <Code language="json" size={1} trim>
          {printMeta({
            path: pathToString(change.path),
            fromIndex: change.itemDiff?.fromIndex,
            toIndex: change.itemDiff?.toIndex,
            hasMoved: change.itemDiff?.hasMoved,
            action: change.diff.action,
            isChanged: change.diff.isChanged,
          })}
        </Code>
      </Box>
      <Box as="pre" tone="critical" padding={3} position="relative" overflowX="auto" radius={1}>
        <MetaLabel title={t('changes.inspector.from-label')} />
        <Code language="json" size={1} trim>
          {jsonify(change.diff.fromValue)}
        </Code>
      </Box>
      <Box>
        <FromToArrow direction="down" align="center" />
      </Box>
      <Box as="pre" tone="positive" padding={3} position="relative" overflowX="auto" radius={1}>
        <MetaLabel title={t('changes.inspector.to-label')} />
        <Code language="json" size={1} trim>
          {jsonify(change.diff.toValue)}
        </Code>
      </Box>
    </VStack>
  )
}

function jsonify(value: unknown) {
  if (typeof value === 'undefined') {
    return 'undefined'
  }

  return JSON.stringify(value, null, 2)
}

function printMeta(keys: Record<string, unknown>) {
  const lines: string[] = []

  Object.entries(keys).forEach(([key, value]) => {
    if (typeof value !== 'undefined' && value !== null) {
      lines.push(`${key}: ${value}`)
    }
  })

  return lines.join('\n')
}
