import {type ReactNode, type RefAttributes} from 'react'
import {Box, type PaddingProps} from '@sanity/ui'

import {LegacyLayerProvider} from '../../../core/components/transitional/LegacyLayerProvider'
import {paneFooterCard, paneFooterRoot} from './PaneFooter.css'
import {StickyLayer} from './StickyLayer'
import {usePane} from './usePane'

interface PaneFooterProps {
  children?: ReactNode
  padding?: PaddingProps['padding']
}

/**
 *
 * @hidden
 * @beta This API will change. DO NOT USE IN PRODUCTION.
 */
export function PaneFooter(props: PaneFooterProps & RefAttributes<HTMLDivElement>) {
  const {ref, children, padding} = props
  const {collapsed} = usePane()

  return (
    <LegacyLayerProvider zOffset="paneFooter">
      <StickyLayer
        className={paneFooterRoot}
        data-testid="pane-footer"
        // Stable CSS hook for hiding the document footer. Public contract: do not rename or remove.
        data-sanity-document-footer=""
        hidden={collapsed}
        ref={ref}
      >
        <Box className={paneFooterCard}>
          <Box padding={padding}>{children}</Box>
        </Box>
      </StickyLayer>
    </LegacyLayerProvider>
  )
}
