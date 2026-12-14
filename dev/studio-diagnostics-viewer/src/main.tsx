import '@sanity/ui/styles.css'
import './styles.css'

import {createRoot} from 'react-dom/client'

import {App} from './App'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element not found')

createRoot(rootElement).render(<App />)
