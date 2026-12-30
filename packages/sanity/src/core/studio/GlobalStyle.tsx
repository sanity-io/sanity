import {PortalProvider, usePortal} from '@sanity/ui'
import {getTheme_v2, rgba} from '@sanity/ui/theme'
import {type ComponentType, type ReactNode, useLayoutEffect, useState} from 'react'
import {createGlobalStyle, css} from 'styled-components'
import {scopeProps} from 'ui5/scope'

import {STUDIO_ROOT_PORTAL_ELEMENT} from './constants'
import {useWorkspace} from './workspace'

const SCROLLBAR_SIZE = 12 // px
const SCROLLBAR_BORDER_SIZE = 4 // px

// Construct a resize handle icon as a data URI, to be displayed in browsers that support the `::-webkit-resizer` selector.
function buildResizeHandleDataUri(hexColor: string) {
  const encodedStrokeColor = encodeURIComponent(hexColor)
  const encodedSvg = `%3Csvg width='9' height='9' viewBox='0 0 9 9' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 8L8 1' stroke='${encodedStrokeColor}' stroke-linecap='round'/%3E%3Cpath d='M5 8L8 5' stroke='${encodedStrokeColor}' stroke-linecap='round'/%3E%3C/svg%3E%0A`
  return `url("data:image/svg+xml,${encodedSvg}")`
}

export const GlobalStyle: ComponentType = () => {
  const {
    advancedVersionControl: {enabled: advancedVersionControlEnabled},
  } = useWorkspace()

  // `ui5` is vendored with its page-level rules, the body background among them, moved onto its
  // scope roots, so the page the studio owns is one as well
  useLayoutEffect(() => {
    const {body} = document
    const previous = Object.keys(scopeProps).map((name) => [name, body.getAttribute(name)] as const)
    for (const [name, value] of Object.entries(scopeProps)) body.setAttribute(name, value)
    return () => {
      for (const [name, value] of previous) {
        if (value === null) body.removeAttribute(name)
        else body.setAttribute(name, value)
      }
    }
  }, [])

  return <GlobalStyleSheet $documentEditorGutterEnabled={advancedVersionControlEnabled} />
}

interface Props {
  $documentEditorGutterEnabled: boolean
}

const baseRules = css`
  *::-webkit-resizer {
    background-image: ${({theme}) => buildResizeHandleDataUri(getTheme_v2(theme).color.icon)};
    background-repeat: no-repeat;
    background-position: bottom right;
  }

  *::-webkit-scrollbar {
    width: ${SCROLLBAR_SIZE}px;
    height: ${SCROLLBAR_SIZE}px;
  }

  *::-webkit-scrollbar-corner {
    background-color: transparent;
  }

  *::-webkit-scrollbar-thumb {
    background-clip: content-box;
    background-color: var(--card-border-color, ${({theme}) => getTheme_v2(theme).color.border});
    border: ${SCROLLBAR_BORDER_SIZE}px solid transparent;
  }

  *::-webkit-scrollbar-thumb:hover {
    background-color: var(--card-muted-fg-color, ${({theme}) => getTheme_v2(theme).color.muted.fg});
  }

  *::-webkit-scrollbar-track {
    background: transparent;
  }

  *::selection {
    background-color: ${({theme}) => rgba(getTheme_v2(theme).color.focusRing, 0.3)};
  }

  b,
  strong {
    font-weight: ${({theme}) => getTheme_v2(theme).font.text.weights.medium};
  }
`

// Also covers what portals outside the studio's root, such as plugin portals on `document.body`.
const GlobalStyleSheet = createGlobalStyle<Props>(({theme, $documentEditorGutterEnabled}) => {
  const {color, font} = getTheme_v2(theme)

  return css`
    ${baseRules}

    html {
      background-color: ${color.bg};
    }

    body {
      scrollbar-gutter: stable;
    }

    #sanity {
      font-family: ${font.text.family};
    }
  `
})

// `:where()` keeps each rule as specific as it is unscoped, so editor and plugin rules still win.
const StudioStyleSheet = createGlobalStyle(({theme}) => {
  const {font} = getTheme_v2(theme)

  return css`
    #sanity,
    [data-sanity-studio] {
      font-family: ${font.text.family};
    }

    :where(#sanity, [data-sanity-studio]) {
      ${baseRules}
    }
  `
})

/**
 * Applies the studio's base styles inside the host's `#sanity` or `data-sanity-studio` element, and
 * portals overlays into an element inside the studio.
 * @internal
 */
export function StudioStyleScope({children}: {children: ReactNode}): React.JSX.Element {
  const [portalElement, setPortalElement] = useState<HTMLDivElement | null>(null)

  return (
    <>
      <StudioStyleSheet />
      <PortalProvider
        element={portalElement}
        __unstable_elements={{[STUDIO_ROOT_PORTAL_ELEMENT]: portalElement}}
      >
        {children}
      </PortalProvider>
      <div data-portal="" ref={setPortalElement} />
    </>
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
