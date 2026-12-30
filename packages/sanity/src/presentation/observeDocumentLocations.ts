import {type StackablePerspective} from '@sanity/client'
import {type ObjectSchemaType} from '@sanity/types'
import {isObservable, map, type Observable, of} from 'rxjs'

import {type DocumentPreviewStore} from '../core/preview/documentPreviewStore'
import {type PreviewableType} from '../core/preview/types'
import {type DocumentStore} from '../core/store/document/document-store'
import {
  type DocumentLocationResolver,
  type DocumentLocationResolvers,
  type DocumentLocationsState,
} from './types'

interface ObserveDocumentLocationsOptions {
  id: string
  type: ObjectSchemaType
  version: string | undefined
  resolvers: DocumentLocationResolver | DocumentLocationResolvers | undefined
  perspectiveStack: StackablePerspective[]
  variant: string | undefined
  documentStore: DocumentStore
  documentPreviewStore: DocumentPreviewStore
}

/**
 * Where a document is shown, according to `resolve.locations`. Returns `undefined` when nothing
 * resolves the locations of its type.
 *
 * @internal
 */
export function observeDocumentLocations({
  id,
  type,
  version,
  resolvers,
  perspectiveStack,
  variant,
  documentStore,
  documentPreviewStore,
}: ObserveDocumentLocationsOptions):
  | Observable<DocumentLocationsState | null | undefined | void>
  | undefined {
  const resolver = typeof resolvers === 'function' ? resolvers : resolvers?.[type.name]
  if (!resolver) return undefined

  // Original/advanced resolver which requires explicit use of Observables
  if (typeof resolver === 'function') {
    const params = {id, type: type.name, version, perspectiveStack, variant}
    const result = resolver(params, {documentStore})
    return isObservable(result) ? result : of(result)
  }

  // Simplified resolver pattern which abstracts away Observable logic
  if ('select' in resolver && 'resolve' in resolver) {
    const doc = {_type: 'reference', _ref: id}
    // Override the preview selection in the schema type to use the user
    // defined selection defined by the resolver
    const previewType = {...type, preview: {select: resolver.select}} satisfies PreviewableType
    return documentPreviewStore
      .observeForPreview(doc, previewType, {perspective: perspectiveStack, variant})
      .pipe(map((preview) => resolver.resolve(preview.snapshot || null)))
  }

  // Resolver is explicitly provided state
  return of(resolver)
}
