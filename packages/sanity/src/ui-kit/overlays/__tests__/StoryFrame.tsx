import {type ReactNode, useState} from 'react'

import {PortalProvider} from '../../layer'
import {frame} from './StoryFrame.css'

/**
 * Renders its children on a canvas in `scheme`, for the stories of the overlays. Popups portal
 * into the canvas, like they portal into the studio's element, so that they take its scheme.
 */
export function StoryFrame(props: {children: ReactNode; scheme: 'light' | 'dark'}) {
  const [portalElement, setPortalElement] = useState<HTMLElement | null>(null)

  return (
    <div className={frame} data-scheme={props.scheme}>
      <PortalProvider element={portalElement}>{props.children}</PortalProvider>
      <div data-portal ref={setPortalElement} />
    </div>
  )
}
