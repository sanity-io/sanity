/* disabling for now because the imports trigger side effects causing test snapshots to update */
import {type Config} from '../config/types'
import {type StudioThemeColorSchemeKey} from '../theme/types'
import {GlobalStyle} from './GlobalStyle'
import {type RouterHistory} from './router/types'
import {StudioLayout} from './StudioLayout'
import {StudioProvider} from './StudioProvider'

/**
 * @hidden
 * @beta */
export interface StudioProps {
  config: Config
  basePath?: string
  /**
   * Useful for scenarios where the Studio is embedded in another app,
   * and the surrounding app also implements light and dark color schemes.
   *
   * The callback is fired whenever the user selects a new color scheme in the "Appearance" menu in the top-right dropdown.
   * It also fires on first render with its initial value if you don't provide a `scheme` prop.
   *
   * If the user selects "System" in the "Appearance" menu, the callback will be fired with `"system"` as the scheme.
   * To resolve `"system"` to the same color scheme as the Studio, read the `prefers-color-scheme` media query:
   *
   * ```tsx
   * import {useState, useSyncExternalStore} from 'react'
   * import {Studio} from 'sanity'
   *
   * const query = '(prefers-color-scheme: dark)'
   * const subscribe = (onChange: () => void) => {
   *   const mql = window.matchMedia(query)
   *   mql.addEventListener('change', onChange)
   *   return () => mql.removeEventListener('change', onChange)
   * }
   *
   * export default function StudioPage() {
   *   const prefersDark = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
   *   const [_scheme, setScheme] = useState('system')
   *   const prefersScheme = prefersDark ? 'dark' : 'light'
   *   const scheme = _scheme === 'system' ? prefersScheme : _scheme
   *
   *   return (
   *     <AppLayout scheme={scheme}>
   *       <Studio config={config} onSchemeChange={setScheme} />
   *     </AppLayout>
   *   )
   * }
   * ```
   *
   *
   * @hidden
   * @beta
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  onSchemeChange?: (nextScheme: StudioThemeColorSchemeKey) => void
  /**
   * By default the Studio handles the color scheme itself, but you can provide a color scheme to use.
   * If you only define `scheme` then the top-right "Appearance" dropdown menu will be hidden,
   * and the Studio will stay in sync with the `scheme` prop.
   *
   * You may setup two-way sync and re-enable the "Appearance" dropdown menu by also providing an `onSchemeChange` callback:
   * ```tsx
   * import {Studio} from 'sanity'
   * import {useSession} from 'your-app'
   *
   * export default function StudioPage() {
   *   const session = useSession()
   *   // Overrides the default scheme to be what's in the app user session
   *   const [_scheme, setScheme] = useState(session.scheme)
   *   const scheme = _scheme === 'system' ? session.scheme : _scheme
   *
   *   return (
   *     <AppLayout scheme={scheme}>
   *       <Studio config={config} scheme={scheme} onSchemeChange={setScheme} />
   *     </AppLayout>
   *   )
   * }
   * ```
   *
   *
   * @hidden
   * @beta
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  scheme?: StudioThemeColorSchemeKey
  /**
   * @hidden
   * @beta */
  unstable_history?: RouterHistory
  /**
   * @hidden
   * @beta */
  unstable_globalStyles?: boolean
  /**
   * Overrides the document's `sanity` import map entry, for a studio loaded from the module CDN another way.
   * @hidden
   * @beta */
  unstable_importMapUrl?: string
}

/**
 * Server-rendering `<Studio />` suspends, so the caller must wrap it in its own `<Suspense>`:
 * the server renders the boundary's fallback and the client renders the Studio when it hydrates.
 * Without a boundary the server render fails with "client rendering was requested outside a
 * Suspense boundary". Client-only Studios (`renderStudio`, `sanity dev`, `sanity build`) are not affected.
 *
 * @hidden
 * @beta
 */
export function Studio(props: StudioProps): React.JSX.Element {
  const {
    basePath,
    config,
    onSchemeChange,
    scheme,
    unstable_globalStyles: globalStyles,
    unstable_history,
    unstable_importMapUrl,
  } = props

  return (
    <StudioProvider
      basePath={basePath}
      config={config}
      onSchemeChange={onSchemeChange}
      scheme={scheme}
      unstable_history={unstable_history}
      unstable_importMapUrl={unstable_importMapUrl}
    >
      {globalStyles && <GlobalStyle />}
      <StudioLayout />
    </StudioProvider>
  )
}
