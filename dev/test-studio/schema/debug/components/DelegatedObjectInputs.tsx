import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'
import {
  type ArrayOfObjectsInputProps,
  type ArrayOfPrimitivesInputProps,
  type BooleanInputProps,
  type CrossDatasetReferenceInputProps,
  type DateInputProps,
  type DateTimeInputProps,
  type FileInputProps,
  type ImageInputProps,
  type NumberInputProps,
  type ObjectInputProps,
  type PortableTextInputProps,
  type ReferenceInputProps,
  type SlugInputProps,
  type StringInputProps,
  PortableTextInput,
  ArrayOfObjectsInput,
  ObjectInput,
  ReferenceInput,
  SlugInput,
  StringInput,
  ArrayOfPrimitivesInput,
  DateTimeInput,
  FileInput,
  ImageInput,
} from 'sanity'

/* These ensure that all the native inputs are exported and assignable to defineField.components.input*/
const styles = stylex.create({
  border: {
    borderColor: semantic['--sanity-color-surface-default-border'],
    borderStyle: 'dashed',
    borderWidth: 1,
    padding: primitives['--sanity-space-2'],
  },
})

function DelegateBorder({children}: {children?: ReactNode | undefined}) {
  return <div {...stylex.props(styles.border)}>{children}</div>
}

export function DelegatedUniversalArrayInput(
  props: ArrayOfObjectsInputProps | ArrayOfPrimitivesInputProps,
) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedArrayOfOptionsInput(
  props: ArrayOfObjectsInputProps | ArrayOfPrimitivesInputProps,
) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedArrayOfPrimitivesInput(props: ArrayOfPrimitivesInputProps) {
  return (
    <DelegateBorder>
      <ArrayOfPrimitivesInput {...props} />
    </DelegateBorder>
  )
}

export function DelegatedArrayOfObjectsInput(props: ArrayOfObjectsInputProps) {
  return (
    <DelegateBorder>
      <ArrayOfObjectsInput {...props} />
    </DelegateBorder>
  )
}

export function DelegatedTagsArrayInput(props: ArrayOfPrimitivesInputProps) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedBooleanInput(props: BooleanInputProps) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedDateInput(props: DateInputProps) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedDatetimeInput(props: DateTimeInputProps) {
  return (
    <DelegateBorder>
      <DateTimeInput {...props} />
    </DelegateBorder>
  )
}

export function DelegatedNumberInput(props: NumberInputProps) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedReferenceInput(props: ReferenceInputProps) {
  return (
    <DelegateBorder>
      <ReferenceInput {...props} />
    </DelegateBorder>
  )
}

export function DelegatedCrossDatasetReferenceInput(props: CrossDatasetReferenceInputProps) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedFileInput(props: FileInputProps) {
  return (
    <DelegateBorder>
      <FileInput {...props} />
    </DelegateBorder>
  )
}

export function DelegatedSlugInput(props: SlugInputProps) {
  return (
    <DelegateBorder>
      <SlugInput {...props} />
    </DelegateBorder>
  )
}

export function DelegatedImageInput(props: ImageInputProps) {
  return (
    <DelegateBorder>
      <ImageInput {...props} />
    </DelegateBorder>
  )
}

export function DelegatedObjectInput(props: ObjectInputProps) {
  return (
    <DelegateBorder>
      <ObjectInput {...props} />
    </DelegateBorder>
  )
}

export function DelegatedStringInput(props: StringInputProps) {
  return (
    <DelegateBorder>
      <StringInput {...props} />
    </DelegateBorder>
  )
}

export function DelegatedTextInput(props: StringInputProps) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedTelephoneInput(props: StringInputProps) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedEmailInput(props: StringInputProps) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedSelectInput(props: StringInputProps) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedUrlInput(props: StringInputProps) {
  return <DelegateBorder>{props.renderDefault(props)}</DelegateBorder>
}

export function DelegatedPTEInput(props: ArrayOfObjectsInputProps) {
  // lets just live with the need to cast here
  return (
    <DelegateBorder>
      <PortableTextInput {...(props as unknown as PortableTextInputProps)} />
    </DelegateBorder>
  )
}
