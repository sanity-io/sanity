# @sanity/validation

Validate Sanity documents against a compiled schema.

```ts
import {validateDocument} from '@sanity/validation'

const {complete, markers} = await validateDocument({document, schema, client})

if (!complete) {
  console.log('Validation is inconclusive', markers)
} else {
  console.log(
    'Fully evaluated',
    markers.filter(({level}) => level === 'error'),
  )
}
```

- `markers`: document findings with a stable `code`, localized `message`, `level`, `path`, and optional `details`.
- `complete`: whether every applicable check could be evaluated. When `false`, treat validation as inconclusive even if markers exist.
- Markers retain Studio behavior. When incomplete, top-level codes alone cannot classify findings: composite rules can wrap execution failures in `details.causes`.
- Custom validators should return messages for findings and throw when they cannot evaluate.
- `status` is deprecated; use `complete` and inspect marker levels and codes. It treats any marker as `failed`.
- Built-in codes: `validationMarkerCodes`. Custom validators can return namespaced codes such as `custom.seo-title`.
- Omit `client` for local checks without custom callbacks or network checks. Skipped checks make `complete` false. Use `customValidation: false` to skip custom callbacks while keeping network checks.
- Pass `i18n: workspace.i18n` to `validateDocument`/`validateDocuments` to preserve the workspace's locale and translation resources, including those used by custom validators through `context.i18n`.
- Precompiled rules retain their original package version's behavior; recompile with the current version for current callback-skipping and concurrency semantics.

## Batch validation

```ts
import {validateDocuments} from '@sanity/validation'

const results = await validateDocuments({documents, schema, client, maxFetchConcurrency: 10})
// Results follow input order; reference batching and fetch concurrency are shared.
```

`maxFetchConcurrency` defaults to 25. One `signal` cancels the entire batch.

## Reference target types

Reference targets are checked against the field's `to` types by default.
Set `validateReferenceTypes: false` to disable these checks and their network reads.
If a target's type cannot be checked, validation is marked incomplete.

If you already have some target documents in memory, pass `getLocalReferenceType` to
`validateDocuments`. The callback receives the reference ID and returns the target's type.
Return `undefined` to let validation look up the target as usual.
When validating release versions, the validator uses the release's lookup.

## Validating in Sanity Functions

Two Functions can validate documents with the rules in a Studio's schema: `validate-on-write` stamps documents when they change, and `validate-on-demand` validates what it is given and writes nothing. This is a beta.

Build them before each deploy. This needs `rolldown` and `oxc-parser` as dev dependencies, and fails if a rule cannot run without the Studio. Install `@sanity/validation` as a direct dependency.

```ts
import {buildValidationFunctions} from '@sanity/validation/build'

await buildValidationFunctions({schema: 'schemaTypes/index.ts', outDir: 'dist/functions'})
```

Add the ones you need to the Blueprint. `validate-on-demand` reads the dataset in `SANITY_VALIDATION_DATASET`, and needs a robot token because a pubsub Function gets none by default:

```ts
defineRobotToken({
  name: 'validation-reader',
  memberships: [{resourceType: 'project', resourceId: '<project-id>', roleNames: ['viewer']}],
}),
definePubSubFunction({
  name: 'validate-on-demand',
  src: 'dist/functions/validate-on-demand',
  memory: 1,
  timeout: 300,
  robotToken: '$.resources.validation-reader.token',
  env: {SANITY_VALIDATION_DATASET: 'production'},
}),
```

Then validate stored documents, or content that is not stored, from a script or any Function:

```ts
import {validate} from '@sanity/validation/on-demand'

const {results} = await validate(client, {
  documents: [{id: 'drafts.article-1'}, {value: {_type: 'article', title: 'Hello'}}],
})
```

A Function in the same Blueprint can use `invoke` from `@sanity/functions` instead, which needs no Stack ID:

```ts
const response = await invoke('validate-on-demand', {context, event: {data: request}}, {sync: true})
```

- `validate` takes the Blueprint Stack from the `stackId` option, the client's `stackId`, or `SANITY_VALIDATION_STACK_ID`. Without those it looks the Stack up, which needs a token that may read Blueprints. The default token of a Function may not.
- `status` is `valid`, `invalid`, or `failed` when a check could not run, for example because the document does not exist.
- `checks` has `sanity.schemaRules` for the declared rules, and one check for each custom validator. `deferred: 'skip'` leaves the custom validators out: they are `notChecked`, and `status` does not cover them.
- `schemaVersion` changes with the rules, and with the code that runs them. Pass it in the request to fail when other rules are deployed.
- The schema module has to export every type it uses. Types that plugins add are not in it.

## Cancellation

```ts
const controller = new AbortController()
const pending = validateDocument({document, schema, client, signal: controller.signal})
controller.abort() // `pending` rejects with the abort reason.
```

Custom validators receive `context.signal`; pass it to external work. Requests through
`context.getClient()` inherit it automatically. `getDocumentExists` also receives the signal;
work that does not support cancellation may keep running after validation rejects.

## Migrating from `sanity`

Add `@sanity/validation` as a direct dependency. For existing workspace-based calls:

```ts
import {validateDocumentWithWorkspace} from '@sanity/validation'

const markers = await validateDocumentWithWorkspace({document, workspace})
```

This deprecated helper returns only markers and cannot report completeness. Its options type is
`ValidateDocumentWorkspaceOptions`. Prefer `validateDocument({document, schema, client})` for new code.

## Benchmarks

After building, run `pnpm --filter @sanity/validation bench`. Results: `.vitest/benchmarks/`.
