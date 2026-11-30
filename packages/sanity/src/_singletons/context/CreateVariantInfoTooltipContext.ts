import {createContext} from 'react'

/**
 * Tells the Create variant form whether a field's info tooltip is showing, so Escape closes that
 * tooltip before it closes the form.
 *
 * @internal
 */
export const CreateVariantInfoTooltipContext = createContext<((shown: boolean) => void) | null>(
  null,
)
