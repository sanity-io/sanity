/* oxlint-disable @sanity/i18n/no-i18next-import */
import {InternationalizationProvider} from '@astryxdesign/core/i18n'
import {type PropsWithChildren, useMemo} from 'react'
import {useTranslation} from 'react-i18next'

/**
 * Astryx draws a few strings of its own (the dialog's close button, for one) and resolves them from
 * its own catalogs, not from the studio's. This hands it the studio's current locale and the studio
 * strings that stand in for the Astryx ones the studio shows, so the studio's wording (and the
 * accessible names its tests rely on) stay what they were.
 *
 * Mounted inside every i18next provider the studio has, so Astryx follows whichever locale the
 * surrounding studio screen uses.
 *
 * @internal
 */
export function AstryxLocaleBridge({children}: PropsWithChildren) {
  const {t, i18n} = useTranslation()
  const locale = i18n.language || 'en-US'
  const dialogCloseLabel = t('astryx.dialog.close-label')

  const overrides = useMemo(
    () => ({[locale]: {'@astryx.dialog.close': dialogCloseLabel}}),
    [dialogCloseLabel, locale],
  )

  return (
    <InternationalizationProvider locale={locale} overrides={overrides}>
      {children}
    </InternationalizationProvider>
  )
}
