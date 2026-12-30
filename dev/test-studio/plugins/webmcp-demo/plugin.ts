import {BillIcon} from '@sanity/icons/Bill'
import {definePlugin} from 'sanity'

import {article} from './article'
import {ARTICLE_TYPE} from './articleType'
import {archiveArticle} from './capabilities/archiveArticle'
import {findMissingLegalNotes} from './capabilities/findMissingLegalNotes'
import {publishArticle} from './capabilities/publishArticle'
import {requestReview} from './capabilities/requestReview'
import {setLegalNote} from './capabilities/setLegalNote'
import {PriceCalculator} from './components/PriceCalculator'
import {confirmationProbe} from './confirmationProbe'
import {useStandardLegalNoteAction} from './useStandardLegalNoteAction'

/** A document type, capabilities and a view that show each way to use WebMCP. */
export const webMcpDemo = definePlugin({
  name: 'webmcp-demo',
  schema: {types: [article]},
  capabilities: [
    confirmationProbe,
    requestReview,
    archiveArticle,
    findMissingLegalNotes,
    setLegalNote,
    publishArticle,
  ],
  document: {
    actions: (prev, {schemaType}) =>
      schemaType === ARTICLE_TYPE ? [...prev, useStandardLegalNoteAction] : prev,
  },
  tools: [
    {
      name: 'price-calculator',
      title: 'Price calculator',
      icon: BillIcon,
      component: PriceCalculator,
    },
  ],
})
