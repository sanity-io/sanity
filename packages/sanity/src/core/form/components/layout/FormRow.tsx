import {useTheme_v2 as useThemeV2} from '@sanity/ui'
import {
  type ComponentType,
  type CSSProperties,
  type PropsWithChildren,
  type ReactNode,
  use,
} from 'react'
import {FormRowGutterSuppressedContext} from 'sanity/_singletons'

import {useFormGutterEnabled} from '../../hooks/useFormGutterEnabled'
import {FormCell} from './FormCell'
import {gutterSpace3Var, gutterSpace4Var} from './formGutterCustomProperties.css'
import {type areas, formRowContainer} from './FormRow.css'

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
  const {space} = useThemeV2()

  return (
    <FormRowGutterSuppressedContext.Provider value={false}>
      <div
        className={formRowContainer}
        data-ui="FormRow"
        data-gutter={gutterEnabled ? 'true' : undefined}
        style={
          gutterEnabled
            ? ({
                [gutterSpace4Var]: `${space[4]}px`,
                [gutterSpace3Var]: `${space[3]}px`,
              } as CSSProperties)
            : undefined
        }
      >
        {gutterStartCell && <FormCell $area="gutterStart">{gutterStartCell}</FormCell>}
        <FormCell $area="body">{children}</FormCell>
      </div>
    </FormRowGutterSuppressedContext.Provider>
  )
}
