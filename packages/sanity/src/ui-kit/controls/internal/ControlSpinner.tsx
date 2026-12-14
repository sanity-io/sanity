import {SpinnerIcon} from '@sanity/icons/Spinner'

import {spinnerIcon} from './ControlSpinner.css'
import {ControlText} from './ControlText'

/**
 * The spinner of a loading control, the `Spinner` of `@sanity/ui` v4 (an icon in a text block).
 * The kit's `display/Spinner` replaces it once that area lands.
 * @internal
 */
export function ControlSpinner() {
  return (
    <span data-ui="Spinner">
      <ControlText size={2}>
        <SpinnerIcon className={spinnerIcon} />
      </ControlText>
    </span>
  )
}
