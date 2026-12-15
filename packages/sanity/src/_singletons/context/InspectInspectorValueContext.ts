import {createContext} from 'react'

/**
 * The value the "Inspect" document inspector shows. Its JSON tree renders the same label component
 * on every line, which reads the value from here to copy the object or array of a line.
 *
 * @internal
 */
export const InspectInspectorValueContext = createContext<unknown>(undefined)
