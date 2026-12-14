import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {use, type ComponentType, type PropsWithChildren, type ReactNode} from 'react'
import {FormRowGutterSuppressedContext} from 'sanity/_singletons'

import {useFormGutterEnabled} from '../../hooks/useFormGutterEnabled'
import {FormCell} from './FormCell'

const areas = ['gutterStart', 'body', 'gutterEnd'] as const
export type FormArea = (typeof areas)[number]

export interface FormRowProps extends PropsWithChildren {
  gutterStartCell?: ReactNode
}

const styles = stylex.create({
  root: {
    '--formGutterSize': '0px',
    '--formGutterGap': '0px',
    'display': 'grid',
    'gridTemplateAreas': `'${areas.join(' ')}'`,
    // Collapse the end gutter and gap for rows nested in another row.
    'gridTemplateColumns': {
      default: 'var(--formGutterSize) 1fr var(--formGutterSize)',
      [stylex.when.ancestor('[data-ui="FormRow"]')]: 'var(--formGutterSize) 1fr 0',
    },
    'marginInlineEnd': {
      default: null,
      [stylex.when.ancestor('[data-ui="FormRow"]')]: 'calc(var(--formGutterGap) * -1)',
    },
    'gap': 'var(--formGutterGap)',
  },
  gutter: {
    '--formGutterSize': primitives['--sanity-space-4'],
    '--formGutterGap': primitives['--sanity-space-3'],
  },
})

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
        {...stylex.props(styles.root, gutterEnabled && styles.gutter, stylex.defaultMarker())}
        data-ui="FormRow"
        data-gutter={gutterEnabled ? 'true' : undefined}
      >
        {gutterStartCell && <FormCell $area="gutterStart">{gutterStartCell}</FormCell>}
        <FormCell $area="body">{children}</FormCell>
      </div>
    </FormRowGutterSuppressedContext.Provider>
  )
}
