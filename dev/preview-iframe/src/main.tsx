import '@repo/stylex/layers.css'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import '@repo/eval-sanity-theme/css/fonts.css'
import './preview.css'

import {Tab, TabList} from '@astryxdesign/core/TabList'
import {Theme} from '@astryxdesign/core/theme'
import {VStack} from '@astryxdesign/core/VStack'
import {sanityTheme} from '@repo/eval-sanity-theme/astryx/sanity.theme.ts'
import {Suspense, useState} from 'react'
import {createRoot} from 'react-dom/client'

import {FieldGroups} from './FieldGroups'
import {InitialValues} from './InitialValues'
import {useLiveMode} from './loader'
import {LongList} from './LongList'
import {Markdown} from './Markdown'
import {SimpleBlockPortableText} from './SimpleBlockPortableText'

type TabId = 'simple' | 'nested' | 'markdown' | 'longlist' | 'initialvalues'

const TABS: {id: TabId; label: string}[] = [
  {id: 'simple', label: 'SimpleBlockPortableText'},
  {id: 'nested', label: 'FieldGroups'},
  {id: 'markdown', label: 'Markdown'},
  {id: 'longlist', label: 'Long List'},
  {id: 'initialvalues', label: 'Initial Values'},
]

function TabContent({id}: {id: TabId}) {
  switch (id) {
    case 'simple':
      return <SimpleBlockPortableText />
    case 'nested':
      return <FieldGroups />
    case 'markdown':
      return <Markdown />
    case 'longlist':
      return <LongList />
    case 'initialvalues':
      return <InitialValues />
    default:
      return null
  }
}

function Main() {
  const [id, setId] = useState<TabId>('simple')
  return (
    <Theme theme={sanityTheme}>
      <VStack>
        <VStack padding={5}>
          <TabList role="tablist" value={id} onChange={(value) => setId(value as TabId)}>
            {TABS.map((tab) => (
              <Tab key={tab.id} value={tab.id} label={tab.label} panelId={`${tab.id}-panel`} />
            ))}
          </TabList>
        </VStack>

        {TABS.map((tab) =>
          tab.id === id ? (
            <div key={tab.id} role="tabpanel" id={`${tab.id}-panel`} aria-label={tab.label}>
              <TabContent id={tab.id} />
            </div>
          ) : null,
        )}
      </VStack>
      <Suspense fallback={null}>
        <LiveMode />
      </Suspense>
    </Theme>
  )
}

function LiveMode() {
  useLiveMode({})
  return null
}

const rootEl = document.getElementById('root')
if (!rootEl) {
  throw new Error('Root element not found')
}

const root = createRoot(rootEl)
root.render(<Main />)
