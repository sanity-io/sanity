import {type LocaleResourceBundle} from '../../i18n/types'

/**
 * The locale namespace for the diff view.
 *
 * @internal
 */
// oxlint-disable-next-line prefer-as-const
export const diffViewLocaleNamespace: 'diff-view' = 'diff-view'

/**
 * The default locale resource for the diff view, which is US English.
 *
 * @internal
 */
export const diffViewUsEnglishLocaleBundle: LocaleResourceBundle = {
  locale: 'en-US',
  namespace: diffViewLocaleNamespace,
  resources: () => import('./resources'),
}
