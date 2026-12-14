import '@sanity/ui/styles.css'
import './preview.css'

import {Suspense, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Box, Flex, Tabs} from '@sanity/ui'

import {FieldGroups} from './FieldGroups'
import {InitialValues} from './InitialValues'
import {useLiveMode} from './loader'
import {LongList} from './LongList'
import {Markdown} from './Markdown'
import {SimpleBlockPortableText} from './SimpleBlockPortableText'

const TABS = [
  {id: 'simple', label: 'SimpleBlockPortableText'},
  {id: 'nested', label: 'FieldGroups'},
  {id: 'markdown', label: 'Markdown'},
  {id: 'longlist', label: 'Long List'},
  {id: 'initialvalues', label: 'Initial Values'},
] as const

type TabId = (typeof TABS)[number]['id']

function isTabId(value: string): value is TabId {
  return TABS.some((tab) => tab.id === value)
}

function Main() {
  const [id, setId] = useState<TabId>('simple')
  return (
    <>
      <Flex flexDirection={'column'}>
        <Tabs
          value={id}
          onValueChange={(next) => {
            if (isTabId(next)) setId(next)
          }}
        >
          <Box padding={4}>
            <Tabs.List aria-label="Preview examples">
              {TABS.map((tab) => (
                <Tabs.Tab key={tab.id} value={tab.id} label={tab.label} />
              ))}
            </Tabs.List>
          </Box>

          <Tabs.Panel value={id}>
            {id === 'simple' && <SimpleBlockPortableText />}
            {id === 'nested' && <FieldGroups />}
            {id === 'markdown' && <Markdown />}
            {id === 'longlist' && <LongList />}
            {id === 'initialvalues' && <InitialValues />}
          </Tabs.Panel>
        </Tabs>
      </Flex>
      <Suspense fallback={null}>
        <LiveMode />
      </Suspense>
    </>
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
