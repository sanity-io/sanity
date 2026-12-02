import {
  type Action,
  type BaseActionOptions,
  type CreateVariantDefinitionAction,
  type EditVariantDefinitionAction,
  type SingleActionResult,
  type SanityClient,
} from '@sanity/client'

import {variantsApiClient} from '../../store/document/document-pair/utils/variantsApiClient'
import {VARIANT_METADATA_TYPE_NAME} from '../schema/variantMetadata'
import {getVariantId} from '../tool/util'
import {type EditableSystemVariant, type SystemVariant, type VariantCondition} from '../types'
import {VARIANT_CONDITION_TYPE} from './constants'

/**
 * `@sanity/client` still types `conditions` as the legacy object shape (`ClientVariantConditions`).
 * TODO: drop this once the client types the array shape.
 */
type CreateVariantDefinitionArrayAction = Omit<CreateVariantDefinitionAction, 'conditions'> & {
  conditions: VariantCondition[]
}

export interface VariantOperationsStore {
  createVariant: (variant: EditableSystemVariant) => Promise<SingleActionResult>
  updateVariant: (variant: EditableSystemVariant) => Promise<SingleActionResult>
  /**
   * `opts` are forwarded to the action request, so the permissions store can `dryRun` the
   * delete to find out whether the current user is allowed to perform it.
   */
  deleteVariant: (variantId: string, opts?: BaseActionOptions) => Promise<SingleActionResult>
  /**
   * Rewrites the `conditions` of definitions still in the legacy object shape to the array shape,
   * with one edit action per definition in a single request, so either every definition is
   * migrated or none is. Each edit only applies to the revision the Studio converted. `opts` are
   * forwarded the same way as for `deleteVariant`.
   */
  migrateVariantConditions: (variants: SystemVariant[], opts?: BaseActionOptions) => Promise<void>
}

/**
 * Variant metadata is the named `sanity.variantMetadata` object type, so it is stored with its
 * `_type`, which typegen and other schema-aware readers expect.
 */
function withMetadataType(
  metadata: NonNullable<EditableSystemVariant['metadata']>,
): NonNullable<EditableSystemVariant['metadata']> {
  return {...metadata, _type: VARIANT_METADATA_TYPE_NAME}
}

/**
 * Variant definition writes use the actions API. See ../ACTIONS.md.
 */
export function createVariantOperationsStore(options: {
  client: SanityClient
}): VariantOperationsStore {
  const client = variantsApiClient(options.client)

  const handleCreateVariant = async (variant: EditableSystemVariant) => {
    const variantId = getVariantId(variant._id)
    const action: CreateVariantDefinitionArrayAction = {
      actionType: 'sanity.action.variant.definition.create',
      variantId,
      conditions: variant.conditions,
      priority: variant.priority,
      ...(variant.metadata ? {metadata: withMetadataType(variant.metadata)} : {}),
    }

    return await client.action(action as unknown as Action, {tag: 'variants.create'})
  }

  const handleUpdateVariant = async (variant: EditableSystemVariant) => {
    const variantId = getVariantId(variant._id)
    const setPayload: Pick<EditableSystemVariant, 'conditions' | 'priority'> &
      Partial<Pick<EditableSystemVariant, 'metadata'>> = {
      conditions: variant.conditions,
      priority: variant.priority,
    }

    if (variant.metadata) {
      setPayload.metadata = withMetadataType(variant.metadata)
    }

    const patch: {
      set: typeof setPayload
      unset?: ['metadata']
    } = {
      set: setPayload,
    }

    if (!variant.metadata) {
      patch.unset = ['metadata']
    }

    const action = {
      actionType: 'sanity.action.variant.definition.edit' as const,
      variantId,
      patch,
    }

    return await client.action(action, {tag: 'variants.edit'})
  }

  const handleDeleteVariant = async (variantIdOrDocumentId: string, opts?: BaseActionOptions) => {
    const action = {
      actionType: 'sanity.action.variant.definition.delete' as const,
      variantId: getVariantId(variantIdOrDocumentId),
    }

    return await client.action(action, {tag: 'variants.delete', ...opts})
  }

  const handleMigrateVariantConditions = async (
    variants: SystemVariant[],
    opts?: BaseActionOptions,
  ): Promise<void> => {
    if (variants.length === 0) {
      return
    }

    const actions = variants.map((variant): EditVariantDefinitionAction => ({
      actionType: 'sanity.action.variant.definition.edit',
      variantId: getVariantId(variant._id),
      ifRevisionId: variant._rev,
      // Content Lake generates the `_key`s. The ones the store derived from the condition names
      // are only for the Studio and must not be stored.
      patch: {
        set: {
          conditions: variant.conditions.map(({name, value}) => ({
            _type: VARIANT_CONDITION_TYPE,
            name,
            value,
          })),
        },
      },
    }))

    await client.action(actions, {tag: 'variants.migrate-conditions', ...opts})
  }

  return {
    createVariant: handleCreateVariant,
    updateVariant: handleUpdateVariant,
    deleteVariant: handleDeleteVariant,
    migrateVariantConditions: handleMigrateVariantConditions,
  }
}
