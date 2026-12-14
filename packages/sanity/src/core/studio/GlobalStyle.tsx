import {type ComponentType, useLayoutEffect} from 'react'

import {useColorSchemeValue} from './colorScheme'
import {globalStyle} from './GlobalStyle.css'

// The icon colour of the default surface (`surface.default.icon` in the shared theme) in each
// scheme. A custom property cannot colour an image, so the resize handle is drawn in the colour
// of the scheme in use.
const RESIZE_HANDLE_COLORS = {light: '#515870', dark: '#979cb0'} as const

// Construct a resize handle icon as a data URI, to be displayed in browsers that support the `::-webkit-resizer` selector.
function buildResizeHandleDataUri(hexColor: string) {
  const encodedStrokeColor = encodeURIComponent(hexColor)
  const encodedSvg = `%3Csvg width='9' height='9' viewBox='0 0 9 9' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 8L8 1' stroke='${encodedStrokeColor}' stroke-linecap='round'/%3E%3Cpath d='M5 8L8 5' stroke='${encodedStrokeColor}' stroke-linecap='round'/%3E%3C/svg%3E%0A`
  return `url("data:image/svg+xml,${encodedSvg}")`
}

const globalClassNames = globalStyle.split(' ')

export const GlobalStyle: ComponentType = () => {
  const scheme = useColorSchemeValue()

  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.add(...globalClassNames)
    root.style.setProperty(
      '--sanity-resizer-image',
      buildResizeHandleDataUri(RESIZE_HANDLE_COLORS[scheme]),
    )
    return () => {
      root.classList.remove(...globalClassNames)
      root.style.removeProperty('--sanity-resizer-image')
    }
  }, [scheme])

  return null
}
