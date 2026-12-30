import {type DocumentPreviewStore} from '../../preview/documentPreviewStore'
import {type WebMcpStudioState} from '../types'

/** @internal */
export const getPreviewStore = ({
  previewStore,
}: Pick<WebMcpStudioState, 'previewStore'>): DocumentPreviewStore => {
  if (previewStore) return previewStore
  throw new Error('The Studio state has no preview store')
}
