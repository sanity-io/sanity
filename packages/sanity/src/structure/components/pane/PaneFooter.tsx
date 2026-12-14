import {type ReactNode, type RefAttributes} from 'react'

import {LegacyLayerProvider} from '../../../core/components/transitional/LegacyLayerProvider'
import {Box, Card, Layer, type PaddingProps} from '../../../ui-kit'
import {paneFooter, paneFooterCard} from './PaneFooter.css'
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
      <Layer
        className={paneFooter}
        data-testid="pane-footer"
        // Stable CSS hook for hiding the document footer. Public contract: do not rename or remove.
        data-sanity-document-footer=""
        hidden={collapsed}
        ref={ref}
      >
        <Card className={paneFooterCard} tone="inherit">
          <Box padding={padding}>{children}</Box>
        </Card>
      </Layer>
    </LegacyLayerProvider>
  )
}
