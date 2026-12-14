import * as stylex from '@stylexjs/stylex'
import {type ReactNode, type RefAttributes} from 'react'

import {Layer, StudioCard} from '../../../core/astryx'
import {LegacyLayerProvider} from '../../../core/components/transitional/LegacyLayerProvider'
import {usePane} from './usePane'

const styles = stylex.create({
  root: {
    position: 'sticky',
    bottom: 0,
  },
  card: {
    paddingBottom: 'env(safe-area-inset-bottom)',
  },
})

interface PaneFooterProps {
  children?: ReactNode
  padding?: number | number[]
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
        {...stylex.props(styles.root)}
        data-testid="pane-footer"
        // Stable CSS hook for hiding the document footer. Public contract: do not rename or remove.
        data-sanity-document-footer=""
        hidden={collapsed}
        ref={ref}
      >
        <StudioCard tone="inherit" xstyle={styles.card}>
          <StudioCard tone="inherit" padding={padding}>
            {children}
          </StudioCard>
        </StudioCard>
      </Layer>
    </LegacyLayerProvider>
  )
}
