import {MasterDetailIcon} from '@sanity/icons/MasterDetail'
import {definePlugin, type DocumentActionComponent} from 'sanity'

import {useDeleteAction} from '../document-editor/actions/documentActions/DeleteAction'
import {useDiscardChangesAction} from '../document-editor/actions/documentActions/DiscardChangesAction'
import {useDuplicateAction} from '../document-editor/actions/documentActions/DuplicateAction'
import {useHistoryRestoreAction} from '../document-editor/actions/documentActions/HistoryRestoreAction'
import {usePublishAction} from '../document-editor/actions/documentActions/PublishAction'
import {useUnpublishAction} from '../document-editor/actions/documentActions/UnpublishAction'
import {useLiveEditBadge} from '../document-editor/actions/documentBadges/LiveEditBadge'
import {useSingletonBadge} from '../document-editor/actions/documentBadges/SingletonBadge'
import {changesInspector} from '../document-editor/inspectors/changes'
import {documentGroupInspector} from '../document-editor/inspectors/documentGroup'
import {incomingReferencesInspector} from '../document-editor/inspectors/incomingReferences'
import {inspectInspector} from '../document-editor/inspectors/inspect'
import {validationInspector} from '../document-editor/inspectors/validation'
import {structureToolChunk} from './chunks'
import {getIntentState} from './getIntentState'
import {structureUsEnglishLocaleBundle} from './i18n'
import {router} from './router'
import {StructureToolPreloader} from './StructureToolPreloader'
import {type RouterPanes, type StructureToolOptions} from './types'

const documentActions = [
  usePublishAction,
  useUnpublishAction,
  useDiscardChangesAction,
  useDuplicateAction,
  useDeleteAction,
  useHistoryRestoreAction,
]

const destructiveActionNames: DocumentActionComponent['action'][] = ['delete', 'discardChanges']

const documentBadges = [useLiveEditBadge]

const inspectors = [validationInspector, changesInspector, incomingReferencesInspector]

const StructureTool = structureToolChunk.Component

/**
 * The structureTool is a studio plugin which adds the “structure tool” – a tool within
 * Sanity Studio in which content editors can drill down to specific documents to edit them.
 * You can configure your Studio's structure tool(s).
 *
 * @public
 * @param options - Options for the structure tool. See {@link StructureToolOptions}
 * @example Minimal example
 * ```ts
 * // sanity.config.ts
 * import { defineConfig } from 'sanity'
 * import { structureTool } from 'sanity/structure'
 *
 * export default defineConfig((
 *  // ...
 *  plugins: [
 *    structureTool() // use defaults
 *  ]
 * })
 * ```
 *
 * @example To customise your structure tool
 * ```ts
 * // sanity.config.ts
 * import { defineConfig } from 'sanity'
 * import { structureTool } from 'sanity/structure'
 * import { FaCar } from 'react-icons'

 * export default defineConfig((
 *	 // ...
 *   plugins: [
 *    structureTool({
 *      name: 'cars',
 *      title: 'Cars',
 *      icon: FaCar,
 *      structure: (S) => S.documentTypeList('car'),
 *      defaultDocumentNode: (S) =>
 *        S.document().views([
 *          S.view.form(),
 *          S.view.component(Preview).title('Preview')
 *        ])
 *    })
 *  ]
 * })
 * ```
 * */
export const structureTool = definePlugin<StructureToolOptions | void>((options) => {
  const icon = options?.icon || MasterDetailIcon

  return {
    name: 'sanity/structure',
    document: {
      actions: (prevActions, context) => {
        const combinedActions = Array.from(new Set([...prevActions, ...documentActions]))

        // Separate destructive actions to place at end
        const destructiveActions = combinedActions.filter((action) =>
          destructiveActionNames.includes(action.action),
        )
        const otherActions = combinedActions.filter(
          (action) => !destructiveActionNames.includes(action.action),
        )

        if (context.versionType === 'published') {
          // Place the unpublish action as the primary action if the document is the published version.
          const sortedActions = [...otherActions].sort((a, b) => {
            if (a.action === 'unpublish') return -1
            if (b.action === 'unpublish') return 1
            return 0
          })
          return [...sortedActions, ...destructiveActions]
        }

        // NOTE: since it's possible to have several structure tools in one Studio,
        // we need to check whether the document actions already exist in the Studio config
        return [...otherActions, ...destructiveActions]
      },
      badges: (prevBadges, {singleton}) => {
        const singletonBadge = singleton ? [useSingletonBadge] : []

        // NOTE: since it's possible to have several structure tools in one Studio,
        // we need to check whether the document badges already exist in the Studio config
        return Array.from(new Set([...prevBadges, ...documentBadges, ...singletonBadge]))
      },
      inspectors: (prevInspectors, context) => {
        const structureInspectors = [
          // The inventory leads the inspectors in the document menu: it is the overview of every
          // version of the document, and History and Incoming references read one of them.
          ...(context.beta?.documentGroupInventory?.enabled ? [documentGroupInspector] : []),
          ...inspectors,
          // Last, so that "Inspect" is the last of the inspectors in the document pane menu
          inspectInspector,
        ]

        // NOTE: since it's possible to have several structure tools in one Studio,
        // we need to check whether the inspectors already exist in the Studio config
        return Array.from(new Set([...prevInspectors, ...structureInspectors]))
      },
    },

    tools: [
      {
        name: options?.name || 'structure',
        title: options?.title || 'Structure',
        icon,
        component: StructureTool,
        canHandleIntent: (intent, params) => {
          if (intent === 'create') return canHandleCreateIntent(params)
          if (intent === 'edit') return canHandleEditIntent(params)
          return false
        },
        getIntentState: (intent, params, routerState, payload) =>
          getIntentState(
            intent,
            params,
            // `Tool['getIntentState']` types this as the whole `RouterState`;
            // the structure tool's own router state is the panes state.
            routerState as {panes?: RouterPanes} | undefined,
            payload,
            options?.keepPanesOnCreate,
          ),
        // Controlled by sanity/src/structure/components/structureTool/StructureTitle.tsx
        controlsDocumentTitle: true,
        options,
        router,
        __internalApplicationType: 'sanity/structure',
      },
    ],

    studio: {
      components: {
        provider: StructureToolPreloader,
      },
    },

    i18n: {
      bundles: [structureUsEnglishLocaleBundle],
    },
  }
})

function canHandleCreateIntent(params: Record<string, unknown>) {
  // We can't handle create intents without a `type` parameter
  if (!('type' in params)) {
    return false
  }

  const handle: Record<string, boolean> = {}
  // We can handle any create intent as long as it has a `type` parameter
  // but we are best at `structure` mode
  if ('mode' in params) handle.mode = params.mode === 'structure'
  // we also know how to deal with templates, where other tools might not
  if ('template' in params) handle.template = true

  return Object.keys(handle).length ? handle : true
}

function canHandleEditIntent(params: Record<string, unknown>) {
  // We can't handle edit intents without an `id` parameter
  if (!('id' in params)) {
    return false
  }

  // We can handle any edit intent with a document ID, but we're best at `structure` mode
  // This ensures that other tools that can handle modes such as `presentation` or `batch`
  // can take precedence over the structure tool
  return 'mode' in params ? {mode: params.mode === 'structure'} : true
}
