/* oxlint-disable no-console -- a CLI script: it reports to the terminal */
// Seeds ds-field-level with the field-level scenario (scenario.ts). Run as the signed-in user:
//
//   pnpm exec sanity exec datasets/field-level/seed.mts --with-user-token            dry run
//   pnpm exec sanity exec datasets/field-level/seed.mts --with-user-token -- --write  writes
//
// Writing resets the scenario: it removes this title's variant versions, then writes the base,
// its draft, the variant definitions and one published version per variant. It touches only
// ds-field-level and only the ids in scenario.ts. It never creates or deletes a dataset.

import {getCliClient} from 'sanity/cli'

import {BASE, BASE_DRAFT, BASE_ID, VARIANTS} from './scenario'

const DATASET = 'ds-field-level'
const write = process.argv.includes('--write')
const client = getCliClient({apiVersion: 'v2025-08-18'}).withConfig({
  dataset: DATASET,
  perspective: 'raw',
  useCdn: false,
})

const existing = await client.fetch<{_id: string; ref: string; bundle?: string}[]>(
  `*[_system.group._ref == $id && defined(_system.variant)]{_id, "ref": _system.variant._ref, "bundle": _system.bundleId}`,
  {id: BASE_ID},
)
const defs = await client.fetch<string[]>(`*[_type == "system.variant"]._id`)
console.log(`seed ${DATASET}: base ${BASE_ID}, ${VARIANTS.length} variants`)
console.log(`  now: ${existing.length} variant versions, ${defs.length} variant definitions`)
for (const v of VARIANTS) console.log(`  ${v.title.padEnd(18)} ${v.shows}`)
if (!write) {
  console.log('  dry run: nothing written. Add -- --write to write.')
  process.exit(0)
}

// 1. Remove this title's variant versions, so a second run starts clean.
for (const doc of existing) {
  const variantId = doc.ref.replace('_.variants.', '')
  await client
    .action({
      actionType: 'sanity.action.document.variant.delete',
      publishedId: BASE_ID,
      variantId,
      ...(doc.bundle ? {bundleId: doc.bundle} : {}),
    } as never)
    .catch((e: Error) => console.warn(`  could not delete ${doc._id}: ${e.message}`))
}

// 2. The base, published, and its draft with the new price.
await client.transaction().createOrReplace(BASE).createOrReplace(BASE_DRAFT).commit()
console.log('  base and draft written')

// 3. Variant definitions (created once; edited to match on later runs).
for (const v of VARIANTS) {
  const id = `_.variants.${v.id}`
  const metadata = {_type: 'sanity.variantMetadata', title: v.title}
  const action = defs.includes(id)
    ? {
        actionType: 'sanity.action.variant.definition.edit',
        variantId: v.id,
        patch: {set: {conditions: v.conditions, priority: v.priority, metadata}},
      }
    : {
        actionType: 'sanity.action.variant.definition.create',
        variantId: v.id,
        conditions: v.conditions,
        priority: v.priority,
        metadata,
      }
  await client.action(action as never)
}
console.log('  variant definitions written')

// 4. One published version per variant: create in drafts from the full document, then publish.
for (const v of VARIANTS) {
  const {_id: _drop, ...fields} = BASE
  await client.action({
    actionType: 'sanity.action.document.variant.create',
    publishedId: BASE_ID,
    variantId: v.id,
    bundleId: 'drafts',
    document: {...fields, ...v.values, _id: BASE_ID},
  } as never)
  await client.action({
    actionType: 'sanity.action.document.variant.publish',
    publishedId: BASE_ID,
    variantId: v.id,
    bundleId: 'drafts',
  } as never)
  console.log(`  ${v.title}: published`)
}
console.log('  done')
