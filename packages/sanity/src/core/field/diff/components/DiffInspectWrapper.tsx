import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {StudioCard} from '../../../astryx'
import {mutedStyles} from '../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {pathToString} from '../../paths/helpers'
import {type FieldChangeNode} from '../../types'
import {FromToArrow} from './FromToArrow'

const styles = stylex.create({
  code: {
    overflowX: 'auto',
    position: 'relative',
  },
  meta: {
    display: 'inline-block',
    padding: primitives['--sanity-space-3'],
    position: 'absolute',
    right: 0,
    top: 0,
  },
})

/** @internal */
export interface DiffInspectWrapperProps {
  children: ReactNode
  change: FieldChangeNode
  as?: ElementType
  /** StyleX styles of the wrapper element. */
  xstyle?: stylex.StyleXStyles
}

/** @internal */
export function DiffInspectWrapper(
  props: DiffInspectWrapperProps & Omit<HTMLAttributes<HTMLElement>, 'children'>,
): React.JSX.Element {
  const {children, as: Element = 'div', change, className, style, xstyle, ...restProps} = props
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

  const sx = stylex.props(xstyle)

  return (
    <Element
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...restProps}
      className={[className, sx.className].filter(Boolean).join(' ') || undefined}
      style={{...sx.style, ...style}}
    >
      {isInspecting ? <DiffInspector change={change} /> : children}
    </Element>
  )
}

const MetaLabel = ({title}: {title: string}) => (
  <div {...stylex.props(styles.meta)}>
    <Text as="div" color="inherit" hasCapsize type="label" xstyle={mutedStyles.text}>
      {title}
    </Text>
  </div>
)

function InspectorCode({code}: {code: string}) {
  return (
    <CodeBlock
      code={code}
      container="section"
      hasCopyButton={false}
      hasLanguageLabel={false}
      language="json"
      size="sm"
      width="100%"
    />
  )
}

function DiffInspector({change}: {change: FieldChangeNode}): React.JSX.Element | null {
  const {t} = useTranslation()
  return (
    <VStack gap={3}>
      <StudioCard padding={3} tone="transparent" radius={1} xstyle={styles.code}>
        <MetaLabel title={t('changes.inspector.meta-label')} />
        <InspectorCode
          code={printMeta({
            path: pathToString(change.path),
            fromIndex: change.itemDiff?.fromIndex,
            toIndex: change.itemDiff?.toIndex,
            hasMoved: change.itemDiff?.hasMoved,
            action: change.diff.action,
            isChanged: change.diff.isChanged,
          })}
        />
      </StudioCard>
      <StudioCard tone="critical" padding={3} radius={1} xstyle={styles.code}>
        <MetaLabel title={t('changes.inspector.from-label')} />
        <InspectorCode code={jsonify(change.diff.fromValue)} />
      </StudioCard>
      <StudioCard>
        <FromToArrow direction="down" align="center" />
      </StudioCard>
      <StudioCard tone="positive" padding={3} radius={1} xstyle={styles.code}>
        <MetaLabel title={t('changes.inspector.to-label')} />
        <InspectorCode code={jsonify(change.diff.toValue)} />
      </StudioCard>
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
