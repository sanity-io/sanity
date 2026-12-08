// Mounts the old studio's document list options through the documentListItem seam
// (seam/document-list-item): DS-C3, DS-MS, and Change Legibility's DS-LM, DS-LF, DS-RP and DS-RS.
// With every one of those rows on Today nothing is mounted, so the list is the baseline's.

import {type ReactNode, useMemo} from 'react'
import {type DocumentListItemOverride, DocumentListItemOverrideProvider} from 'sanity/structure'

import {usePerspectiveState} from './c1/state'
import {useVariantDefinitions} from './c1/world'
import {ListArrangeProvider} from './c3/groupedList'
import {MarkStyles} from './c3/MarkStyles'
import {RowStatus} from './c3/RowOverride'
import {useOption} from './options/store'

export function ListHost(props: {children: ReactNode}) {
  const c3 = useOption('c3')
  const listMark = useOption('listMark')
  const listFlyout = useOption('listFlyout')
  const reviewPass = useOption('reviewPass')
  const reviewSet = useOption('reviewSet')
  const markSelected = useOption('markSelected')
  const rowsOn = c3 !== 'g' || listMark !== 'a' || listFlyout !== 'a' || reviewPass !== 'a'
  const arrangeOn =
    ['d', 'e', 'h'].includes(c3) ||
    listMark !== 'a' ||
    listFlyout !== 'a' ||
    reviewPass !== 'a' ||
    reviewSet !== 'a'

  // C3 G is core's dots and core's hover: on Today the row keeps its hover and only gains the E9 parts.
  const override = useMemo<DocumentListItemOverride | null>(
    () => (rowsOn ? {status: RowStatus, tooltip: c3 === 'g' ? undefined : null} : null),
    [rowsOn, c3],
  )

  const body = arrangeOn ? <Arranged>{props.children}</Arranged> : props.children
  return (
    <DocumentListItemOverrideProvider value={override}>
      {markSelected !== 'a' ? <MarkStyles /> : null}
      {body}
    </DocumentListItemOverrideProvider>
  )
}

function Arranged(props: {children: ReactNode}) {
  const {chosen} = usePerspectiveState()
  const definitions = useVariantDefinitions()
  return (
    <ListArrangeProvider chosen={chosen} definitions={definitions}>
      {props.children}
    </ListArrangeProvider>
  )
}
