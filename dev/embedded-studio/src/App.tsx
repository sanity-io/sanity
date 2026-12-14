import {HStack} from '@astryxdesign/core/HStack'
import {Theme} from '@astryxdesign/core/theme'
import {ToggleButton} from '@astryxdesign/core/ToggleButton'
import {VStack} from '@astryxdesign/core/VStack'
import {sanityTheme} from '@repo/eval-sanity-theme/astryx/sanity.theme.ts'
import {useCallback, useMemo, useState, useSyncExternalStore} from 'react'
import {type StudioThemeColorSchemeKey, StudioLayout, Studio, StudioProvider} from 'sanity'

import config from '../sanity.config'

const PREFERS_DARK = '(prefers-color-scheme: dark)'

function subscribePrefersDark(onChange: () => void) {
  const query = window.matchMedia(PREFERS_DARK)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function getPrefersDark() {
  return window.matchMedia(PREFERS_DARK).matches
}

export function App() {
  const prefersDark = useSyncExternalStore(subscribePrefersDark, getPrefersDark)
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
    <Theme theme={sanityTheme} mode={_scheme}>
      <VStack height="100%" style={{overflow: 'hidden'}}>
        <HStack gap={1} padding={2}>
          <ToggleButton
            label="StudioLayout"
            size="sm"
            isPressed={variant === 'layout'}
            onPressedChange={handleSetLayoutVariant}
          />
          <ToggleButton
            label="Studio"
            size="sm"
            isPressed={variant === 'studio'}
            onPressedChange={handleSetStudioVariant}
          />
        </HStack>

        <div style={{display: 'flex', flex: '1 1 0%', flexDirection: 'column'}}>
          {variant === 'layout' && (
            <StudioProvider config={config} onSchemeChange={handleSchemeChange}>
              <StudioLayout />
            </StudioProvider>
          )}

          {variant === 'studio' && <Studio config={config} onSchemeChange={handleSchemeChange} />}
        </div>
      </VStack>
    </Theme>
  )
}
