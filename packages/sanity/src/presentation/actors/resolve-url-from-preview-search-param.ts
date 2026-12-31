import {fromPromise} from 'xstate'

import {resolveAllowedPreviewUrl} from '../util/resolveAllowedPreviewUrl'

/** @internal */
export const resolveUrlFromPreviewSearchParamActor = fromPromise<
  URL,
  {initialUrl: URL; previewSearchParam: string | null | undefined; allowOrigins: URLPattern[]}
>(async ({input}) => {
  const {previewSearchParam, initialUrl, allowOrigins} = input

  /**
   * If the preview search param is falsy we can skip
   */
  if (!previewSearchParam) {
    return initialUrl
  }

  /**
   * Validate the previewSearchParam
   */
  return resolveAllowedPreviewUrl(previewSearchParam, initialUrl.origin, allowOrigins) ?? initialUrl
})
