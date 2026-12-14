import {isBooleanSchemaType, isNumberSchemaType, type SchemaType} from '@sanity/types'
import {type ChangeEvent, type FocusEvent, useCallback, useMemo, useRef, useState} from 'react'

import {rem} from '../../../../../ui-components/hooks/units'
import {Skeleton} from '../../../../../ui-components/skeleton/Skeleton'
import {type FIXME} from '../../../../FIXME'
import {useCopyPaste} from '../../../../studio/copyPaste/CopyPasteProvider'
import {FormNodeDivergenceDetail} from '../../../components/FormNodeDivergenceDetail'
import {useGetFormValue} from '../../../contexts/GetFormValue'
import {useDidUpdate} from '../../../hooks/useDidUpdate'
import {getEmptyValue} from '../../../inputs/arrays/ArrayOfPrimitivesInput/getEmptyValue'
import {insert, set, unset} from '../../../patch/patch'
import {PatchEvent} from '../../../patch/PatchEvent'
import {type PatchArg} from '../../../patch/types'
import {type ArrayOfPrimitivesItemMember} from '../../../store/types/members'
import {useFormCallbacks} from '../../../studio/contexts/FormCallbacks'
import {type ArrayInputCopyEvent} from '../../../types/event'
import {type FormDocumentValue} from '../../../types/formDocumentValue'
import {type PrimitiveInputProps} from '../../../types/inputProps'
import {type PrimitiveItemProps} from '../../../types/itemProps'
import {
  type RenderArrayOfPrimitivesItemCallback,
  type RenderInputCallback,
} from '../../../types/renderCallback'
import {pathToAnchorIdent} from '../../../utils/pathToAnchorIdent'
import {stripStegaFromPasteEvent} from '../../../utils/stegaPaste'
import {createDescriptionId} from '../../common/createDescriptionId'
import {FormNodeSuspense, type FormNodeComponentKey} from '../../common/FormNodeSuspense'
import {resolveNativeNumberInputValue} from '../../common/resolveNativeNumberInputValue'

/**
 *
 * @hidden
 * @beta
 */
export interface PrimitiveMemberItemProps {
  member: ArrayOfPrimitivesItemMember
  renderItem: RenderArrayOfPrimitivesItemCallback
  renderInput: RenderInputCallback
}

/**
 *
 * @hidden
 * @beta
 */
export function ArrayOfPrimitivesItem(props: PrimitiveMemberItemProps) {
  const focusRef = useRef<{focus: () => void}>(undefined)
  const {member, renderItem, renderInput} = props

  const [localValue, setLocalValue] = useState<undefined | string>()

  const {onPathBlur, onPathFocus, onChange} = useFormCallbacks()
  const getFormValue = useGetFormValue()
  const {onCopy} = useCopyPaste()

  useDidUpdate(member.item.focused, (hadFocus, hasFocus) => {
    if (!hadFocus && hasFocus) {
      focusRef.current?.focus()
    }
  })

  const handleBlur = useCallback(
    (event: FocusEvent) => {
      onPathBlur(member.item.path)
    },
    [member.item.path, onPathBlur],
  )

  const handleFocus = useCallback(
    (event: FocusEvent) => {
      onPathFocus(member.item.path)
    },
    [member.item.path, onPathFocus],
  )

  const handleChange = useCallback(
    (event: PatchEvent | PatchArg) => {
      onChange(PatchEvent.from(event).prefixAll(member.index))
    },
    [onChange, member.index],
  )
  const handleNativeChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      let inputValue: number | string | boolean = event.currentTarget.value
      if (isNumberSchemaType(member.item.schemaType)) {
        inputValue = event.currentTarget.valueAsNumber
        if (inputValue > Number.MAX_SAFE_INTEGER || inputValue < Number.MIN_SAFE_INTEGER) {
          return
        }
      } else if (isBooleanSchemaType(member.item.schemaType)) {
        inputValue = event.currentTarget.checked
      }

      // `valueAsNumber` returns `NaN` on empty input
      const hasEmptyValue =
        inputValue === '' || (typeof inputValue === 'number' && isNaN(inputValue))

      if (isNumberSchemaType(member.item.schemaType)) {
        // Store the local value for number inputs in order to support intermediate values
        // that includes more information than the numeric value
        // E.g. if typing `0.0` the numeric value will be 0, but we still want to show `0.0` in the input to allow typing
        // more digits
        setLocalValue(hasEmptyValue ? undefined : event.currentTarget.value)
      }

      handleChange(
        set(
          hasEmptyValue
            ? // Map direct unset patches to empty value instead in order to not *remove* elements as the user clears out the value
              // note: this creates the rather curious case where the input renders ´0´ when you try to clear it.
              getEmptyValue(member.item.schemaType)
            : inputValue,
        ),
      )
    },
    [handleChange, member.item.schemaType],
  )

  const elementProps = useMemo(
    (): PrimitiveInputProps['elementProps'] => ({
      'onBlur': handleBlur,
      'onFocus': handleFocus,
      'id': member.item.id,
      'ref': focusRef,
      'onChange': handleNativeChange,
      'onPaste': stripStegaFromPasteEvent,
      'value': resolveNativeInputValue(member.item.schemaType, member.item.value, localValue),
      'readOnly': Boolean(member.item.readOnly),
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      'placeholder': member.item.schemaType.placeholder,
      // Disable native browser autocomplete/autofill on content-editing fields
      'autoComplete': 'off',
      'aria-describedby': createDescriptionId(member.item.id, member.item.schemaType.description),
      'style': {
        anchorName: pathToAnchorIdent('input', member.item.path),
      },
    }),
    [
      handleBlur,
      handleFocus,
      handleNativeChange,
      member.item.id,
      member.item.path,
      member.item.readOnly,
      member.item.schemaType,
      member.item.value,
      localValue,
    ],
  )
  const inputProps = useMemo((): Omit<PrimitiveInputProps, 'renderDefault'> => {
    return {
      changed: member.item.changed,
      level: member.item.level,
      value: member.item.value as FIXME,
      compareValue: member.item.compareValue,
      __unstable_computeDiff: member.item.__unstable_computeDiff,
      hasUpstreamVersion: member.item.hasUpstreamVersion,
      changedFromBaseVariant: member.item.changedFromBaseVariant,
      baseVariantValue: member.item.baseVariantValue,
      hasBaseVariant: member.item.hasBaseVariant,
      readOnly: member.item.readOnly,
      schemaType: member.item.schemaType as FIXME,
      id: member.item.id,
      path: member.item.path,
      focused: member.item.focused,
      onChange: handleChange,
      validation: member.item.validation,
      presence: member.item.presence,
      elementProps,
      displayInlineChanges: member.item.displayInlineChanges ?? false,
    }
  }, [
    member.item.changed,
    member.item.__unstable_computeDiff,
    member.item.level,
    member.item.value,
    member.item.compareValue,
    member.item.hasUpstreamVersion,
    member.item.changedFromBaseVariant,
    member.item.baseVariantValue,
    member.item.hasBaseVariant,
    member.item.readOnly,
    member.item.schemaType,
    member.item.id,
    member.item.path,
    member.item.focused,
    member.item.validation,
    member.item.presence,
    member.item.displayInlineChanges,
    handleChange,
    elementProps,
  ])

  const onRemove = useCallback(() => {
    onChange(PatchEvent.from([unset([member.index])]))
  }, [member.index, onChange])

  const onInsert = useCallback(
    (event: {items: unknown[]; position: 'before' | 'after'}) => {
      onChange(PatchEvent.from([insert(event.items, event.position, [member.index])]))
    },
    [member.index, onChange],
  )

  const handleCopy = useCallback(
    (_: ArrayInputCopyEvent<unknown>) => {
      const documentValue = getFormValue([]) as FormDocumentValue
      void onCopy(member.item.path, documentValue, {
        context: {source: 'arrayItem'},
        patchType: 'append',
      })
    },
    [getFormValue, member.item.path, onCopy],
  )

  return (
    <FormNodeSuspense
      fallback={<PrimitiveItemBestEffortFallback />}
      schemaType={member.item.schemaType}
      path={member.item.path}
      components={PRIMITIVE_ITEM_COMPONENTS}
    >
      <RenderItem
        key={member.key}
        index={member.index}
        level={member.item.level}
        value={member.item.value as FIXME}
        changed={member.item.changed}
        __unstable_computeDiff={member.item.__unstable_computeDiff}
        hasUpstreamVersion={member.item.hasUpstreamVersion}
        changedFromBaseVariant={member.item.changedFromBaseVariant}
        baseVariantValue={member.item.baseVariantValue}
        hasBaseVariant={member.item.hasBaseVariant}
        title={member.item.schemaType.title}
        description={member.item.schemaType.description}
        schemaType={member.item.schemaType as FIXME}
        parentSchemaType={member.parentSchemaType}
        onInsert={onInsert}
        onCopy={handleCopy}
        onRemove={onRemove}
        presence={member.item.presence}
        validation={member.item.validation}
        readOnly={member.item.readOnly}
        focused={member.item.focused}
        onFocus={handleFocus}
        onBlur={handleBlur}
        inputId={member.item.id}
        path={member.item.path}
        render={renderItem}
      >
        <FormNodeDivergenceDetail path={member.item.path} readOnly={member.item.readOnly}>
          <RenderInput {...inputProps} render={renderInput} />
        </FormNodeDivergenceDetail>
      </RenderItem>
    </FormNodeSuspense>
  )
}

// The item's input renders inline, under the same boundary
const PRIMITIVE_ITEM_COMPONENTS: readonly FormNodeComponentKey[] = ['item', 'input']

function PrimitiveItemBestEffortFallback() {
  return (
    <Skeleton data-testid="custom-item-fallback" radius={1} animated style={{height: rem(35)}} />
  )
}

// The RenderInput and RenderItem wrappers workaround the strict refs checks in React Compiler
function RenderInput({
  render,
  ...props
}: Omit<PrimitiveInputProps, 'renderDefault'> & {
  render: RenderInputCallback
}) {
  return render(props)
}
function RenderItem({
  render,
  ...props
}: Omit<PrimitiveItemProps, 'renderDefault'> & {
  render: RenderArrayOfPrimitivesItemCallback
}) {
  return render(props)
}

function resolveNativeInputValue(
  schemaType: SchemaType,
  value: unknown,
  localValue: string | undefined,
): string {
  // this is a trick to retain type information while displaying an "empty" input
  // if this input is used to edit items in an array of numbers, the value can't really be set to empty without
  // either removing the item or losing type information (i.e. it can't be an empty string, because that's… a string)
  // so the array of numbers then use the special value `-0` to represent an empty value
  if (Object.is(value, -0)) {
    return ''
  }
  return resolveNativeNumberInputValue(schemaType, value, localValue)
}
