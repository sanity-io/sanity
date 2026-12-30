import 'ui5/styles.css'
import '@sanity/ui/styles.css'
import './styles.css'

import {ThemeProvider} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {createRoot} from 'react-dom/client'
import {scopeProps} from 'ui5/scope'

import {App} from './App'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element not found')

// The `ui5` stylesheet only applies inside its scope
for (const [name, value] of Object.entries(scopeProps)) {
  document.documentElement.setAttribute(name, value)
}

createRoot(rootElement).render(
  <ThemeProvider scheme="dark" theme={buildTheme()}>
    <App />
  </ThemeProvider>,
)
