import {PortalProvider} from '@sanity/ui'
import {getTheme_v2, rgba} from '@sanity/ui/theme'
import {type ComponentType, type ReactNode, useState, useSyncExternalStore} from 'react'
import {createPortal} from 'react-dom'
import {createGlobalStyle, css, styled} from 'styled-components'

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

const GlobalStyleSheet = createGlobalStyle<Props>(({theme, $documentEditorGutterEnabled}) => {
  const {color} = getTheme_v2(theme)

  return css`
    html {
      background-color: ${color.bg};
    }

    body {
      scrollbar-gutter: stable;
    }
  `
})

// `:where()` keeps each rule as specific as it is unscoped, so editor and plugin rules still win.
const Scope = styled.div(({theme}) => {
  const {color, font} = getTheme_v2(theme)

  return css`
    display: contents;
    font-family: ${font.text.family};

    :where(&) *::-webkit-resizer {
      background-image: ${buildResizeHandleDataUri(color.icon)};
      background-repeat: no-repeat;
      background-position: bottom right;
    }

    :where(&) *::-webkit-scrollbar {
      width: ${SCROLLBAR_SIZE}px;
      height: ${SCROLLBAR_SIZE}px;
    }

    :where(&) *::-webkit-scrollbar-corner {
      background-color: transparent;
    }

    :where(&) *::-webkit-scrollbar-thumb {
      background-clip: content-box;
      background-color: var(--card-border-color, ${color.border});
      border: ${SCROLLBAR_BORDER_SIZE}px solid transparent;
    }

    :where(&) *::-webkit-scrollbar-thumb:hover {
      background-color: var(--card-muted-fg-color, ${color.muted.fg});
    }

    :where(&) *::-webkit-scrollbar-track {
      background: transparent;
    }

    :where(&) *::selection {
      background-color: ${rgba(color.focusRing, 0.3)};
    }

    :where(&) b,
    :where(&) strong {
      font-weight: ${font.text.weights.medium};
    }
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
