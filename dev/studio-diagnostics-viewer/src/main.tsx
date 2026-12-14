import '@repo/stylex/layers.css'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import '@repo/eval-sanity-theme/css/fonts.css'
import './styles.css'

import {Theme} from '@astryxdesign/core/theme'
import {sanityTheme} from '@repo/eval-sanity-theme/astryx/sanity.theme.ts'
import {createRoot} from 'react-dom/client'

import {App} from './App'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element not found')

createRoot(rootElement).render(
  <Theme theme={sanityTheme} mode="dark">
    <App />
  </Theme>,
)
