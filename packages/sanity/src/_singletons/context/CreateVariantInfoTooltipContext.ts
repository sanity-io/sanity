import {createContext} from 'react'

/**
 * Tells the Create variant form whether each field's info tooltip is showing, by the info button's
 * id, so Escape closes an open tooltip before it closes the form.
 *
 * @internal
 */
export const CreateVariantInfoTooltipContext = createContext<
  ((id: string, shown: boolean) => void) | null
>(null)
