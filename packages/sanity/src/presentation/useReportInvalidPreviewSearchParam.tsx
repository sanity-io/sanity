import {useToast} from '@sanity/ui/toast'
import {useSelector} from '@xstate/react'
import {useEffect} from 'react'
import {Translate, useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'

import {presentationLocaleNamespace} from './i18n'
import {type PreviewUrlRef} from './machines/preview-url'
import {resolveAllowedPreviewUrl} from './util/resolveAllowedPreviewUrl'

export function useReportInvalidPreviewSearchParam(previewUrlRef: PreviewUrlRef): void {
  const {t} = useTranslation(presentationLocaleNamespace)
  const {push: pushToast} = useToast()
  const router = useRouter()
  const routerSearchParams = new URLSearchParams(router.state._searchParams)
  const previewSearchParam = routerSearchParams.get('preview')

  const allowOrigins = useSelector(previewUrlRef, (state) => state.context.allowOrigins)
  const currentOrigin = useSelector(previewUrlRef, (state) => state.context.previewUrl?.origin)
  useEffect(() => {
    if (!Array.isArray(allowOrigins) || !previewSearchParam || !currentOrigin) return
    if (resolveAllowedPreviewUrl(previewSearchParam, currentOrigin, allowOrigins)) return

    let blockedOrigin = previewSearchParam
    try {
      blockedOrigin = new URL(previewSearchParam, currentOrigin).origin
    } catch {
      // Keep the raw search param if it cannot be parsed as a URL
    }

    pushToast({
      closable: true,
      id: `presentation-iframe-origin-mismatch-${blockedOrigin}`,
      status: 'error',
      duration: Infinity,
      title: t('preview-search-param.configuration.error.title'),
      description: (
        <Translate
          t={t}
          i18nKey="preview-search-param.configuration.error.description"
          components={{Code: 'code'}}
          values={{
            previewSearchParam,
            blockedOrigin,
          }}
        />
      ),
    })
  }, [allowOrigins, currentOrigin, previewSearchParam, pushToast, t])
}
