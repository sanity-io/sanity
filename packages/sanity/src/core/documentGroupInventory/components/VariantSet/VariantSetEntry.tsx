import {useTheme_v2 as useThemeV2} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, type CSSProperties, type ElementType} from 'react'

import {mixToContrast} from '../../utils/contrast'
import {
  borderColorVar,
  checkboxRestBorderVar,
  fgColorVar,
  focusRingColorVar,
  space1Var,
  space2Var,
  space3Var,
  variantSetEntry,
} from './VariantSetEntry.css'

/** The contrast of a resting checkbox's border against the row: the 3:1 minimum for a control. */
const CHECKBOX_REST_CONTRAST = 3

/**
 * A row of a set (and, through VariantSetHeader, its header). Selection follows the UI 5 blue
 * ladder (see `selectionTokens`): pale blue for a checked row, strong blue with inverted text for
 * the row of the version open in the form.
 */
export function VariantSetEntry(props: ComponentProps<'div'> & {as?: ElementType}) {
  const {as: Component = 'div', className, style, ...rest} = props
  const {color, space} = useThemeV2()

  return (
    <Component
      {...rest}
      className={clsx(variantSetEntry, className)}
      style={
        {
          [space1Var]: `${space[1]}px`,
          [space2Var]: `${space[2]}px`,
          [space3Var]: `${space[3]}px`,
          [borderColorVar]: color.border,
          [focusRingColorVar]: color.focusRing,
          [fgColorVar]: color.fg,
          [checkboxRestBorderVar]: mixToContrast(color.fg, color.bg, CHECKBOX_REST_CONTRAST),
          ...style,
        } as CSSProperties
      }
    />
  )
}
