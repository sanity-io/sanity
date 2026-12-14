import {type SchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'
import {useObservable} from 'react-rx'

import {Skeleton} from '../../../../../../../../kit'
import {getPreviewStateObservable} from '../../../../../../../preview/utils/getPreviewStateObservable'
import {useDocumentPreviewStore} from '../../../../../../../store/datastores'

const styles = stylex.create({
  skeleton: {height: '1em', width: '10ch'},
})

const INITIAL_PREVIEW_STATE = {
  isLoading: true,
  snapshot: null,
  original: null,
}

export function ReferencePreviewTitle({
  documentId,
  schemaType,
}: {
  documentId: string
  schemaType: SchemaType
}) {
  const documentPreviewStore = useDocumentPreviewStore()

  const observable = useMemo(
    () => getPreviewStateObservable(documentPreviewStore, schemaType, documentId),
    [documentId, documentPreviewStore, schemaType],
  )
  const {snapshot, original, isLoading} = useObservable(observable, INITIAL_PREVIEW_STATE)

  if (isLoading) {
    return <Skeleton animated marginLeft={1} radius={2} xstyle={styles.skeleton} />
  }

  return <>{snapshot?.title || original?.title || documentId.slice(0, 8)}</>
}
