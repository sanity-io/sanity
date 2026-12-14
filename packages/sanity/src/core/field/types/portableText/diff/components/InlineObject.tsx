import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {
  isKeySegment,
  type ObjectSchemaType,
  type Path,
  type PortableTextChild,
  type PortableTextObject,
} from '@sanity/types'
import {FOCUS_TERMINATOR, toString} from '@sanity/util/paths'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentProps,
  type MouseEvent,
  useCallback,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {DiffContext, ReviewChangesContext} from 'sanity/_singletons'

import {Card, Flex, Icon, Text, useClickOutsideEvent} from '../../../../../../kit'
import {Popover} from '../../../../../../ui-components/popover/Popover'
import {useChangeIndicatorsReportedValues} from '../../../../../changeIndicators/tracker'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {Preview} from '../../../../../preview/components/Preview'
import {useDiffAnnotationColor} from '../../../../diff/annotations/hooks'
import {ChangeList} from '../../../../diff/components/ChangeList'
import {DiffTooltip} from '../../../../diff/components/DiffTooltip'
import {type ObjectDiff} from '../../../../types'
import {isEmptyObject} from '../helpers'
import {InlineBox, PopoverContainer, PreviewContainer} from './styledComponents'

interface InlineObjectProps {
  diff?: ObjectDiff
  object: PortableTextObject
  path: Path
  schemaType?: ObjectSchemaType
}

const styles = stylex.create({
  inlineObjectWrapper: {
    display: 'inline',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    alignItems: 'center',
    textDecorationLine: {
      'default': null,
      ':is([data-removed])': 'line-through',
    },
  },
  inlineBox: {
    display: 'inline-flex',
  },
})

function InlineObjectWrapper(props: Omit<ComponentProps<typeof Card>, 'as'>) {
  const {xstyle, ...rest} = props

  return <Card {...rest} xstyle={[styles.inlineObjectWrapper, xstyle]} />
}

export function InlineObject({diff, object, schemaType, ...restProps}: InlineObjectProps) {
  const {t} = useTranslation()
  if (!schemaType) {
    return (
      <InlineObjectWrapper {...restProps} border radius={1}>
        {t('changes.portable-text.unknown-inline-object-schema-type', {schemaType: object._type})}
      </InlineObjectWrapper>
    )
  }

  if (diff) {
    return (
      <InlineObjectWithDiff {...restProps} diff={diff} object={object} schemaType={schemaType} />
    )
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

function InlineObjectWithDiff({
  diff,
  object,
  path,
  schemaType,
  ...restProps
}: InlineObjectWithDiffProps) {
  const {path: fullPath} = use(DiffContext)
  const {onSetFocus} = use(ReviewChangesContext)
  const {t} = useTranslation()
  const color = useDiffAnnotationColor(diff, [])
  const style = useMemo(
    () => (color ? {background: color.background, color: color.text} : {}),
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
      {...restProps}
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
            <InlineBox xstyle={styles.inlineBox}>
              <Preview schemaType={schemaType} value={object} layout="inline" />
              <Flex alignItems="center" paddingX={1}>
                <Icon icon={ChevronDownIcon} size={0} style={{color: 'inherit'}} />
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
