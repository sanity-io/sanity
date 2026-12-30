import {createContext} from 'react'

/**
 * When true, the form rows rendered inside skip the gutter. `FormRow` sets this
 * for its descendants, so nested rows only have a gutter in a form that has marks
 * to show.
 *
 * @internal
 */
export const FormRowGutterSuppressedContext = createContext(false)
