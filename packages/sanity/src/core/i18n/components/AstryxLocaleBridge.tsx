/* oxlint-disable @sanity/i18n/no-i18next-import */
import {InternationalizationProvider} from '@astryxdesign/core/i18n'
import {type PropsWithChildren, useMemo} from 'react'
import {useTranslation} from 'react-i18next'

import {studioLocaleNamespace} from '../localeNamespaces'

/**
 * Astryx draws a few strings of its own (the dialog's close button, for one) and resolves them from
 * its own catalogs, not from the studio's. This hands it the studio's current locale and the studio
 * strings that stand in for the Astryx ones the studio shows, so the studio's wording (and the
 * accessible names its tests rely on) stay what they were.
 *
 * Mounted inside every i18next provider the studio has, so Astryx follows whichever locale the
 * surrounding studio screen uses. It must never suspend: it wraps whole studio trees, and the
 * overrides only apply once the studio namespace has loaded.
 *
 * @internal
 */
export function AstryxLocaleBridge({children}: PropsWithChildren) {
  const {t, i18n, ready} = useTranslation(studioLocaleNamespace, {useSuspense: false})
  const locale = i18n?.language || 'en-US'
  const dialogCloseLabel = ready ? t('astryx.dialog.close-label') : undefined

  const overrides = useMemo(
    () => (dialogCloseLabel ? {[locale]: {'@astryx.dialog.close': dialogCloseLabel}} : undefined),
    [dialogCloseLabel, locale],
  )

  return (
    <InternationalizationProvider locale={locale} overrides={overrides}>
      {children}
    </InternationalizationProvider>
  )
}
