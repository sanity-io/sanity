// Personalization's document pane slots (the documentPaneSlots seam): DS-C7 draws its banner,
// DS-C14 its header button. With both rows on Baseline the resolver returns nothing and the pane
// is as the baseline ships it.

import {type ReactNode, useCallback} from 'react'
import {DocumentPaneSlotsProvider, type ResolveDocumentPaneSlots} from 'sanity/structure'

import {useChoice} from '../../../kit/options/store'
import {personalizationRows} from '../rows'
import {VariantBanner} from './Banners'
import {HeaderManageVersions} from './ManageVersions'

const BANNERS = personalizationRows.find((row) => row.row === 'DS-C7')!
const MANAGE = personalizationRows.find((row) => row.row === 'DS-C14')!

export function PersonalizationPaneSlots(props: {children: ReactNode}) {
  const banners = useChoice(BANNERS)
  const manage = useChoice(MANAGE)
  const resolve = useCallback<ResolveDocumentPaneSlots>(
    ({documentId}) => {
      const banner = banners === 'A' || banners === 'B' ? banners : undefined
      const header = manage === 'A'
      if (!banner && !header) return undefined
      return {
        banners: banner ? <VariantBanner documentId={documentId} option={banner} /> : undefined,
        hideVariantBanner: banner ? true : undefined,
        headerLead: header ? <HeaderManageVersions /> : undefined,
        hideInventoryButton: header ? true : undefined,
      }
    },
    [banners, manage],
  )
  return <DocumentPaneSlotsProvider value={resolve}>{props.children}</DocumentPaneSlotsProvider>
}
