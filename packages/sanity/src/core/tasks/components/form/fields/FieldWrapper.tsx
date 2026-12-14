import {type ReactNode} from 'react'

import {type StringFieldProps} from '../../../../form/types/fieldProps'
import {fieldWrapperRoot} from './FieldWrapper.css'

/**
 * @internal
 * Updates the padding and font weight of the field header content box.
 */
export function FieldWrapperRoot({children}: {children?: ReactNode}) {
  return <div className={fieldWrapperRoot}>{children}</div>
}

export function FieldWrapper(props: StringFieldProps) {
  return <FieldWrapperRoot>{props.renderDefault(props)}</FieldWrapperRoot>
}
