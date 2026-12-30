import {useTheme_v2 as useThemeV2} from '@sanity/ui'
import {
  type ComponentType,
  type CSSProperties,
  type PropsWithChildren,
  type ReactNode,
  use,
} from 'react'
import {BaseVariantComparisonContext, FormRowGutterSuppressedContext} from 'sanity/_singletons'

import {useDocumentDivergences} from '../../contexts/DivergencesProvider'
import {useFormGutterEnabled} from '../../hooks/useFormGutterEnabled'
import {FormCell} from './FormCell'
import {gutterSpace3Var, gutterSpace4Var} from './formGutterCustomProperties.css'
import {type areas, formRowContainer} from './FormRow.css'

export type FormArea = (typeof areas)[number]

export interface FormRowProps extends PropsWithChildren {
  gutterStartCell?: ReactNode
}

/**
 * Turn the gutter off for every row rendered inside, for a form that never shows
 * a mark. Document forms leave this unset.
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
  const divergenceNavigator = useDocumentDivergences()
  const hasDivergences =
    divergenceNavigator.enabled && divergenceNavigator.state.divergences.length > 0
  const comparesWithBaseVariant = use(BaseVariantComparisonContext) !== undefined
  // `FormContainer` widens to make room for the gutter of the outermost rows, but the gutter of a
  // nested row indents its field, so it is only reserved while the form has marks to show.
  const nestedGutterSuppressed = gutterSuppressed || !(hasDivergences || comparesWithBaseVariant)

  return (
    <FormRowGutterSuppressedContext.Provider value={nestedGutterSuppressed}>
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
