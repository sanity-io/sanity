import {type ReactNode} from 'react'

import {type StringFieldProps} from '../../../../form/types/fieldProps'

// The field header belongs to the form, so the wrapper resets its padding and label weight with a
// stylesheet scoped to the wrapper.
const FIELD_WRAPPER_CSS = `
/* Reset the padding of the field header content box */
[data-tasks-field-wrapper] [data-ui='fieldHeaderContentBox'] {
  padding: 0;
}
[data-tasks-field-wrapper] [data-ui='fieldHeaderContentBox'] label {
  font-weight: 400;
}
`

/**
 * @internal
 * Updates the padding and font weight of the field header content box.
 */
export function FieldWrapperRoot({children}: {children?: ReactNode}) {
  return (
    <div data-tasks-field-wrapper="">
      <style href="sanity-tasks-field-wrapper" precedence="default">
        {FIELD_WRAPPER_CSS}
      </style>
      {children}
    </div>
  )
}

export function FieldWrapper(props: StringFieldProps) {
  return <FieldWrapperRoot>{props.renderDefault(props)}</FieldWrapperRoot>
}
