import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {isKeySegment, type ObjectSchemaType, type Path, type PortableTextChild} from '@sanity/types'
import {toString} from '@sanity/util/paths'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  useCallback,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {DiffContext, ReviewChangesContext} from 'sanity/_singletons'

import {Popover} from '../../../../../../ui-components/popover/Popover'
import {useClickOutsideEvent} from '../../../../../astryx'
import {useChangeIndicatorsReportedValues} from '../../../../../changeIndicators/tracker'
import {mergeStyleXProps} from '../../../../../form/components/mergeStyleXProps'
import {mutedStyles} from '../../../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useDiffAnnotationColor} from '../../../../diff/annotations/hooks'
import {ChangeList} from '../../../../diff/components/ChangeList'
import {DiffTooltip} from '../../../../diff/components/DiffTooltip'
import {type ObjectDiff} from '../../../../types'
import {isEmptyObject} from '../helpers'
import {InlineBox, PopoverContainer, PreviewContainer} from './styledComponents'

interface AnnotationProps {
  diff?: ObjectDiff
  object: PortableTextChild
  schemaType?: ObjectSchemaType
  path: Path
  children: ReactNode
}

const styles = stylex.create({
  wrapper: {
    alignItems: 'center',
    borderWidth: 0,
    borderBottomWidth: 2,
    borderBottomStyle: 'dotted',
    borderBottomColor: 'currentColor',
    boxShadow: 'inset 0 0 0 1px var(--card-border-color)',
    display: 'inline',
    padding: 0,
    position: 'relative',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
  },
  changed: {
    cursor: 'pointer',
  },
  removed: {
    textDecoration: 'line-through',
  },
  chevron: {
    paddingInline: primitives['--sanity-space-1'],
  },
})

function AnnotationWrapper(props: ComponentProps<'div'> & {changed?: boolean; removed?: boolean}) {
  const {changed, className, removed, style, ...rest} = props
  const merged = mergeStyleXProps(
    stylex.props(styles.wrapper, changed && styles.changed, removed && styles.removed),
    {className, style},
  )

  return <div {...rest} {...merged} />
}

export function Annotation({
  children,
  diff,
  object,
  schemaType,
  path,
  ...restProps
}: AnnotationProps) {
  const {t} = useTranslation()
  if (!schemaType) {
    return (
      <AnnotationWrapper {...restProps}>
        {t('changes.portable-text.unknown-annotation-schema-type')}
      </AnnotationWrapper>
    )
  }
  if (diff && diff.action !== 'unchanged') {
    return (
      <AnnnotationWithDiff
        {...restProps}
        diff={diff}
        object={object}
        schemaType={schemaType}
        path={path}
      >
        {children}
      </AnnnotationWithDiff>
    )
  }
  return <AnnotationWrapper>{children}</AnnotationWrapper>
}

interface AnnnotationWithDiffProps {
  diff: ObjectDiff
  object: PortableTextChild
  schemaType: ObjectSchemaType
  path: Path
  children?: ReactNode
}

function AnnnotationWithDiff({
  diff,
  children,
  object,
  schemaType,
  path,
  ...restProps
}: AnnnotationWithDiffProps) {
  const {onSetFocus} = use(ReviewChangesContext)
  const {path: fullPath} = use(DiffContext)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const {t} = useTranslation()
  const color = useDiffAnnotationColor(diff, [])
  const style = useMemo(
    () => (color ? {background: color.background, color: color.text} : {}),
    [color],
  )
  const isRemoved = diff.action === 'removed'
  const [open, setOpen] = useState(false)
  const emptyObject = object && isEmptyObject(object)
  const markDefPath = useMemo(
    () => [path[0]].concat(['markDefs', {_key: object._key}]),
    [object._key, path],
  )
  const prefix = useMemo(
    () =>
      fullPath.slice(
        0,
        fullPath.findIndex((seg) => isKeySegment(seg) && seg._key === object._key),
      ),
    [fullPath, object._key],
  )
  const annotationPath = useMemo(() => prefix.concat(path), [path, prefix])
  const myPath = useMemo(() => prefix.concat(markDefPath), [markDefPath, prefix])
  const myValue = `field-${toString(myPath)}`
  const values = useChangeIndicatorsReportedValues()
  const isEditing = useMemo(
    () => values.filter(([p]) => p.startsWith(myValue)).length > 0,
    [myValue, values],
  )

  useEffect(() => {
    if (!open && isEditing) {
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      setOpen(true)
      onSetFocus(myPath)
    }
  }, [isEditing, myPath, onSetFocus, open])

  const handleOpenPopup = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      event.stopPropagation()
      setOpen(true)
      if (!isRemoved) {
        event.preventDefault()
        onSetFocus(annotationPath) // Go to span first
        setTimeout(() => onSetFocus(myPath), 10) // Open edit object interface
      }
    },
    [annotationPath, isRemoved, myPath, onSetFocus],
  )

  useClickOutsideEvent(!isEditing && (() => setOpen(false)), () => [popoverRef.current])

  const annotation = (diff.action !== 'unchanged' && diff.annotation) || null
  const annotations = useMemo(() => (annotation ? [annotation] : []), [annotation])

  const value = useMemo(() => ({path: myPath}), [myPath])

  const popoverContent = (
    <DiffContext.Provider value={value}>
      <PopoverContainer>
        <div>
          {emptyObject && (
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={mutedStyles.text}>
              {t('changes.portable-text.empty-object-annotation', {
                annotationType: schemaType.title || schemaType.name,
              })}
            </Text>
          )}
          {!emptyObject && <ChangeList diff={diff} schemaType={schemaType} />}
        </div>
      </PopoverContainer>
    </DiffContext.Provider>
  )

  return (
    <AnnotationWrapper
      {...restProps}
      changed
      onClick={handleOpenPopup}
      removed={diff.action === 'removed'}
      style={style}
      data-changed=""
      data-removed={diff.action === 'removed' ? '' : undefined}
    >
      <Popover content={popoverContent} open={open} ref={popoverRef} portal>
        <PreviewContainer paddedStart>
          <DiffTooltip
            annotations={annotations}
            description={t('changes.portable-text.annotation', {context: diff.action})}
          >
            <InlineBox inlineFlex>
              <span>{children}</span>
              <HStack align="center" xstyle={styles.chevron}>
                <Icon color="inherit" icon={ChevronDownIcon} size="sm" />
              </HStack>
            </InlineBox>
          </DiffTooltip>
        </PreviewContainer>
      </Popover>
    </AnnotationWrapper>
  )
}
