import * as stylex from '@stylexjs/stylex'
import {use, type ComponentType, type PropsWithChildren, type ReactNode} from 'react'
import {FormRowGutterSuppressedContext} from 'sanity/_singletons'

import {useFormGutterEnabled} from '../../hooks/useFormGutterEnabled'
import {FormCell} from './FormCell'
import {formGutterStyles} from './formGutter.styles'
import {formRowMarker} from './FormRow.stylex'

const styles = stylex.create({
  row: {
    display: 'grid',
    gridTemplateAreas: '"gutterStart body gutterEnd"',
    // A row inside another one collapses its end gutter and gap.
    gridTemplateColumns: {
      default: 'var(--formGutterSize) 1fr var(--formGutterSize)',
      [stylex.when.ancestor(':is(*)', formRowMarker)]: 'var(--formGutterSize) 1fr 0',
    },
    gap: 'var(--formGutterGap)',
    marginInlineEnd: {
      default: null,
      [stylex.when.ancestor(':is(*)', formRowMarker)]: 'calc(var(--formGutterGap) * -1)',
    },
  },
})

const areas = ['gutterStart', 'body', 'gutterEnd'] as const
export type FormArea = (typeof areas)[number]

export interface FormRowProps extends PropsWithChildren {
  gutterStartCell?: ReactNode
}

/**
 * Turn the variant gutter off for the rows rendered directly inside. A row
 * opts back in for its own descendants, so an object field's children keep
 * their gutter. Document forms leave this unset.
 *
 * @internal
 */
export function SuppressFormRowGutter(props: {children: ReactNode}) {
  return (
    <FormRowGutterSuppressedContext.Provider value={true}>
      {props.children}
    </FormRowGutterSuppressedContext.Provider>
  )
}

/**
 * @internal
 */
export const FormRow: ComponentType<FormRowProps> = ({children, gutterStartCell}) => {
  const gutterSuppressed = use(FormRowGutterSuppressedContext)
  const gutterEnabled = useFormGutterEnabled() && !gutterSuppressed

  return (
    <FormRowGutterSuppressedContext.Provider value={false}>
      <div
        data-ui="FormRow"
        data-gutter={gutterEnabled ? 'true' : undefined}
        {...stylex.props(formRowMarker, formGutterStyles.vars, styles.row)}
      >
        {gutterStartCell && <FormCell $area="gutterStart">{gutterStartCell}</FormCell>}
        <FormCell $area="body">{children}</FormCell>
      </div>
    </FormRowGutterSuppressedContext.Provider>
  )
}
