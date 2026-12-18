import {PortalProvider, usePortal, useTheme_v2 as useThemeV2} from '@sanity/ui'
import {rgba} from '@sanity/ui/theme'
import {type ReactNode, useInsertionEffect, useMemo, useState} from 'react'

import {STUDIO_ROOT_PORTAL_ELEMENT} from './constants'
import {
  bgColorVar,
  borderColorVar,
  GLOBAL_STYLES_ATTRIBUTE,
  mutedFgColorVar,
  resizerImageVar,
  selectionColorVar,
  STYLE_SCOPE_ATTRIBUTE,
  textFontFamilyVar,
  textMediumWeightVar,
} from './globalStyles'

const scopeAttributes = {[STYLE_SCOPE_ATTRIBUTE]: ''}

// Construct a resize handle icon as a data URI, to be displayed in browsers that support the `::-webkit-resizer` selector.
function buildResizeHandleDataUri(hexColor: string) {
  const encodedStrokeColor = encodeURIComponent(hexColor)
  const encodedSvg = `%3Csvg width='9' height='9' viewBox='0 0 9 9' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 8L8 1' stroke='${encodedStrokeColor}' stroke-linecap='round'/%3E%3Cpath d='M5 8L8 5' stroke='${encodedStrokeColor}' stroke-linecap='round'/%3E%3C/svg%3E%0A`
  return `url("data:image/svg+xml,${encodedSvg}")`
}

type Vars = Record<string, string>

const VAR_NAMES = [
  resizerImageVar,
  borderColorVar,
  mutedFgColorVar,
  selectionColorVar,
  bgColorVar,
  textFontFamilyVar,
  textMediumWeightVar,
]

/**
 * Studios mounted in the same document share `<html>`. The most recently mounted instance's
 * values win, like the last injected global stylesheet did, a theme change keeps an instance's
 * position, and unmounting one instance hands the root back to the remaining ones instead of
 * stripping their values. `Map` preserves insertion order on `set` for an existing key.
 */
const instances = new Map<symbol, Vars>()

function applyLatest(html: HTMLElement) {
  let latest: Vars | undefined
  for (const vars of instances.values()) latest = vars
  if (latest) {
    html.setAttribute(GLOBAL_STYLES_ATTRIBUTE, '')
    for (const [name, value] of Object.entries(latest)) html.style.setProperty(name, value)
    return
  }
  html.removeAttribute(GLOBAL_STYLES_ATTRIBUTE)
  for (const name of VAR_NAMES) html.style.removeProperty(name)
}

function mountInstance(html: HTMLElement, id: symbol): () => void {
  instances.set(id, {})
  return () => {
    instances.delete(id)
    applyLatest(html)
  }
}

function updateInstance(html: HTMLElement, id: symbol, vars: Vars) {
  if (!instances.has(id)) return
  instances.set(id, vars)
  applyLatest(html)
}

function useStudioVars(): Vars {
  const {color, font} = useThemeV2()

  return useMemo(
    () => ({
      [resizerImageVar]: buildResizeHandleDataUri(color.icon),
      [borderColorVar]: color.border,
      [mutedFgColorVar]: color.muted.fg,
      [selectionColorVar]: rgba(color.focusRing, 0.3),
      [bgColorVar]: color.bg,
      [textFontFamilyVar]: font.text.family,
      [textMediumWeightVar]: String(font.text.weights.medium),
    }),
    [color, font],
  )
}

/**
 * Applies the studio's document-level styles (`globalStyles.ts`) by marking `<html>` and feeding
 * it the theme values those rules read through CSS variables.
 */
export function GlobalStyle(): null {
  const [id] = useState(() => Symbol('GlobalStyle'))
  const vars = useStudioVars()

  useInsertionEffect(() => mountInstance(document.documentElement, id), [id])

  useInsertionEffect(() => updateInstance(document.documentElement, id, vars), [id, vars])

  return null
}

/**
 * Applies the studio's base styles inside the host's `#sanity` or `data-sanity-studio` element, and
 * portals overlays into an element inside the studio.
 * @internal
 */
export function StudioStyleScope({children}: {children: ReactNode}): React.JSX.Element {
  const [portalElement, setPortalElement] = useState<HTMLDivElement | null>(null)
  const vars = useStudioVars()

  return (
    <div
      {...scopeAttributes}
      style={{...vars, display: 'contents', fontFamily: `var(${textFontFamilyVar})`}}
    >
      <PortalProvider
        element={portalElement}
        __unstable_elements={{[STUDIO_ROOT_PORTAL_ELEMENT]: portalElement}}
      >
        {children}
      </PortalProvider>
      <div data-portal="" ref={setPortalElement} />
    </div>
  )
}

/**
 * Portals overlays in `children` to the studio's root portal element, outside any pane's portal.
 * Waits for that element, so an overlay open on mount is not remounted.
 * @internal
 */
export function StudioRootPortal({children}: {children: ReactNode}): React.JSX.Element | null {
  const rootPortalElement = usePortal().elements?.[STUDIO_ROOT_PORTAL_ELEMENT]

  if (rootPortalElement === undefined) {
    return <PortalProvider element={null}>{children}</PortalProvider>
  }

  if (rootPortalElement === null) {
    return null
  }

  return <PortalProvider element={rootPortalElement}>{children}</PortalProvider>
}
