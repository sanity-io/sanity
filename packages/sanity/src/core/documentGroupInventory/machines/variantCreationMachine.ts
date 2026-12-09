import {EMPTY} from 'rxjs'
import {
  and,
  assign,
  emit,
  enqueueActions,
  fromObservable,
  fromPromise,
  not,
  sendParent,
  setup,
  stateIn,
} from 'xstate'

import {type TargetPerspective} from '../../perspective/types'
import {type ReleasesReducerState} from '../../releases/store/reducer'
import {type SystemBundle} from '../../util/draftUtils'
import {type VariantStoreState} from '../../variants/store/reducer'
import {type SystemVariant} from '../../variants/types'

/**
 * @internal
 */
export type VariantCreationBundle =
  | {type: Extract<SystemBundle, 'drafts'>}
  | {type: 'release'; releaseId: string}

interface VariantCreationContext {
  variants: VariantStoreState | undefined
  releases: ReleasesReducerState | undefined
  selectedVariantId: string | undefined
  selectedBundle: VariantCreationBundle | undefined
  /**
   * The id of the version the variant starts from. When absent, creation starts from the version
   * nearest to the selected variant and bundle.
   */
  selectedBaseId: string | undefined
  error?: unknown
  /** Whether this instance may never create a variant. */
  readOnly: boolean
  /** Whether the variants feature is switched on for this workspace. */
  enabled: boolean
  /**
   * Whether the form is open because of a request from outside the inventory (a `variantId` on
   * `createVariant.request`), which is answered when the form closes.
   */
  requested: boolean
}

type VariantCreationEvents =
  /**
   * Opens the form. A request from outside the inventory names the variant to pick, and is answered
   * with `createVariant.requestAnswered` when the form it opened closes, or at once when the form
   * cannot open.
   */
  | {type: 'createVariant.request'; variantId?: string}
  | {type: 'createVariant.cancel'}
  | {type: 'createVariant.selectVariant'; variantId: string | undefined}
  | {type: 'createVariant.selectBundle'; bundle: VariantCreationBundle | undefined}
  | {type: 'createVariant.selectBase'; baseId: string | undefined}
  | {type: 'createVariant.confirm'}

export const variantCreationMachine = setup({
  types: {} as {
    context: VariantCreationContext
    events: VariantCreationEvents
    input: {readOnly?: boolean; enabled?: boolean} | undefined
    emitted: {type: 'createVariant.requestAnswered'}
  },
  actors: {
    variants: fromObservable<VariantStoreState, unknown>(() => EMPTY),
    releases: fromObservable<ReleasesReducerState, unknown>(() => EMPTY),
    createVariant: fromPromise<
      void,
      {
        variantDefinition: SystemVariant
        bundle: Exclude<TargetPerspective, 'published'>
        baseId: string | undefined
      }
    >(() => Promise.reject(new Error('`createVariant` actor must be provided.'))),
  },
  guards: {
    hasSelectedVariant: ({context}) => typeof context.selectedVariantId !== 'undefined',
    hasSelectedBundle: ({context}) => typeof context.selectedBundle !== 'undefined',
    isMutable: ({context}) => !context.readOnly && context.enabled,
    canRequestCreation: and(['isMutable']),
    canConfirmCreation: and(['isMutable', 'hasSelectedVariant', 'hasSelectedBundle']),
    isExternalRequest: ({event}) =>
      event.type === 'createVariant.request' && typeof event.variantId !== 'undefined',
  },
  actions: {
    acceptRequest: assign(({context, event}) => {
      if (event.type !== 'createVariant.request' || typeof event.variantId === 'undefined') {
        return {}
      }
      // An empty id is a request without a variant: the form opens with none picked
      return {requested: true, selectedVariantId: event.variantId || undefined}
    }),
  },
}).createMachine({
  id: 'variantCreation',
  context: ({input}) => ({
    variants: undefined,
    releases: undefined,
    selectedVariantId: undefined,
    selectedBundle: undefined,
    selectedBaseId: undefined,
    error: undefined,
    readOnly: input?.readOnly ?? false,
    enabled: input?.enabled ?? true,
    requested: false,
  }),
  invoke: [
    {
      src: 'variants',
      onSnapshot: {
        actions: assign({variants: ({event}) => event.snapshot.context}),
      },
    },
    {
      src: 'releases',
      onSnapshot: {
        actions: assign({releases: ({event}) => event.snapshot.context}),
      },
    },
  ],
  initial: 'idle',
  states: {
    idle: {
      on: {
        'createVariant.request': [
          {
            guard: 'canRequestCreation',
            target: 'active',
            actions: 'acceptRequest',
          },
          // The form cannot open, so a request from outside is answered straight away
          {
            guard: 'isExternalRequest',
            actions: emit({type: 'createVariant.requestAnswered'}),
          },
        ],
      },
    },
    active: {
      entry: sendParent({type: 'variantCreation.activated'}),
      exit: [
        sendParent({type: 'variantCreation.deactivated'}),
        enqueueActions(({context, enqueue}) => {
          if (context.requested) enqueue.emit({type: 'createVariant.requestAnswered'})
        }),
        assign({
          selectedVariantId: undefined,
          selectedBundle: undefined,
          selectedBaseId: undefined,
          error: undefined,
          requested: false,
        }),
      ],
      on: {
        // A request while the form is already open picks its variant, and is answered when the
        // form closes
        // (only a request that names a variant: the header's own request has nothing to do here,
        // so the header's Create variant button stays hidden while the form is open)
        'createVariant.request': [
          {
            guard: and(['isExternalRequest', not(stateIn('#variantCreation.active.creating'))]),
            actions: 'acceptRequest',
          },
          // While the variant is being created the selection is fixed, so the request only waits
          // to be answered when the form closes
          {
            guard: 'isExternalRequest',
            actions: assign({requested: true}),
          },
        ],
        'createVariant.cancel': '#variantCreation.idle',
        'createVariant.selectVariant': {
          guard: not(stateIn('#variantCreation.active.creating')),
          actions: assign({selectedVariantId: ({event}) => event.variantId}),
        },
        'createVariant.selectBundle': {
          guard: not(stateIn('#variantCreation.active.creating')),
          actions: assign({selectedBundle: ({event}) => event.bundle}),
        },
        'createVariant.selectBase': {
          guard: not(stateIn('#variantCreation.active.creating')),
          actions: assign({selectedBaseId: ({event}) => event.baseId}),
        },
      },
      initial: 'configuring',
      states: {
        configuring: {
          on: {
            'createVariant.confirm': {
              guard: 'canConfirmCreation',
              target: 'creating',
            },
          },
        },
        creating: {
          invoke: {
            src: 'createVariant',
            input: ({context}) => {
              const {selectedVariantId, selectedBundle} = context

              const variantDefinition = context.variants?.variants.get(selectedVariantId ?? '')

              const bundle =
                selectedBundle?.type === 'drafts'
                  ? 'drafts'
                  : context.releases?.releases.get(selectedBundle?.releaseId ?? '')

              if (typeof variantDefinition === 'undefined' || typeof bundle === 'undefined') {
                throw new Error('Cannot create a variant before a variant and bundle are selected.')
              }

              return {
                variantDefinition,
                bundle,
                baseId: context.selectedBaseId,
              }
            },
            onDone: {
              target: '#variantCreation.idle',
            },
            onError: {
              target: 'error',
              actions: assign({error: ({event}) => event.error}),
            },
          },
        },
        error: {
          on: {
            'createVariant.confirm': {
              guard: 'canConfirmCreation',
              target: 'creating',
            },
          },
        },
      },
    },
  },
})
