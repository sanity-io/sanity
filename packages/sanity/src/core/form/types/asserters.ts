import {
  isArrayOfBlocksSchemaType,
  isArrayOfObjectsSchemaType,
  isArrayOfPrimitivesSchemaType,
  isBooleanSchemaType,
  isNumberSchemaType,
  isObjectSchemaType,
  isStringSchemaType,
} from '@sanity/types'

import {
  type ArrayOfObjectsInputProps,
  type ArrayOfPrimitivesInputProps,
  type BooleanInputProps,
  type InputProps,
  type NumberInputProps,
  type ObjectInputProps,
  type StringInputProps,
} from './inputProps'
import {type ItemProps, type ObjectItemProps} from './itemProps'

/**
 * Checks whether item props belong to an object item, based on the item's schema type.
 * Use it in a custom item component to narrow {@link ItemProps} to {@link ObjectItemProps}.
 *
 * @public
 */
export function isObjectItemProps(
  item: ItemProps | Omit<ItemProps, 'renderDefault'>,
): item is ObjectItemProps {
  return isObjectSchemaType(item.schemaType)
}

/**
 * Checks whether input props belong to an object input, based on the field's schema type.
 * Use it in a custom input component to narrow {@link InputProps} to {@link ObjectInputProps}.
 *
 * @public
 */
export function isObjectInputProps(
  inputProps: InputProps | Omit<InputProps, 'renderDefault'>,
): inputProps is ObjectInputProps {
  return isObjectSchemaType(inputProps.schemaType)
}

/**
 * Checks whether input props belong to a string input, based on the field's schema type.
 * Use it in a custom input component to narrow {@link InputProps} to {@link StringInputProps}.
 *
 * @public
 */
export function isStringInputProps(
  inputProps: InputProps | Omit<InputProps, 'renderDefault'>,
): inputProps is StringInputProps {
  return isStringSchemaType(inputProps.schemaType)
}

/**
 * Checks whether input props belong to a number input, based on the field's schema type.
 * Use it in a custom input component to narrow {@link InputProps} to {@link NumberInputProps}.
 *
 * @public
 */
export function isNumberInputProps(
  inputProps: InputProps | Omit<InputProps, 'renderDefault'>,
): inputProps is NumberInputProps {
  return isNumberSchemaType(inputProps.schemaType)
}

/**
 * Checks whether input props belong to a boolean input, based on the field's schema type.
 * Use it in a custom input component to narrow {@link InputProps} to {@link BooleanInputProps}.
 *
 * @public
 */
export function isBooleanInputProps(
  inputProps: InputProps | Omit<InputProps, 'renderDefault'>,
): inputProps is BooleanInputProps {
  return isBooleanSchemaType(inputProps.schemaType)
}

/**
 * Checks whether input props belong to an array of objects input, based on the field's schema type.
 * Use it in a custom input component to narrow {@link InputProps} to {@link ArrayOfObjectsInputProps}.
 *
 * @public
 */
export function isArrayOfObjectsInputProps(
  inputProps: InputProps | Omit<InputProps, 'renderDefault'>,
): inputProps is ArrayOfObjectsInputProps {
  return isArrayOfObjectsSchemaType(inputProps.schemaType)
}

/**
 * Checks whether input props belong to a Portable Text input (an array of blocks), based on the field's schema type.
 * Use it in a custom input component to narrow {@link InputProps} to {@link ArrayOfObjectsInputProps}.
 *
 * @public
 */
export function isArrayOfBlocksInputProps(
  inputProps: InputProps | Omit<InputProps, 'renderDefault'>,
): inputProps is ArrayOfObjectsInputProps {
  return isArrayOfBlocksSchemaType(inputProps.schemaType)
}

/**
 * Checks whether input props belong to an array of primitives input, such as an array of strings or numbers, based on the field's schema type.
 * Use it in a custom input component to narrow {@link InputProps} to {@link ArrayOfPrimitivesInputProps}.
 *
 * @public
 */
export function isArrayOfPrimitivesInputProps(
  inputProps: InputProps | Omit<InputProps, 'renderDefault'>,
): inputProps is ArrayOfPrimitivesInputProps {
  return isArrayOfPrimitivesSchemaType(inputProps.schemaType)
}
