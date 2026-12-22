import {type FieldDefinition, type ObjectSchemaType} from '@sanity/types'
import {vi} from 'vitest'

import {type FieldMember} from '../../src/core/form/store/types/members'
import {type ObjectFormNode} from '../../src/core/form/store/types/nodes'
import {defaultRenderField, defaultRenderInput} from '../../src/core/form/studio/defaults'
import {type ComplexElementProps, type ObjectInputProps} from '../../src/core/form/types/inputProps'
import {
  defaultRenderAnnotation,
  defaultRenderBlock,
  defaultRenderInlineBlock,
  defaultRenderItem,
  defaultRenderPreview,
} from './defaults'
import {renderInput, type TestRenderInputContext, type TestRenderInputProps} from './renderInput'
import {type TestRenderProps} from './types'

const noopRenderDefault = () => <></>

export type TestRenderObjectInputCallback = (
  inputProps: ObjectInputProps,
  context: TestRenderInputContext,
) => React.JSX.Element

export async function renderObjectInput(options: {
  additionalSchemaTypes?: Array<{name: string; [key: string]: unknown}>
  configOverrides?: Record<string, unknown>
  fieldDefinition: FieldDefinition<'object'>
  props?: TestRenderProps
  render: TestRenderObjectInputCallback
}) {
  const {
    additionalSchemaTypes,
    configOverrides,
    fieldDefinition,
    props,
    render: initialRender,
  } = options

  const onFieldClose = vi.fn()
  const onFieldCollapse = vi.fn()
  const onFieldSetCollapse = vi.fn()
  const onFieldExpand = vi.fn()
  const onFieldSetExpand = vi.fn()
  const onFieldOpen = vi.fn()
  const onFieldGroupSelect = vi.fn()

  function transformProps(
    inputProps: TestRenderInputProps<ComplexElementProps>,
    context: TestRenderInputContext,
  ): ObjectInputProps {
    const {formState} = context
    const {onPathFocus, path, schemaType, value, ...restProps} = inputProps
    const fieldMember = formState.members?.find(
      (member) => member.kind === 'field' && member.name === fieldDefinition.name,
    ) as FieldMember<ObjectFormNode> | undefined
    const field = fieldMember?.field

    // @ts-expect-error -- pre-existing, fix later
    return {
      ...restProps,
      changed: false,
      groups: field?.groups || [],
      members: field?.members || [],
      onFieldClose,
      onFieldCollapse,
      onFieldSetCollapse,
      onFieldExpand,
      onFieldSetExpand,
      onFieldGroupSelect,
      onPathFocus: onPathFocus,
      onFieldOpen,
      path,
      renderAnnotation: defaultRenderAnnotation,
      renderBlock: defaultRenderBlock,
      renderField: defaultRenderField,
      renderInlineBlock: defaultRenderInlineBlock,
      renderInput: defaultRenderInput,
      renderItem: defaultRenderItem,
      renderPreview: defaultRenderPreview,
      schemaType: schemaType as ObjectSchemaType,
      value: value as Record<string, any>,
      renderDefault: noopRenderDefault,
    }
  }

  const result = await renderInput<ComplexElementProps>({
    additionalSchemaTypes,
    configOverrides,
    fieldDefinition,
    props,
    render: (inputProps, context) => initialRender(transformProps(inputProps, context), context),
  })

  return result
}
