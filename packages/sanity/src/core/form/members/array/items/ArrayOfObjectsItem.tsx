import {useTelemetry} from '@sanity/telemetry/react'
import {type Path} from '@sanity/types'
import {useCallback, useMemo, useRef} from 'react'
import {tap} from 'rxjs/operators'

import {rem} from '../../../../../ui-components/hooks/units'
import {Skeleton} from '../../../../../ui-components/skeleton/Skeleton'
import {useToast} from '../../../../../ui-components/toast/useToast'
import {pathToString} from '../../../../field/paths/helpers'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useResolveInitialValueForType} from '../../../../store/document/useResolveInitialValueForType'
import {useCopyPaste} from '../../../../studio/copyPaste/CopyPasteProvider'
import {FormNodeDivergenceDetail} from '../../../components/FormNodeDivergenceDetail'
import {useGetFormValue} from '../../../contexts/GetFormValue'
import {useDidUpdate} from '../../../hooks/useDidUpdate'
import {insert, setIfMissing, unset} from '../../../patch/patch'
import {PatchEvent} from '../../../patch/PatchEvent'
import {type PatchArg} from '../../../patch/types'
import {type ArrayOfObjectsItemMember} from '../../../store/types/members'
import {isEmptyItem} from '../../../store/utils/isEmptyItem'
import {FormCallbacksProvider, useFormCallbacks} from '../../../studio/contexts/FormCallbacks'
import {
  ObjectCreated,
  ObjectEdited,
  ObjectRemoved,
} from '../../../studio/tree-editing/__telemetry__/nestedObjects.telemetry'
import {useEnhancedObjectDialog} from '../../../studio/tree-editing/context/enabled/useEnhancedObjectDialog'
import {type ArrayInputCopyEvent, type ArrayInputInsertEvent} from '../../../types/event'
import {type FormDocumentValue} from '../../../types/formDocumentValue'
import {type ObjectInputProps} from '../../../types/inputProps'
import {type ObjectItem, type ObjectItemProps} from '../../../types/itemProps'
import {
  type RenderAnnotationCallback,
  type RenderArrayOfObjectsItemCallback,
  type RenderBlockCallback,
  type RenderFieldCallback,
  type RenderInputCallback,
  type RenderPreviewCallback,
} from '../../../types/renderCallback'
import {useFormBuilder} from '../../../useFormBuilder'
import {createProtoValue} from '../../../utils/createProtoValue'
import {ensureKey} from '../../../utils/ensureKey'
import {pathToAnchorIdent} from '../../../utils/pathToAnchorIdent'
import {createDescriptionId} from '../../common/createDescriptionId'
import {FormNodeSuspense, type FormNodeComponentKey} from '../../common/FormNodeSuspense'
import {resolveInitialArrayValues} from '../../common/resolveInitialArrayValues'

/**
 *
 * @hidden
 * @beta
 */
export interface MemberItemProps {
  member: ArrayOfObjectsItemMember
  renderAnnotation?: RenderAnnotationCallback
  renderBlock?: RenderBlockCallback
  renderInlineBlock?: RenderBlockCallback
  renderItem: RenderArrayOfObjectsItemCallback
  /**
   * Item renderer forwarded into the item input. Defaults to `renderItem`.
   * Grid items render their own card, but nested arrays must keep the resolved
   * item component instead of inheriting that card.
   */
  renderInputItem?: RenderArrayOfObjectsItemCallback
  renderField: RenderFieldCallback
  renderInput: RenderInputCallback
  renderPreview: RenderPreviewCallback
}

/**
 *
 * @hidden
 * @beta
 */
export function ArrayOfObjectsItem(props: MemberItemProps) {
  const focusRef = useRef<{focus: () => void}>(undefined)
  const {
    member,
    renderAnnotation,
    renderBlock,
    renderField,
    renderInlineBlock,
    renderInput,
    renderItem,
    renderInputItem,
    renderPreview,
  } = props
  const inputRenderItem = renderInputItem ?? renderItem
  const {t} = useTranslation()

  const {
    onPathBlur,
    onPathFocus,
    onChange,
    onPathOpen,
    onSetPathCollapsed,
    onSetFieldSetCollapsed,
    onFieldGroupSelect,
  } = useFormCallbacks()
  const resolveInitialValue = useResolveInitialValueForType()
  const getFormValue = useGetFormValue()
  const {onCopy} = useCopyPaste()
  const telemetry = useTelemetry()
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const {enabled: enhancedObjectDialogEnabled} = useEnhancedObjectDialog()

  useDidUpdate(member.item.focused, (hadFocus, hasFocus) => {
    if (!hadFocus && hasFocus) {
      focusRef.current?.focus()
    }
  })

  const onRemove = useCallback(() => {
    telemetry.log(ObjectRemoved, {
      location: 'array_list',
      path: pathToString(member.item.path),
      origin: enhancedObjectDialogEnabled ? 'nested-object' : 'default',
    })

    onChange(PatchEvent.from([unset([{_key: member.key}])]))
  }, [enhancedObjectDialogEnabled, member.item.path, member.key, onChange, telemetry])

  const handleOpenItem = useCallback(
    (path: Path) => {
      onPathOpen(path)
      onSetPathCollapsed(path, false)
    },
    [onPathOpen, onSetPathCollapsed],
  )
  const toast = useToast()

  const telemetryInsertSiblingsTelemetry = useCallback(
    (event: Omit<ArrayInputInsertEvent<ObjectItem>, 'referenceItem'>) => {
      telemetry.log(ObjectCreated, {
        location: 'array_list',
        position: event.position === 'before' ? 'prepended' : 'appended',
        path: pathToString(member.item.path),
        origin: enhancedObjectDialogEnabled ? 'nested-object' : 'default',
      })
    },
    [enhancedObjectDialogEnabled, member.item.path, telemetry],
  )

  // Note: this handles inserting *siblings*
  const handleInsert = useCallback(
    (event: Omit<ArrayInputInsertEvent<ObjectItem>, 'referenceItem'>) => {
      if (event.items.length === 0) {
        throw new Error('Insert event should include at least one item')
      }
      const itemsWithKeys = event.items.map((item) => ensureKey(item))

      onChange(PatchEvent.from([insert(itemsWithKeys, event.position, [{_key: member.key}])]))

      const focusItemKey = itemsWithKeys[0]._key
      const parentPath = member.item.path.slice(0, -1)
      const itemPath = [...parentPath, {_key: focusItemKey}]

      // Set focus at the first item (todo: verify that this is the expected/better behavior when adding multiple items)
      onPathFocus(itemPath)

      const shouldOpen = event.open !== false
      if (event.skipInitialValue) {
        if (shouldOpen) {
          handleOpenItem(itemPath)
          telemetryInsertSiblingsTelemetry(event)
        }
      } else {
        resolveInitialArrayValues(itemsWithKeys, member.parentSchemaType, resolveInitialValue)
          .pipe(
            tap((result) => {
              if (result.type === 'patch') {
                onChange(PatchEvent.from(result.patches))
              } else {
                toast.push({
                  title: t('inputs.array.error.cannot-resolve-initial-value-title'),
                  description: t('inputs.array.error.cannot-resolve-initial-value-description', {
                    schemaTypeTitle: result.schemaType.title,
                    errorMessage: result.error.message,
                  }),
                  status: 'error',
                })
              }
            }),
          )
          .subscribe({
            complete: () => {
              if (shouldOpen) {
                handleOpenItem(itemPath)
                telemetryInsertSiblingsTelemetry(event)
              }
            },
          })
      }
    },
    [
      onChange,
      member.key,
      member.item.path,
      member.parentSchemaType,
      onPathFocus,
      handleOpenItem,
      telemetryInsertSiblingsTelemetry,
      resolveInitialValue,
      toast,
      t,
    ],
  )

  const handleCopy = useCallback(
    (_: Omit<ArrayInputCopyEvent<ObjectItem>, 'referenceItem'>) => {
      const documentValue = getFormValue([]) as FormDocumentValue
      void onCopy(member.item.path, documentValue, {
        context: {source: 'arrayItem'},
        patchType: 'append',
      })
    },
    [getFormValue, onCopy, member.item.path],
  )

  const handleBlur = useCallback(() => {
    onPathBlur(member.item.path)
  }, [member.item.path, onPathBlur])

  const handleFocus = useCallback(() => {
    onPathFocus(member.item.path)
  }, [member.item.path, onPathFocus])

  const handleFocusChildPath = useCallback(
    (path: Path) => {
      onPathFocus(member.item.path.concat(path))
    },
    [member.item.path, onPathFocus],
  )

  const handleChange = useCallback(
    (event: PatchEvent | PatchArg) => {
      onChange(
        PatchEvent.from(event)
          .prepend(setIfMissing(createProtoValue(member.item.schemaType)))
          .prefixAll({_key: member.key}),
      )
    },
    [onChange, member.item.schemaType, member.key],
  )
  const handleCollapse = useCallback(() => {
    onSetPathCollapsed(member.item.path, true)
  }, [onSetPathCollapsed, member.item.path])

  const handleExpand = useCallback(() => {
    onSetPathCollapsed(member.item.path, false)
  }, [onSetPathCollapsed, member.item.path])

  const handleCollapseField = useCallback(
    (fieldName: string) => {
      onSetPathCollapsed(member.item.path.concat(fieldName), true)
    },
    [onSetPathCollapsed, member.item.path],
  )
  const handleExpandField = useCallback(
    (fieldName: string) => {
      onSetPathCollapsed(member.item.path.concat(fieldName), false)
    },
    [onSetPathCollapsed, member.item.path],
  )
  const handleCloseField = useCallback(() => {
    onPathOpen(member.item.path)
  }, [onPathOpen, member.item.path])
  const handleOpenField = useCallback(
    (fieldName: string) => {
      onPathOpen(member.item.path.concat(fieldName))
    },
    [onPathOpen, member.item.path],
  )
  const handleExpandFieldSet = useCallback(
    (fieldsetName: string) => {
      onSetFieldSetCollapsed(member.item.path.concat(fieldsetName), false)
    },
    [onSetFieldSetCollapsed, member.item.path],
  )
  const handleCollapseFieldSet = useCallback(
    (fieldsetName: string) => {
      onSetFieldSetCollapsed(member.item.path.concat(fieldsetName), true)
    },
    [onSetFieldSetCollapsed, member.item.path],
  )

  const handleOpen = useCallback(() => {
    telemetry.log(ObjectEdited, {
      location: 'array_list',
      position: 'nested',
      path: pathToString(member.item.path),
      origin: enhancedObjectDialogEnabled ? 'nested-object' : 'default',
    })

    onPathOpen(member.item.path)
  }, [enhancedObjectDialogEnabled, onPathOpen, member.item.path, telemetry])

  const isEmptyValue = !member.item.value || isEmptyItem(member.item.value)
  // The whole form's read-only, not the item's: an item type can be read-only in a form that is
  // edited, and an empty item added there is still discarded on close
  const formReadOnly = Boolean(useFormBuilder().readOnly)
  const handleClose = useCallback(() => {
    // Closing an empty item removes it, unless the form is read-only: a read-only form cannot be
    // patched (the comparison view's sides, a version that cannot be edited)
    if (isEmptyValue && !formReadOnly) {
      onRemove()
    }

    const parentPath = member.item.path.slice(0, -1)
    onPathOpen(parentPath)
    // @todo fix issue where the focus is on the item and not the parent
    onPathFocus(parentPath)
  }, [isEmptyValue, formReadOnly, onPathOpen, member.item.path, onPathFocus, onRemove])

  const handleSelectFieldGroup = useCallback(
    (groupName: string) => {
      onFieldGroupSelect(member.item.path, groupName)
    },
    [onFieldGroupSelect, member.item.path],
  )

  const elementProps = useMemo(
    (): ObjectInputProps['elementProps'] => ({
      'onBlur': handleBlur,
      'onFocus': handleFocus,
      'id': member.item.id,
      'ref': focusRef,
      'aria-describedby': createDescriptionId(member.item.id, member.item.schemaType.description),
      'style': {
        anchorName: pathToAnchorIdent('input', member.item.path),
      },
    }),
    [handleBlur, handleFocus, member.item.id, member.item.schemaType.description, member.item.path],
  )

  const inputProps = useMemo((): Omit<ObjectInputProps, 'renderDefault'> => {
    return {
      changed: member.item.changed,
      __unstable_computeDiff: member.item.__unstable_computeDiff,
      hasUpstreamVersion: member.item.hasUpstreamVersion,
      changedFromBaseVariant: member.item.changedFromBaseVariant,
      baseVariantValue: member.item.baseVariantValue,
      hasBaseVariant: member.item.hasBaseVariant,
      focusPath: member.item.focusPath,
      focused: member.item.focused,
      groups: member.item.groups,
      id: member.item.id,
      level: member.item.level,
      members: member.item.members,
      onChange: handleChange,
      onFieldClose: handleCloseField,
      onFieldCollapse: handleCollapseField,
      onFieldSetCollapse: handleCollapseFieldSet,
      onFieldExpand: handleExpandField,
      onFieldSetExpand: handleExpandFieldSet,
      onFieldGroupSelect: handleSelectFieldGroup,
      onPathFocus: handleFocusChildPath,
      onFieldOpen: handleOpenField,
      path: member.item.path,
      presence: member.item.presence,
      readOnly: member.item.readOnly,
      renderAnnotation,
      renderBlock,
      renderField,
      renderInlineBlock,
      renderInput,
      renderItem: inputRenderItem,
      renderPreview,
      schemaType: member.item.schemaType,
      validation: member.item.validation,
      value: member.item.value,
      compareValue: member.item.compareValue,
      elementProps: elementProps,
      displayInlineChanges: member.item.displayInlineChanges ?? false,
    }
  }, [
    elementProps,
    member.item.hasUpstreamVersion,
    member.item.changedFromBaseVariant,
    member.item.baseVariantValue,
    member.item.hasBaseVariant,
    handleChange,
    handleCloseField,
    handleCollapseField,
    handleCollapseFieldSet,
    handleExpandField,
    handleExpandFieldSet,
    handleFocusChildPath,
    handleOpenField,
    handleSelectFieldGroup,
    member.item.changed,
    member.item.__unstable_computeDiff,
    member.item.focusPath,
    member.item.focused,
    member.item.groups,
    member.item.id,
    member.item.level,
    member.item.members,
    member.item.path,
    member.item.presence,
    member.item.readOnly,
    member.item.schemaType,
    member.item.validation,
    member.item.value,
    member.item.compareValue,
    member.item.displayInlineChanges,
    renderAnnotation,
    renderBlock,
    renderField,
    renderInlineBlock,
    renderInput,
    inputRenderItem,
    renderPreview,
  ])

  return (
    <FormCallbacksProvider
      onFieldGroupSelect={onFieldGroupSelect}
      onChange={handleChange}
      onPathOpen={onPathOpen}
      onSetFieldSetCollapsed={onSetFieldSetCollapsed}
      onSetPathCollapsed={onSetPathCollapsed}
      onPathBlur={onPathBlur}
      onPathFocus={onPathFocus}
    >
      <FormNodeSuspense
        fallback={<ObjectItemBestEffortFallback />}
        schemaType={member.item.schemaType}
        path={member.item.path}
        components={OBJECT_ITEM_COMPONENTS}
      >
        <RenderItem
          key={member.key}
          index={member.index}
          level={member.item.level}
          value={member.item.value}
          compareValue={member.item.compareValue}
          __unstable_computeDiff={member.item.__unstable_computeDiff}
          hasUpstreamVersion={member.item.hasUpstreamVersion}
          changedFromBaseVariant={member.item.changedFromBaseVariant}
          baseVariantValue={member.item.baseVariantValue}
          hasBaseVariant={member.item.hasBaseVariant}
          title={member.item.schemaType.title}
          description={member.item.schemaType.description}
          collapsible={member.collapsible}
          collapsed={member.collapsed}
          schemaType={member.item.schemaType}
          parentSchemaType={member.parentSchemaType}
          onInsert={handleInsert}
          onCopy={handleCopy}
          onRemove={onRemove}
          presence={member.item.presence}
          validation={member.item.validation}
          open={member.open}
          onOpen={handleOpen}
          onClose={handleClose}
          onExpand={handleExpand}
          onCollapse={handleCollapse}
          readOnly={member.item.readOnly}
          focused={member.item.focused}
          onFocus={handleFocus}
          onBlur={handleBlur}
          inputId={member.item.id}
          path={member.item.path}
          changed={member.item.changed}
          inputProps={inputProps}
          render={renderItem}
        >
          <RenderInput
            {...inputProps}
            render={(...renderProps) => (
              <FormNodeDivergenceDetail path={member.item.path} readOnly={member.item.readOnly}>
                {renderInput(...renderProps)}
              </FormNodeDivergenceDetail>
            )}
          />
        </RenderItem>
      </FormNodeSuspense>
    </FormCallbacksProvider>
  )
}

// The item's input opens in a dialog or popover, which has a boundary of its own
const OBJECT_ITEM_COMPONENTS: readonly FormNodeComponentKey[] = ['item']

// The height of a default preview row
function ObjectItemBestEffortFallback() {
  return (
    <Skeleton data-testid="custom-item-fallback" radius={1} animated style={{height: rem(59)}} />
  )
}

// The RenderInput and RenderItem wrappers workaround the strict refs checks in React Compiler
function RenderInput({
  render,
  ...props
}: Omit<ObjectInputProps, 'renderDefault'> & {
  render: RenderInputCallback
}) {
  return render(props)
}
function RenderItem({
  render,
  ...props
}: Omit<ObjectItemProps, 'renderDefault'> & {
  render: RenderArrayOfObjectsItemCallback
}) {
  return render(props)
}
