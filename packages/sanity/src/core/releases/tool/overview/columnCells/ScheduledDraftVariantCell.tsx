import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import * as stylex from '@stylexjs/stylex'

import {useScheduledDraftDocument} from '../../../../singleDocRelease/hooks/useScheduledDraftDocument'
import {getDocumentVersionVariantId} from '../../../../util/getDocumentVersionVariant'
import {type SystemVariant} from '../../../../variants/types'
import {type InjectedTableProps} from '../../components/Table/types'
import {MemoVariantCell} from '../../components/VariantCell'
import {type TableRelease} from '../ReleasesOverview'

const layout = stylex.create({
  paddingInline8: {paddingInline: 8},
})

/**
 * The variant the document of a scheduled draft belongs to. Empty for base (non-variant) documents.
 */
export function ScheduledDraftVariantCell({
  release,
  cellProps,
  variantsById,
  variantsLoading,
}: {
  release: TableRelease
  cellProps: InjectedTableProps
  variantsById: Map<string, SystemVariant>
  variantsLoading: boolean
}): React.JSX.Element {
  const {firstDocument, loading: documentsLoading} = useScheduledDraftDocument(
    release._id && !release.isLoading ? release._id : undefined,
  )

  const isLoading = release.isLoading || documentsLoading || variantsLoading
  const variantId = getDocumentVersionVariantId({_system: firstDocument?._system})
  const variant = variantId ? variantsById.get(variantId) : undefined

  return (
    <HStack align="center" {...cellProps}>
      <div {...stylex.props(layout.paddingInline8)}>
        {isLoading ? (
          <Skeleton data-ui="Skeleton" height={11} radius={1} width={60} />
        ) : (
          variant && <MemoVariantCell variant={variant} />
        )}
      </div>
    </HStack>
  )
}
