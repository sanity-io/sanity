import {type CSSProperties, useEffect, useRef} from 'react'
import {type Tool, useClient} from 'sanity'
import {Toaster} from 'ui5'

import {useVisionTelemetry} from './__telemetry__/useVisionTelemetry'
import {DEFAULT_API_VERSION} from './apiVersions'
import {VisionContainer} from './containers/VisionContainer'
import {VisionErrorBoundary} from './containers/VisionErrorBoundary'
import * as themeStyles from './redesign/components/themeTokens.module.css'
import {VisionRedesign} from './redesign/components/VisionRedesign'
import {type VisionConfig} from './types'

/** Takes part in no layout: it only carries the theme tokens down to the toasts */
const TOASTER_SCOPE_STYLE: CSSProperties = {display: 'contents'}

/**
 * The ui5 `Toaster` shows and hides its section with the Popover API, which Firefox before 125
 * lacks: its effect calls `matches(':popover-open')`, which throws there and crashes the tool.
 * Without the API the `popover` attribute does nothing and ui5's styles already fix the section to
 * the corner, so those calls only need to do nothing. A ref runs before the Toaster's effect.
 */
function shimToasterPopover(scope: HTMLDivElement | null) {
  const section = scope?.querySelector<HTMLElement>(':scope > [data-ui="Toaster"]')
  if (!section || typeof section.showPopover === 'function') return
  const matches = section.matches.bind(section)
  Object.assign(section, {
    matches: (selector: string) => selector !== ':popover-open' && matches(selector),
    showPopover: () => {},
    hidePopover: () => {},
  })
}

interface SanityVisionProps {
  tool: Tool<VisionConfig>
}

function SanityVision(props: SanityVisionProps) {
  const client = useClient({apiVersion: '1'})
  const config: VisionConfig = {
    defaultApiVersion: DEFAULT_API_VERSION,
    ...props.tool.options,
  }

  const telemetry = useVisionTelemetry()
  // Once per mount: an `<Activity>` reveal re-runs effects without remounting
  const openedRef = useRef(false)
  useEffect(() => {
    if (openedRef.current) return
    openedRef.current = true
    telemetry.opened('redesign')
  }, [telemetry])

  // Studio mounts a @sanity/ui v4 ToastProvider, which the ui5 `useToast` cannot push to. The
  // toasts are outside Vision's root, so they read the studio theme from this wrapper instead
  return (
    <div className={themeStyles.themeTokens} ref={shimToasterPopover} style={TOASTER_SCOPE_STYLE}>
      <Toaster>
        <VisionErrorBoundary>
          <VisionContainer client={client} config={config}>
            {(loaded) => <VisionRedesign {...loaded} config={config} />}
          </VisionContainer>
        </VisionErrorBoundary>
      </Toaster>
    </div>
  )
}

export default SanityVision
