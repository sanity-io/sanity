import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Button} from '../../../../../../ui-components/button/Button'

const RING =
  'inset 0 0 0 1px var(--card-border-color), 0 0 0 1px var(--card-bg-color), 0 0 0 3px var(--card-focus-ring-color)'

const styles = stylex.create({
  button: {
    boxShadow: {
      'default': 'inset 0 0 0 1px var(--card-border-color)',
      ':focus-visible': RING,
      ':focus-within': RING,
    },
  },
})

type FileButtonProps = ComponentProps<typeof Button> & {htmlFor?: string}

// The UI SDK button makes any element it renders a focusable `role="button"`. The file input
// inside is what takes focus and keys, so the label is neither a second tab stop nor a second button
// for assistive technology.
function FileLabel(props: ComponentProps<'label'>) {
  return <label {...props} role={undefined} tabIndex={-1} />
}

/** A button rendered as the `label` of the file input inside it. */
export function FileButton(props: FileButtonProps) {
  const {xstyle, ...rest} = props
  return <Button {...rest} as={FileLabel} xstyle={[styles.button, xstyle]} />
}
