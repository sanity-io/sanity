import {LayerProvider} from '@astryxdesign/core/Layer'
import {type ReactNode} from 'react'
import {ColorSchemeValueContext} from 'sanity/_singletons'

/** What the tool needs above it: the studio's color scheme, and Astryx's layer provider */
export function VisionTestProvider({children}: {children: ReactNode}) {
  return (
    <ColorSchemeValueContext.Provider value="light">
      <LayerProvider>{children}</LayerProvider>
    </ColorSchemeValueContext.Provider>
  )
}
