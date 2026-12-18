import {PortalProvider} from '@sanity/ui'
import {getTheme_v2, rgba} from '@sanity/ui/theme'
import {type ComponentType, type ReactNode, useState, useSyncExternalStore} from 'react'
import {createPortal} from 'react-dom'
import {createGlobalStyle, css, type DefaultTheme, styled} from 'styled-components'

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

  return <GlobalStyleSheet $documentEditorGutterEnabled={advancedVersionControlEnabled} />
}

interface Props {
  $documentEditorGutterEnabled: boolean
}

function baseRules(theme: DefaultTheme, scope: string) {
  const {color, font} = getTheme_v2(theme)

  return css`
    ${scope}*::-webkit-resizer {
      background-image: ${buildResizeHandleDataUri(color.icon)};
      background-repeat: no-repeat;
      background-position: bottom right;
    }

    ${scope}*::-webkit-scrollbar {
      width: ${SCROLLBAR_SIZE}px;
      height: ${SCROLLBAR_SIZE}px;
    }

    ${scope}*::-webkit-scrollbar-corner {
      background-color: transparent;
    }

    ${scope}*::-webkit-scrollbar-thumb {
      background-clip: content-box;
      background-color: var(--card-border-color, ${color.border});
      border: ${SCROLLBAR_BORDER_SIZE}px solid transparent;
    }

    ${scope}*::-webkit-scrollbar-thumb:hover {
      background-color: var(--card-muted-fg-color, ${color.muted.fg});
    }

    ${scope}*::-webkit-scrollbar-track {
      background: transparent;
    }

    ${scope}*::selection {
      background-color: ${rgba(color.focusRing, 0.3)};
    }

    ${scope}b,
    ${scope}strong {
      font-weight: ${font.text.weights.medium};
    }
  `
}

// Also covers what portals outside the studio scope, such as toasts and plugin portals.
const GlobalStyleSheet = createGlobalStyle<Props>(({theme, $documentEditorGutterEnabled}) => {
  const {color, font} = getTheme_v2(theme)

  return css`
    ${baseRules(theme, '')}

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
const Scope = styled.div(({theme}) => {
  const {font} = getTheme_v2(theme)

  return css`
    display: contents;
    font-family: ${font.text.family};

    ${baseRules(theme, ':where(&) ')}
  `
})

const emptySubscribe = () => () => {}

/**
 * Applies the studio's base styles to its own tree, and to what it portals into `document.body`.
 * @internal
 */
export function StudioStyleScope({children}: {children: ReactNode}): React.JSX.Element {
  const body = useSyncExternalStore(
    emptySubscribe,
    () => document.body,
    () => null,
  )
  const [portalElement, setPortalElement] = useState<HTMLDivElement | null>(null)

  return (
    <Scope>
      {body && createPortal(<Scope ref={setPortalElement} />, body)}
      <PortalProvider element={portalElement}>{children}</PortalProvider>
    </Scope>
  )
}
