import {type StackablePerspective} from '@sanity/client'
import {type SchemaType} from '@sanity/types'
import {map} from 'rxjs/operators'

import {INVALID_PREVIEW_FALLBACK} from '../../preview/constants'
import {type Previewable} from '../../preview/types'
import {type WebMcpStudioState} from '../types'
import {getPreviewStore} from './getPreviewStore'
import {readFirst} from './readFirst'
import {clipText} from './resultBudget'

const TIMEOUT_MS = 5000
const MAX_TEXT_LENGTH = 100

/** @internal */
export interface PreviewText {
  title: string | null
  subtitle?: string
  /** Not an error of the call: the document itself was read. */
  previewError?: {code: 'PREVIEW_FAILED'; message: string}
}

const toText = (value: unknown): string | undefined => {
  if (typeof value === 'number') return String(value)
  return typeof value === 'string' && value !== '' ? clipText(value, MAX_TEXT_LENGTH) : undefined
}

/** A field the user has just cleared would otherwise be looked up in the dataset. */
const withSelectedFields = (value: Previewable, type: SchemaType): Previewable => {
  const paths = Object.values(type.preview?.select ?? {})
  const fields = paths.map((path) => [path.split('.')[0], undefined] as const)
  return {...Object.fromEntries(fields), ...value}
}

interface ReadPreviewOptions {
  type: SchemaType
  perspective: StackablePerspective[]
  variant: string | undefined
  signal: AbortSignal
  /** `value` is the whole document, not only its id. */
  isComplete?: boolean
}

/**
 * The title and subtitle the type's `preview` gives a document in the Studio's lists, as text.
 *
 * @internal
 */
export const readPreview = async (
  state: Pick<WebMcpStudioState, 'previewStore'>,
  value: Previewable,
  {type, perspective, variant, signal, isComplete = false}: ReadPreviewOptions,
): Promise<PreviewText> => {
  const source = isComplete ? withSelectedFields(value, type) : value
  const snapshot = await readFirst(
    getPreviewStore(state)
      .observeForPreview(source, type, {perspective, variant})
      .pipe(map((preview) => preview.snapshot)),
    {signal, timeoutMs: TIMEOUT_MS, fallback: undefined},
  )

  if (snapshot === INVALID_PREVIEW_FALLBACK) {
    return {
      title: null,
      previewError: {
        code: 'PREVIEW_FAILED',
        message: `The preview.prepare of type "${type.name}" failed`,
      },
    }
  }
  return {title: toText(snapshot?.title) ?? null, subtitle: toText(snapshot?.subtitle)}
}
