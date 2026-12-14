import {useCallback, useMemo, useState, useSyncExternalStore} from 'react'
import {type StudioThemeColorSchemeKey, StudioLayout, Studio, StudioProvider} from 'sanity'
import {Box, Button, Flex} from '@sanity/ui'

import config from '../sanity.config'

const DARK_QUERY = '(prefers-color-scheme: dark)'

function subscribeToPrefersDark(onChange: () => void) {
  const query = window.matchMedia(DARK_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function usePrefersDark(): boolean {
  return useSyncExternalStore(
    subscribeToPrefersDark,
    () => window.matchMedia(DARK_QUERY).matches,
    () => false,
  )
}

export function App() {
  const prefersDark = usePrefersDark()
  const [variant, setVariant] = useState<'layout' | 'studio'>('layout')

  const initialScheme = prefersDark ? 'dark' : 'light'
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const [scheme, setScheme] = useState<StudioThemeColorSchemeKey>(initialScheme)

  const _scheme = useMemo(
    () => (scheme === 'system' ? initialScheme : scheme),
    [initialScheme, scheme],
  )

  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const handleSchemeChange = useCallback((nextScheme: StudioThemeColorSchemeKey) => {
    setScheme(nextScheme)
  }, [])

  const handleSetLayoutVariant = useCallback(() => {
    setVariant('layout')
  }, [])

  const handleSetStudioVariant = useCallback(() => {
    setVariant('studio')
  }, [])

  return (
    <Flex flexDirection="column" height="100%" overflow="hidden" style={{colorScheme: _scheme}}>
      <Box tone="default">
        <Flex gap={1} padding={2}>
          <Button
            level="secondary"
            onClick={handleSetLayoutVariant}
            pressed={variant === 'layout'}
            text="StudioLayout"
          />
          <Button
            level="secondary"
            onClick={handleSetStudioVariant}
            pressed={variant === 'studio'}
            text="Studio"
          />
        </Flex>
      </Box>

      <Flex flexDirection="column" flexBasis="0%" flexGrow={1}>
        {variant === 'layout' && (
          <StudioProvider config={config} onSchemeChange={handleSchemeChange}>
            <StudioLayout />
          </StudioProvider>
        )}

        {variant === 'studio' && <Studio config={config} onSchemeChange={handleSchemeChange} />}
      </Flex>
    </Flex>
  )
}
