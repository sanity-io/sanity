import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {
  isKeySegment,
  type ObjectSchemaType,
  type Path,
  type PortableTextChild,
  type PortableTextObject,
} from '@sanity/types'
import {Flex, Icon, Text} from '@sanity/ui'
import {FOCUS_TERMINATOR, toString} from '@sanity/util/paths'
import {clsx} from 'clsx'
import {
  type ComponentProps,
  type CSSProperties,
  type MouseEvent,
  useCallback,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {DiffContext, ReviewChangesContext} from 'sanity/_singletons'

import {useClickOutsideEvent} from '../../../../../../ui-components/hooks/useClickOutsideEvent'
import {Popover} from '../../../../../../ui-components/popover/Popover'
import {toneClassName} from '../../../../../../ui-components/tones/tones'
import {useChangeIndicatorsReportedValues} from '../../../../../changeIndicators/tracker'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {Preview} from '../../../../../preview/components/Preview'
import {useDiffAnnotationColor} from '../../../../diff/annotations/hooks'
import {ChangeList} from '../../../../diff/components/ChangeList'
import {DiffTooltip} from '../../../../diff/components/DiffTooltip'
import {inheritColor} from '../../../../diff/components/MetaInfo.css'
import {type ObjectDiff} from '../../../../types'
import {isEmptyObject} from '../helpers'
import {
  inlineObjectBorder,
  inlineObjectRadius1,
  inlineObjectRadius2,
  inlineObjectWrapper,
} from './InlineObject.css'
import {InlineBox, PopoverContainer, PreviewContainer} from './styledComponents'

interface InlineObjectProps {
  diff?: ObjectDiff
  object: PortableTextObject
  path: Path
  schemaType?: ObjectSchemaType
}

function InlineObjectWrapper(props: ComponentProps<'div'> & {radius?: 1 | 2; border?: boolean}) {
  const {border, className, radius, ...rest} = props

  return (
    <div
      {...rest}
      className={clsx(
        toneClassName('default'),
        inlineObjectWrapper,
        border && inlineObjectBorder,
        radius === 1 && inlineObjectRadius1,
        radius === 2 && inlineObjectRadius2,
        className,
      )}
    />
  )
}

export function InlineObject({diff, object, path, schemaType}: InlineObjectProps) {
  const {t} = useTranslation()
  if (!schemaType) {
    return (
      <InlineObjectWrapper border radius={1}>
        {t('changes.portable-text.unknown-inline-object-schema-type', {schemaType: object._type})}
      </InlineObjectWrapper>
    )
  }

  if (diff) {
    return <InlineObjectWithDiff diff={diff} object={object} path={path} schemaType={schemaType} />
  }

  return (
    <InlineObjectWrapper>
      <Preview schemaType={schemaType} value={object} layout="inline" />
    </InlineObjectWrapper>
  )
}

interface InlineObjectWithDiffProps {
  diff: ObjectDiff
  object: PortableTextChild
  path: Path
  schemaType: ObjectSchemaType
}

function InlineObjectWithDiff({diff, object, path, schemaType}: InlineObjectWithDiffProps) {
  const {path: fullPath} = use(DiffContext)
  const {onSetFocus} = use(ReviewChangesContext)
  const {t} = useTranslation()
  const color = useDiffAnnotationColor(diff, [])
  const style = useMemo(
    () =>
      color
        ? ({'--annotation-bg': color.background, '--annotation-fg': color.text} as CSSProperties)
        : undefined,
    [color],
  )
  const [open, setOpen] = useState(false)
  const emptyObject = object && isEmptyObject(object)
  const isRemoved = diff.action === 'removed'
  const prefix = fullPath.slice(
    0,
    fullPath.findIndex((seg) => isKeySegment(seg) && seg._key === object._key),
  )
  const myPath = prefix.concat(path)
  const myValue = `field-${toString(myPath)}`
  const values = useChangeIndicatorsReportedValues()
  const isEditing = values.filter(([p]) => p.startsWith(myValue)).length > 0

  const focusPath = fullPath.slice(0, -1).concat(path).concat([FOCUS_TERMINATOR])

  useEffect(() => {
    if (isEditing) {
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      setOpen(true)
      onSetFocus(focusPath)
    }
  }, [focusPath, isEditing, onSetFocus])

  const handleOpenPopup = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      event.stopPropagation()
      setOpen(true)
      if (!isRemoved) {
        onSetFocus(focusPath)
        return
      }
      event.preventDefault()
    },
    [focusPath, isRemoved, onSetFocus],
  )

  const handleClose = useCallback(() => {
    setOpen(false)
  }, [])

  const value = useMemo(() => ({path: myPath}), [myPath])

  const popoverContent = (
    <DiffContext.Provider value={value}>
      <PopoverContent
        diff={diff}
        emptyObject={emptyObject}
        onClose={handleClose}
        schemaType={schemaType}
      />
    </DiffContext.Provider>
  )

  const annotation = (diff.action !== 'unchanged' && diff.annotation) || null
  const annotations = annotation ? [annotation] : []

  return (
    <InlineObjectWrapper
      onClick={handleOpenPopup}
      style={style}
      data-removed={diff.action === 'removed' ? '' : undefined}
      border
      radius={2}
    >
      <Popover content={popoverContent} open={open} portal>
        <PreviewContainer>
          <DiffTooltip
            annotations={annotations}
            description={t('changes.portable-text.inline-object', {context: diff.action})}
          >
            <InlineBox inlineFlex>
              <Preview schemaType={schemaType} value={object} layout="inline" />
              <Flex alignItems="center" paddingX={1}>
                <Icon className={inheritColor} icon={ChevronDownIcon} size={0} />
              </Flex>
            </InlineBox>
          </DiffTooltip>
        </PreviewContainer>
      </Popover>
    </InlineObjectWrapper>
  )
}

function PopoverContent({
  diff,
  emptyObject,
  onClose,
  schemaType,
}: {
  diff: ObjectDiff
  emptyObject: boolean
  onClose: () => void
  schemaType: ObjectSchemaType
}) {
  const {t} = useTranslation()
  const popoverRef = useRef<HTMLDivElement | null>(null)

  useClickOutsideEvent(onClose, () => [popoverRef.current])

  return (
    <PopoverContainer ref={popoverRef} padding={3}>
      {emptyObject && (
        <Text muted size={1} weight="medium" as="div" trim={true}>
          {t('changes.portable-text.empty-inline-object', {
            inlineObjectType: schemaType.title || schemaType.name,
          })}
        </Text>
      )}
      {!emptyObject && <ChangeList diff={diff} schemaType={schemaType} />}
    </PopoverContainer>
  )
}
