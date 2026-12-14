/* oxlint-disable @sanity/i18n/no-i18next-import */
import {type i18n} from 'i18next'
import {type PropsWithChildren, Suspense, useCallback, useMemo, useSyncExternalStore} from 'react'
import {I18nextProvider} from 'react-i18next'
import {LocaleContext, type LocaleContextValue} from 'sanity/_singletons'

import {LoadingBlock} from '../../components/loadingBlock/LoadingBlock'
import {useActiveWorkspace} from '../../studio/activeWorkspaceMatcher/useActiveWorkspace'
import {useWorkspace} from '../../studio/workspace'
import {getFallbackI18nInstance} from '../fallback'
import {defaultLocale} from '../locales'
import {storePreferredLocale} from '../localeStore'
import {type Locale} from '../types'
import {AstryxLocaleBridge} from './AstryxLocaleBridge'

const fallbackI18n = getFallbackI18nInstance()

/**
 * Provides the core translations needed before a workspace is available.
 *
 * The studio's own strings load on demand, so a `useTranslation` above
 * `ActiveWorkspaceLocaleProvider` (the workspace loading, not found and config error screens)
 * suspends until they have arrived. The loading block without text needs no translation.
 *
 * @internal
 */
export function FallbackLocaleProvider({children}: PropsWithChildren) {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <I18nextProvider i18n={fallbackI18n}>
        <AstryxLocaleBridge>{children}</AstryxLocaleBridge>
      </I18nextProvider>
    </Suspense>
  )
}

/**
 * Provides the active workspace's translations, so screens rendered before the workspace
 * resolves (login, access requests) use the workspace's configured and preferred locale.
 *
 * @internal
 */
export function ActiveWorkspaceLocaleProvider({children}: PropsWithChildren) {
  const {activeWorkspace} = useActiveWorkspace()
  const {i18next} = activeWorkspace

  return (
    <Suspense fallback={<LoadingBlock />}>
      <I18nextProvider i18n={i18next}>
        <AstryxLocaleBridge>{children}</AstryxLocaleBridge>
      </I18nextProvider>
    </Suspense>
  )
}

/**
 * @internal
 * @hidden
 */
export function LocaleProvider(props: PropsWithChildren) {
  const {
    projectId,
    name: workspaceName,

    i18n: {locales},
    __internal: {i18next},
  } = useWorkspace()

  return (
    <LocaleProviderBase
      {...props}
      projectId={projectId}
      workspaceName={workspaceName}
      locales={locales}
      i18next={i18next}
    />
  )
}

/**
 * @internal
 * @hidden
 */
export function LocaleProviderBase({
  projectId,
  workspaceName,
  locales,
  i18next,
  children,
}: PropsWithChildren<{
  projectId: string
  workspaceName: string
  locales: Locale[]
  i18next: i18n
}>) {
  const subscribe = useCallback(
    (callback: () => void) => {
      i18next.on('languageChanged', callback)
      return () => i18next.off('languageChanged', callback)
    },
    [i18next],
  )
  const currentLocale = useSyncExternalStore(
    subscribe,
    () => locales.find((candidate) => i18next.language === candidate.id) || defaultLocale,
  )

  const context = useMemo<LocaleContextValue>(
    () => ({
      locales,
      currentLocale,
      __internal: {i18next},
      changeLocale: async (newLocale: string) => {
        storePreferredLocale(projectId, workspaceName, newLocale)
        await i18next.changeLanguage(newLocale)
      },
    }),
    [currentLocale, i18next, locales, projectId, workspaceName],
  )

  return (
    <Suspense fallback={<LoadingBlock />}>
      <I18nextProvider i18n={i18next}>
        {/* Use locale as key to force re-render, updating non-reactive parts */}
        <LocaleContext.Provider key={currentLocale.id} value={context}>
          <AstryxLocaleBridge>{children}</AstryxLocaleBridge>
        </LocaleContext.Provider>
      </I18nextProvider>
    </Suspense>
  )
}
