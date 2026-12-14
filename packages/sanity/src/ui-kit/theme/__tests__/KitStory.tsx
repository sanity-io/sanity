import '@repo/eval-sanity-theme/css/fonts.css'

import {type Decorator} from '@storybook/react-vite'
import {type ReactNode, useState} from 'react'

import {LayerProvider, PortalProvider} from '../../layer'
import {Card} from '../../layout/Card/Card'
import {KitProvider} from '../KitProvider'
import {type KitScheme} from '../types'

const SCHEMES: KitScheme[] = ['light', 'dark']

/**
 * One colour scheme of a story, set up as the studio sets up the kit: a `KitProvider` for the
 * scheme, a root `LayerProvider`, and a portal element inside the provider, so that popups (which
 * render in a portal) take the scheme of the story that opened them.
 */
export function KitSurface(props: {children: ReactNode; minHeight?: number; scheme: KitScheme}) {
  const {children, minHeight, scheme} = props
  const [portalElement, setPortalElement] = useState<HTMLElement | null>(null)

  return (
    <KitProvider scheme={scheme}>
      <Card
        data-testid={`scheme-${scheme}`}
        flex={1}
        padding={4}
        style={minHeight ? {minHeight} : undefined}
      >
        <LayerProvider>
          <PortalProvider element={portalElement}>{children}</PortalProvider>
        </LayerProvider>
      </Card>
      <div data-portal ref={setPortalElement} />
    </KitProvider>
  )
}

/** Renders its children under a `KitProvider` of the light scheme and of the dark scheme, side by side */
export function KitSchemes(props: {children: ReactNode; minHeight?: number}) {
  return (
    <div style={{display: 'flex', flexWrap: 'wrap'}}>
      {SCHEMES.map((scheme) => (
        <KitSurface key={scheme} minHeight={props.minHeight} scheme={scheme}>
          {props.children}
        </KitSurface>
      ))}
    </div>
  )
}

/** A decorator that renders a story under the `KitProvider` of one scheme */
export function withKitScheme(scheme: KitScheme, minHeight = 420): Decorator {
  return (Story) => (
    <KitSurface minHeight={minHeight} scheme={scheme}>
      <Story />
    </KitSurface>
  )
}
