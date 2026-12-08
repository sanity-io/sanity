// react-dom ships without types and this package does not list @types/react-dom (adding it would
// change the root lockfile). The ported result toast needs only createPortal.
declare module 'react-dom' {
  import {type ReactNode, type ReactPortal} from 'react'

  export function createPortal(
    children: ReactNode,
    container: Element | DocumentFragment,
  ): ReactPortal
}
