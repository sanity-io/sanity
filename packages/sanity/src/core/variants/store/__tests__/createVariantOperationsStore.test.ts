import {type SanityClient} from '@sanity/client'
import {describe, expect, it, vi} from 'vitest'

import {createMockVariant} from '../../__fixtures__/createMockVariant'
import {legacyVariantAlphaAudience} from '../../__fixtures__/variants.fixture'
import {type EditableSystemVariant} from '../../types'
import {VARIANT_DOCUMENTS_PATH} from '../constants'
import {createVariantOperationsStore} from '../createVariantOperationsStore'
import {normalizeStoredVariant} from '../normalizeStoredVariant'

const VARIANT_ID = 'Ab12cd34'
const DOCUMENT_ID = `${VARIANT_DOCUMENTS_PATH}.${VARIANT_ID}`
const ACTION_RESULT = {transactionId: 'txn-1'}

function mockClient() {
  const client = {
    action: vi.fn().mockResolvedValue(ACTION_RESULT),
    withConfig: vi.fn(() => client),
  }

  return client
}

function createEditableVariant(): EditableSystemVariant {
  return {
    _id: DOCUMENT_ID as `_.variants.${string}`,
    _type: 'system.variant',
    conditions: [{_key: 'audience', name: 'audience', value: 'loyal-customers'}],
    priority: 0,
    metadata: {
      title: 'Loyal customers',
      description: [],
    },
  }
}

describe('createVariantOperationsStore', () => {
  it('creates a variant definition with the create action, storing the metadata `_type`', async () => {
    const variant = createEditableVariant()
    const client = mockClient()

    const store = createVariantOperationsStore({client: client as unknown as SanityClient})

    await expect(store.createVariant(variant)).resolves.toEqual(ACTION_RESULT)
    expect(client.action).toHaveBeenCalledWith(
      {
        actionType: 'sanity.action.variant.definition.create',
        variantId: VARIANT_ID,
        conditions: [{_key: 'audience', name: 'audience', value: 'loyal-customers'}],
        priority: variant.priority,
        metadata: {...variant.metadata, _type: 'sanity.variantMetadata'},
      },
      {tag: 'variants.create'},
    )
  })

  it('updates a variant definition with the edit action, storing the metadata `_type`', async () => {
    const variant = createEditableVariant()
    const client = mockClient()

    const store = createVariantOperationsStore({client: client as unknown as SanityClient})

    await expect(store.updateVariant(variant)).resolves.toEqual(ACTION_RESULT)

    expect(client.action).toHaveBeenCalledWith(
      {
        actionType: 'sanity.action.variant.definition.edit',
        variantId: VARIANT_ID,
        patch: {
          set: {
            conditions: variant.conditions,
            metadata: {...variant.metadata, _type: 'sanity.variantMetadata'},
            priority: variant.priority,
          },
        },
      },
      {tag: 'variants.edit'},
    )
  })

  it('unsets metadata when updating a variant without metadata', async () => {
    const variant = createEditableVariant()
    const variantWithoutMetadata: EditableSystemVariant = {
      _id: variant._id,
      _type: variant._type,
      conditions: variant.conditions,
      priority: variant.priority,
    }

    const client = mockClient()

    const store = createVariantOperationsStore({client: client as unknown as SanityClient})

    await expect(store.updateVariant(variantWithoutMetadata)).resolves.toEqual(ACTION_RESULT)

    expect(client.action).toHaveBeenCalledWith(
      {
        actionType: 'sanity.action.variant.definition.edit',
        variantId: VARIANT_ID,
        patch: {
          set: {
            conditions: variantWithoutMetadata.conditions,
            priority: variantWithoutMetadata.priority,
          },
          unset: ['metadata'],
        },
      },
      {tag: 'variants.edit'},
    )
  })

  it('deletes a variant definition with the delete action', async () => {
    const client = mockClient()

    const store = createVariantOperationsStore({client: client as unknown as SanityClient})

    await expect(store.deleteVariant(DOCUMENT_ID)).resolves.toEqual(ACTION_RESULT)

    expect(client.action).toHaveBeenCalledWith(
      {
        actionType: 'sanity.action.variant.definition.delete',
        variantId: VARIANT_ID,
      },
      {tag: 'variants.delete'},
    )
  })

  it('forwards action options to the delete action so it can be dry-run', async () => {
    const client = mockClient()

    const store = createVariantOperationsStore({client: client as unknown as SanityClient})

    await expect(store.deleteVariant(DOCUMENT_ID, {dryRun: true})).resolves.toEqual(ACTION_RESULT)

    expect(client.action).toHaveBeenCalledWith(
      {
        actionType: 'sanity.action.variant.definition.delete',
        variantId: VARIANT_ID,
      },
      {tag: 'variants.delete', dryRun: true},
    )
  })

  it('migrates definitions with one edit action each, in a single request, typed and without keys', async () => {
    const client = mockClient()
    const store = createVariantOperationsStore({client: client as unknown as SanityClient})
    const first = normalizeStoredVariant(legacyVariantAlphaAudience)
    const second = {...createMockVariant('second'), needsMigration: true}

    await expect(store.migrateVariantConditions([first, second])).resolves.toBeUndefined()

    expect(client.action).toHaveBeenCalledTimes(1)
    expect(client.action).toHaveBeenCalledWith(
      [
        {
          actionType: 'sanity.action.variant.definition.edit',
          variantId: 'legacy-alpha-audience',
          ifRevisionId: first._rev,
          patch: {
            set: {
              conditions: [
                {_type: 'condition', name: 'audience', value: 'alpha'},
                {_type: 'condition', name: 'locale', value: 'en-US'},
              ],
            },
          },
        },
        {
          actionType: 'sanity.action.variant.definition.edit',
          variantId: 'second',
          ifRevisionId: second._rev,
          patch: {set: {conditions: [{_type: 'condition', name: 'audience', value: 'second'}]}},
        },
      ],
      {tag: 'variants.migrate-conditions'},
    )
  })

  it('forwards action options to the migration so it can be dry-run', async () => {
    const client = mockClient()
    const store = createVariantOperationsStore({client: client as unknown as SanityClient})
    const variant = normalizeStoredVariant(legacyVariantAlphaAudience)

    await store.migrateVariantConditions([variant], {dryRun: true})

    expect(client.action).toHaveBeenCalledWith(expect.any(Array), {
      tag: 'variants.migrate-conditions',
      dryRun: true,
    })
  })

  it('sends nothing when there is nothing to migrate', async () => {
    const client = mockClient()
    const store = createVariantOperationsStore({client: client as unknown as SanityClient})

    await expect(store.migrateVariantConditions([])).resolves.toBeUndefined()
    expect(client.action).not.toHaveBeenCalled()
  })
})
