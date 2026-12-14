import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {type StringFieldProps} from '../../../../form/types/fieldProps'

const styles = stylex.create({
  root: {
    // Reset the padding of the field header content box
    padding: {'default': null, ":is(*) [data-ui='fieldHeaderContentBox']": 0},
    fontWeight: {'default': null, ":is(*) [data-ui='fieldHeaderContentBox'] label": 400},
  },
})

/**
 * @internal
 * Updates the padding and font weight of the field header content box.
 */
export function FieldWrapperRoot(props: {children?: ReactNode}) {
  return <div {...stylex.props(styles.root)}>{props.children}</div>
}

export function FieldWrapper(props: StringFieldProps) {
  return <FieldWrapperRoot>{props.renderDefault(props)}</FieldWrapperRoot>
}
