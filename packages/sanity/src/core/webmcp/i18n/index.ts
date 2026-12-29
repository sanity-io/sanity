import {type LocaleResourceBundle} from '../../i18n/types'

/**
 * The locale namespace for WebMCP.
 *
 * @internal
 */
// oxlint-disable-next-line prefer-as-const
export const webmcpLocaleNamespace: 'webmcp' = 'webmcp'

/**
 * The default locale resource for WebMCP, which is US English.
 *
 * @internal
 */
export const webmcpUsEnglishLocaleBundle: LocaleResourceBundle = {
  locale: 'en-US',
  namespace: webmcpLocaleNamespace,
  resources: () => import('./resources'),
}

/**
 * The locale resource keys for WebMCP.
 *
 * @alpha
 * @hidden
 */
export type {WebmcpLocaleResourceKeys} from './resources'
