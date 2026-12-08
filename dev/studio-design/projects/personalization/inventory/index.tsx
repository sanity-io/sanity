// The version inventory rows, live through the inventoryPanel seam (DocumentGroupInventoryExtensionProvider):
//   DS-C4 C   the old shared C5 lens at mini width, in place of the inventory in the inspector
//   DS-SL A   the Served and Editing badges core builds and hides for the open beta
// and DS-C5, the inventory table, which needs no seam: a tool of its own, as in the old studio.
// The ported code is the old studio's, in ./old, with core's internal UI swapped for ./ui.

import {DatabaseIcon} from '@sanity/icons/Database'
import {Box, Card, Flex, Stack, Text} from '@sanity/ui'
import {type ReactNode, useCallback} from 'react'
import {
  DocumentGroupInventoryExtensionProvider,
  type DocumentGroupInventoryPanelProps,
  type ResolveDocumentGroupInventoryExtension,
  type Tool,
} from 'sanity'

import {useChoice} from '../../../kit/options/store'
import {personalizationRows} from '../rows'
import {useVariantDefinitions} from './old/c1/world'
import {SharedInventory} from './old/c5/ActionableLenses'
import {InventoryTable} from './old/c5/InventoryTable'
import {useCorpus} from './old/c5/useCorpus'
import {ResultToastStyles} from './old/toasts/ResultToast'

const row = (id: string) => personalizationRows.find((r) => r.row === id)!
const C4 = row('DS-C4')
const C5 = row('DS-C5')
const SERVED = row('DS-SL')

/** The corpus groups versions by the document's own id, the last segment of any version id. */
const groupId = (documentId: string) => documentId.split('.').at(-1) ?? documentId

function Loading() {
  return (
    <Card padding={3}>
      <Text muted size={1}>
        Loading versions…
      </Text>
    </Card>
  )
}

/** DS-C4 C: the C5 document lens at mini width, Expand opens it full width. */
function SharedLensPanel(props: DocumentGroupInventoryPanelProps) {
  const corpus = useCorpus()
  const definitions = useVariantDefinitions()
  if (!corpus) return <Loading />
  return (
    <>
      {/* The old toast's width, for its action button; mounted only while a ported lens is on screen. */}
      <ResultToastStyles />
      <SharedInventory
        corpus={corpus}
        definitions={definitions}
        docId={groupId(props.documentId)}
      />
    </>
  )
}

/** Mounted once in the layout: hands the seam the rows' choices. */
export function InventoryExtensionHost({children}: {children: ReactNode}) {
  const c4 = useChoice(C4)
  const served = useChoice(SERVED)
  const resolve = useCallback<ResolveDocumentGroupInventoryExtension>(
    ({mode}) => {
      // The Compare versions picker (read only) keeps core's list: the options are designs of the inspector.
      const panel = mode === 'manage' && c4 === 'C' ? SharedLensPanel : undefined
      const statusBadges = served === 'A'
      return panel || statusBadges ? {panel, statusBadges} : undefined
    },
    [c4, served],
  )
  return (
    <DocumentGroupInventoryExtensionProvider value={resolve}>
      {children}
    </DocumentGroupInventoryExtensionProvider>
  )
}

/** DS-C5: the inventory table on one page, as the old studio's Design slots tool drew it. */
function InventoryTablePage() {
  const choice = useChoice(C5)
  return (
    <Box padding={4} style={{height: '100%', overflow: 'auto'}}>
      <Stack gap={4} style={{maxWidth: 1280}}>
        <Text size={2} weight="semibold">
          Inventory table
        </Text>
        {choice === 'A' || choice === 'B' ? (
          <>
            <ResultToastStyles />
            <InventoryTable option={choice === 'A' ? 'a' : 'b'} />
          </>
        ) : (
          <Flex>
            <Text muted size={1}>
              Today there is no inventory table. Pick DS-C5 A or B in the design picker to see one.
            </Text>
          </Flex>
        )}
      </Stack>
    </Box>
  )
}

export const inventoryTableTool: Tool = {
  name: 'inventory-table',
  title: 'Inventory table',
  icon: DatabaseIcon,
  component: InventoryTablePage,
}
