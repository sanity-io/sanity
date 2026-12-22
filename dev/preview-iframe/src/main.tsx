import 'ui5/styles.css'
import './preview.css'

import {type ClientPerspective} from '@sanity/client'
import {Card, studioTheme, Tab, TabList, TabPanel, ThemeProvider} from '@sanity/ui'
import {enableVisualEditing} from '@sanity/visual-editing'
import {Suspense, useEffect, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Text, Flex, Box, VStack} from 'ui5'
import {scopeProps} from 'ui5/scope'

import {FieldGroups} from './FieldGroups'
import {InitialValues} from './InitialValues'
import {InternationalizedArrayTest} from './InternationalizedArrayTest'
import {useLiveMode} from './loader'
import {LongList} from './LongList'
import {Markdown} from './Markdown'
import {SimpleBlockPortableText} from './SimpleBlockPortableText'

function Main() {
  const [id, setId] = useState<
    'simple' | 'nested' | 'markdown' | 'longlist' | 'initialvalues' | 'intl-array'
  >('simple')
  return (
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    <ThemeProvider theme={studioTheme}>
      <Flex flexDirection={'column'}>
        <Box padding={4}>
          <TabList gap={2}>
            <Tab
              aria-controls="simple-panel"
              id="simple-tab"
              label="SimpleBlockPortableText"
              onClick={() => setId('simple')}
              selected={id === 'simple'}
            />
            <Tab
              aria-controls="nested-panel"
              id="nested-tab"
              label="FieldGroups"
              onClick={() => setId('nested')}
              selected={id === 'nested'}
            />
            <Tab
              aria-controls="markdown-panel"
              id="markdown-tab"
              label="Markdown"
              onClick={() => setId('markdown')}
              selected={id === 'markdown'}
            />
            <Tab
              aria-controls="longlist-panel"
              id="longlist-tab"
              label="Long List"
              onClick={() => setId('longlist')}
              selected={id === 'longlist'}
            />
            <Tab
              aria-controls="initialvalues-panel"
              id="initialvalues-tab"
              label="Initial Values"
              onClick={() => setId('initialvalues')}
              selected={id === 'initialvalues'}
            />
            <Tab
              aria-controls="intl-array-panel"
              id="intl-array-tab"
              label="InternationalizedArrayTest"
              onClick={() => setId('intl-array')}
              selected={id === 'intl-array'}
            />
          </TabList>
        </Box>

        {id === 'simple' && (
          <TabPanel aria-labelledby="simple-tab" id="simple-panel">
            <SimpleBlockPortableText />
          </TabPanel>
        )}

        {id === 'nested' && (
          <TabPanel aria-labelledby="nested-tab" id="nested-panel">
            <FieldGroups />
          </TabPanel>
        )}

        {id === 'markdown' && (
          <TabPanel aria-labelledby="markdown-tab" id="markdown-panel">
            <Markdown />
          </TabPanel>
        )}
        {id === 'longlist' && (
          <TabPanel aria-labelledby="longlist-tab" id="longlist-panel">
            <LongList />
          </TabPanel>
        )}
        {id === 'initialvalues' && (
          <TabPanel aria-labelledby="initialvalues-tab" id="initialvalues-panel">
            <InitialValues />
          </TabPanel>
        )}
        {id === 'intl-array' && (
          <TabPanel aria-labelledby="intl-array-tab" id="intl-array-panel">
            <InternationalizedArrayTest />
          </TabPanel>
        )}
      </Flex>
      <Suspense fallback={null}>
        <VisualEditing />
      </Suspense>
    </ThemeProvider>
  )
}

function VisualEditing() {
  const [perspective, setPerspective] = useState<ClientPerspective>('published')
  const [variant, setVariant] = useState<string | undefined>(undefined)

  useEffect(
    () =>
      enableVisualEditing({
        onPerspectiveChange: setPerspective,
        onVariantChange: setVariant,
      }),
    [],
  )
  useLiveMode({})

  return (
    <Card
      padding={3}
      radius={2}
      shadow={2}
      style={{bottom: 16, maxWidth: 420, position: 'fixed', right: 16, zIndex: 1000}}
      tone="transparent"
    >
      <VStack gap={2}>
        <Text muted size={1} as="div" trim={true}>
          perspective: {JSON.stringify(perspective)}
        </Text>
        <Text muted size={1} data-testid="preview-variant" as="div" trim={true}>
          variant: {variant ? JSON.stringify(variant) : 'none'}
        </Text>
      </VStack>
    </Card>
  )
}

const rootEl = document.getElementById('root')
if (!rootEl) {
  throw new Error('Root element not found')
}

// The `ui5` stylesheet only applies inside its scope
for (const [name, value] of Object.entries(scopeProps)) {
  document.documentElement.setAttribute(name, value)
}

const root = createRoot(rootEl)
root.render(<Main />)
