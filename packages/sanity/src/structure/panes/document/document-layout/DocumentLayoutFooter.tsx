import {type Dispatch, type SetStateAction, useMemo} from 'react'

import {PortalProvider} from '../../../../ui-components/portal/PortalProvider'
import {TooltipDelayGroupProvider} from '../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {PaneFooter} from '../../../components/pane/PaneFooter'
import {DOCUMENT_PANEL_PORTAL_ELEMENT} from '../../../constants'
import {DocumentStatusBar} from '../statusBar/DocumentStatusBar'

export function DocumentLayoutFooter({
  documentPanelPortalElement,
  setFooterElement,
  setActionsBoxElement,
}: {
  documentPanelPortalElement: HTMLElement | null
  setFooterElement: Dispatch<SetStateAction<HTMLDivElement | null>>
  setActionsBoxElement: Dispatch<SetStateAction<HTMLDivElement | null>>
}) {
  const portalElements = useMemo(
    () => ({[DOCUMENT_PANEL_PORTAL_ELEMENT]: documentPanelPortalElement}),
    [documentPanelPortalElement],
  )

  return (
    // The portal element comes from `DocumentPanel`.
    <PortalProvider __unstable_elements={portalElements}>
      <PaneFooter ref={setFooterElement} padding={1}>
        <TooltipDelayGroupProvider>
          <DocumentStatusBar actionsBoxRef={setActionsBoxElement} />
        </TooltipDelayGroupProvider>
      </PaneFooter>
    </PortalProvider>
  )
}
