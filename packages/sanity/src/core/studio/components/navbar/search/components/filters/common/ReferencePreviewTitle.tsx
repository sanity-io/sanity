import {Skeleton} from '@astryxdesign/core/Skeleton'
import {type SchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'
import {useObservable} from 'react-rx'

import {getPreviewStateObservable} from '../../../../../../../preview/utils/getPreviewStateObservable'
import {useDocumentPreviewStore} from '../../../../../../../store/datastores'

const styles = stylex.create({
  skeleton: {
    display: 'inline-block',
    height: '1em',
    marginInlineStart: '4px',
    width: '10ch',
  },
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
    return (
      <span {...stylex.props(styles.skeleton)}>
        <Skeleton height="100%" radius={2} width="100%" />
      </span>
    )
  }

  return <>{snapshot?.title || original?.title || documentId.slice(0, 8)}</>
}
