import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {type StringFieldProps} from '../../../../form/types/fieldProps'
import {fieldWrapperRoot} from './FieldWrapper.css'

/**
 * @internal
 * Updates the padding and font weight of the field header content box.
 */
export function FieldWrapperRoot(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(fieldWrapperRoot, className)} />
}

export function FieldWrapper(props: StringFieldProps) {
  return <FieldWrapperRoot>{props.renderDefault(props)}</FieldWrapperRoot>
}
