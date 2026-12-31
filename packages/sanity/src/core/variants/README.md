# Variants Tool Architecture

This document describes the current architecture of the Variants Studio tool, what functionality is already covered, and the main work that is still pending.

For how variant _document editing_ works through the document pair (target resolution, store guards, operation routing, publish-state UI), see [`EDITING.md`](./EDITING.md). For the underlying plan and per-workstream checklists, see [`EDITING_PLAN.md`](./EDITING_PLAN.md). For the user-facing guide (what variants are and how editors work with them), see [`USER_GUIDE.md`](./USER_GUIDE.md).

## Scope

The Variants tool is registered by `plugin/index.tsx` under the `sanity/variants` plugin name and is gated by `beta.variants.enabled`. The tool route is `/variants`, with detail pages mounted at `/variants/:variantId`.

Whether the plan includes variants is a second gate. The plugin's `VariantsStudioProvider` checks the `contentVariants` feature (`FEATURES.contentVariants`) and publishes the mode as a promise through `VariantsModePromiseContext`: `'default'`, `'upsell'` without the feature, `null` when the check failed. Read it with `use(useVariantsMode())`. As in releases, losing the feature only blocks creating: definitions that already exist stay listed, and their detail pages, edit and delete keep working. `VariantsOverview` suspends on the mode. When the dataset has no definitions, its table's empty state becomes `VariantsUpsellPanel` in upsell mode, or an unavailable notice when the mode is `null`.

Variant definitions are stored as system documents:

- Document type: `system.variant`
- ID path: `_.variants.*`
- Type shape: `SystemVariant` in `types.ts`

`_.variants.*` is the definitive system path for variant definition document IDs. Code should reference `VARIANT_DOCUMENTS_PATH` rather than hardcoding the literal so the path stays defined in a single place.

## Data Model

A variant document currently contains:

- `_id` and `_type`
- `conditions: VariantCondition[]`, each entry `{_key, _type, name, value}` (for example `{_key: 'k1', _type: 'condition', name: 'audience', value: 'loyal'}`). The Studio always writes `_type: 'condition'`, but items stored by other clients may lack it.
- `priority`, defaulting to `0`
- optional `metadata`, currently used for `title` and Portable Text `description`

The UI does not edit `conditions` directly. It keeps condition rows locally while the user is typing so duplicate keys, incomplete rows, and partial key edits do not lose values.

### Legacy object-shaped conditions

`conditions` used to be an object (`{audience: 'loyal', country: 'uk'}`), and Content Lake keeps returning that shape for definitions that have not been migrated yet. The Studio supports both shapes while the data is migrated:

- The store query returns `StoredSystemVariant`, whose `conditions` can be either shape. `normalizeStoredVariant` (`store/normalizeStoredVariant.ts`) converts legacy definitions into the array shape before they enter the store state, so everything that reads from `useAllVariants` only sees arrays. Content Lake validates `conditions`, so a definition already in the array shape is passed through as is.
- Legacy entries are keyed by their condition name (`_key: 'audience'`), so each refetch produces the same keys.
- `needsMigration` is `true` on definitions that arrived in the legacy shape and absent on the others. It is computed by the store and never written back: `EditableSystemVariant` does not include it.
- Create and edit always write the array shape, so saving the edit dialog also migrates a definition.
- While any definition needs migration, the overview replaces its create action with a caution-toned "Migrate documents" action (`tool/overview/MigrateVariantConditionsButton.tsx`) that explains why on hover and marks each row that needs migrating. The detail page shows a banner that migrates that definition alone (`tool/VariantConditionsMigrationBanner.tsx`). Both open a confirmation dialog first, and share `hooks/useMigrateVariantConditions.ts`.
- The migration itself (`migrateVariantConditions` in `store/createVariantOperationsStore.ts`) sends one `sanity.action.variant.definition.edit` action per definition in a single request, so either every definition is migrated or none is. Each action replaces `conditions` with the array and is guarded by `ifRevisionId`. The items are sent without `_key`, so Content Lake generates the keys instead of storing the name-derived ones the store uses. The store's `VARIANTS_MIGRATED` action clears `needsMigration` right away; the listener's refetch then confirms the new shape.

## Store And Operations

Read state lives in `store/createVariantsStore.ts`.

- The store is lazily initialized on first subscription.
- It uses `listenQueryOnGlobalListener` to fetch all variants, and refetch them when the global listener store (`useGlobalListenerStore`) reports a change to a variant definition, so it opens no listener of its own.
- The state is shared through `useVariantsStore` and consumed by `useAllVariants`.
- The query filters by `VARIANT_DOCUMENT_TYPE` and `VARIANT_DOCUMENTS_PATH`.

Write operations live in `store/createVariantOperationsStore.ts` and go through the actions API (see `ACTIONS.md`).

- `createVariant` issues a `sanity.action.variant.definition.create` action.
- `updateVariant` issues a `sanity.action.variant.definition.edit` action that sets `conditions`, `priority`, and optional `metadata` (unsetting `metadata` when absent).
- `deleteVariant` issues a `sanity.action.variant.definition.delete` action.
- `migrateVariantConditions` rewrites legacy object-shaped `conditions` to the array shape with `sanity.action.variant.definition.edit` actions (see [Legacy object-shaped conditions](#legacy-object-shaped-conditions)).

The action payloads are typed locally through the temporary `SanityClientWithVariantsActions` wrapper in `store/variantsClient.ts`. That wrapper exists only until `@sanity/client` exports these variant definition action types.

## Routing

`tool/VariantsTool.tsx` switches between overview and detail based on `router.state.variantId`.

Route helpers live in `tool/util.ts`:

- `getVariantId` strips the document path for readable URLs.
- `decodeVariantIdFromRoute` turns a short URL segment back into the full document ID.

The overview links to short URLs such as `/variants/loyal-customers`, not full IDs such as `/variants/_.variants.loyal-customers`.

## Overview Page

`tool/overview/VariantsOverview.tsx` renders the main variants table.

Covered behavior:

- Loading, error, and empty states.
- Search by title, ID suffix, condition keys, and condition values.
- Table rows that navigate to the detail route.
- Create variant button.
- Row actions menu with `Edit variant`, `Duplicate variant` and `Delete variant`.

The table uses the shared releases table component so the row layout, sorting, and virtualization match other Studio tooling.

## Create And Edit Dialogs

Create and edit share the same dialog shell and form:

- `components/dialog/VariantDialog.tsx` owns submit state, validation display, save button state, and error toasts.
- `CreateVariantDialog.tsx` provides default variant values and calls `createVariant`.
- `EditVariantDialog.tsx` converts an existing `SystemVariant` into `EditableSystemVariant` and calls `updateVariant`.
- `DuplicateVariantDialog.tsx` prefills the form from an existing variant (`util/getDuplicatedVariant.ts`: a new id, the title "title (duplicated)", everything else copied) and calls `createVariant`. See [Duplicating a variant](#duplicating-a-variant).
- `VariantForm.tsx` owns title, description, and condition row editing.

The detail page intentionally uses a read-only summary plus an edit dialog instead of inline editing. Inline title/description editing was considered, but the dialog approach is simpler while the feature is still evolving and lets create/edit share the same validation behavior.

## Duplicating a variant

Both the overview row menu and the detail `⋯` menu offer `Duplicate variant definition`, through `hooks/useVariantDuplicateAction.ts`. Duplicating creates a definition, so it is gated like the create button: upsell mode opens the upsell dialog, a failed feature check shows an error toast. The hook reads the mode with `use(useVariantsMode())`, so tests that render either menu provide `VariantsModePromiseContext`.

The duplicate starts with the original's conditions, so the uniqueness validation (`util/uniquenessValidation.ts`) blocks it until they differ. On a valid submit, `DuplicateVariantDialog` asks whether to copy the original's documents (`DuplicateVariantDocumentsDialog.tsx`) when the original has any, and creates only the definition otherwise. The documents dialog is rendered as a child of `VariantDialog` so it is a child layer: as siblings, both dialogs would count as the top layer, and a click inside the documents dialog would close the form.

Copying documents:

- `documents/getVariantDocumentDuplicationPlan.ts` decides what is copied, from the `useVariantDocuments` results. Drafts are copied as drafts; published versions are copied as drafts too, unless the document also has a draft version in the variant (then only the draft is copied) or its type is `liveEdit` (then it is copied as published). Release versions are copied into the same release. Versions in a scheduled release (or a scheduled draft, which holds one document) and versions marked to unpublish are returned as `skipped` and listed in the dialog.
- `documents/duplicateVariantDocuments.ts` sends one `sanity.action.document.variant.create` action per copied version (`baseId` is the original version) in a single `client.action([...])` call, so either every document is copied or none is. The actions are built by `buildCreateVariantDocumentAction`, which `createVariantScopedDocument` uses too.
- The definition is created first, with its own action, because the variant must exist before documents can be created in it. When the document transaction fails, the duplicate exists without documents: the dialog still navigates to it and shows an error toast.
- Before navigating, the dialog waits (with a timeout) until the variants store lists the duplicate. The store only refetches once the global listener reports the new definition, and the detail page renders its not-found state for an id the store does not hold yet; duplicating from a detail page would otherwise flash it.

## Condition Row UX

`VariantForm` keeps an array of condition rows:

```ts
interface ConditionRow {
  id: string
  key: string
  value: string
}
```

This row state is an important part of the form architecture. The persisted conditions must be complete and unique, which rows being edited are not:

- two rows can hold the same key while the user is typing
- incomplete rows cannot be represented safely
- partial key edits can move or lose values

A row's `id` is the `_key` of the condition it was loaded from (a new row gets a random key), so a condition keeps its `_key` when its key or value changes. The form only serializes rows back to `variant.conditions` when every row has both a key and value and there are no duplicate keys.

Covered behavior:

- title is required
- at least one complete condition is required
- add-condition is disabled until the current row is complete
- duplicate keys show an inline error
- the remove button is disabled for a single empty row
- partial key editing remains safe

## Condition Autocomplete

When a variant type's `conditions` is **not** set, condition key/value autocomplete is data-driven. We do not maintain a separate list of allowed keys or values. Types are configured on `beta.variants.types`. Omitting `types` uses a single freeform `variant` type.

`components/dialog/conditionSuggestions.ts` derives suggestions from existing variants:

- key suggestions are the unique keys already used in other variant conditions
- value suggestions are scoped to the selected key
- values for unrelated keys are not suggested
- suggestions are filtered case-insensitively
- free-text keys and values are still allowed

`ConditionAutocompleteInput.tsx` wraps `@sanity/ui` `Autocomplete`.

Important behavior:

- selecting a suggestion is handled through `onChange`
- free-text typing is handled through `onQueryChange`
- `onQueryChange(null)` means the autocomplete query closed and should not clear the row
- while the input is focused, the wrapper avoids forcing the current row value back into `Autocomplete.value`, because doing so closes the suggestion popover while typing

The autocomplete is a consistency aid, not a schema constraint. Users can still introduce new condition patterns when needed.

## Configured conditions picker

When a type's `conditions` is set (a static array or a function that may return a promise), the form switches to an exclusive dropdown picker for that type. The function receives `projectId`, `dataset`, `getClient`, and the type key, and is resolved when a surface needs the list, not during studio boot. Condition keys must be unique across types.

- each row is two select-like `MenuButton`s (`ConditionMenuButton`): the key, then its value
- menu rows follow the workspace switcher (`MenuItem` with icon, title, and description as subtitle); the current choice is checked
- the trigger stays one line in every state and only takes the selected look while its menu is open, so picking never shifts the form
- the value dropdown is disabled until a key is chosen; switching keys resets the value
- already-used keys are omitted from later rows
- while the list loads, the rows render disabled with a spinner instead of a skeleton, so the ready state lands in place
- existing conditions that are not in the list stay visible in a critical tone, are marked as errors, and block save
- a load failure shows an error and retry; the form does not fall back to free-text
- an empty static list, or a static list where every entry is dropped as invalid, shows a configuration error without retry — not a picker with no options
- overview rows, detail condition rows, and navbar menu items show the same mismatch error after the list is ready

`useVariantConditions` reads the resolved config from the workspace. Invalid keys and values are dropped by `normalizeVariantConditions` so the picker never offers them.

## Detail Page

`tool/detail/VariantDetail.tsx` renders the current detail surface.

Covered behavior:

- loading and not-found states
- back navigation
- read-only title, description, and condition summary
- edit dialog
- documents table wired to display variant documents
- footer with creation status and a detail-specific actions menu

The detail actions menu is separate from the overview row menu. This is intentional because the two menus are expected to diverge as the detail page gains more actions.

## Documents Table

`tool/detail/VariantDocumentsTable.tsx` lists documents that belong to a variant.

Data flow:

- `useVariantDocuments(variantId)` fetches a flat list of variant-scoped document versions.
- `groupVariantDocumentsByGroup()` optionally groups that flat list into one row per document group
- the table renders bundle chips, type, preview, and edited columns using the shared releases table component

To revert to one row per document version, pass the flat `useVariantDocuments()` results directly to the table and switch `rowId` from `groupId` to `document._id`.

## Header and action rail

The footer pattern was replaced by the shared detail-spine header (matches the release detail
page): `VariantActionRail.tsx` holds the right-side action rail and overflow `⋯` menu
(`VariantMenuButton.tsx`); the created status moved into the `DetailPropertiesPanel` alongside the
other detail metadata.

Covered behavior:

- created status in the details properties panel
- right-side action rail
- detail-specific menu button
- delete action navigates back to the overview after success

Deleting a variant definition is validated server-side: `sanity.action.variant.definition.delete` fails while documents still reference the definition, and when the user lacks permission (see `ACTIONS.md`). In the Studio, both the overview row menu and the detail menu share `hooks/useVariantDeleteAction.ts`, which disables the delete action while the variant's document count is unknown or greater than zero, or while a dry run of the delete (`store/useVariantPermissions.ts`, mirroring the releases permission guard) reports missing permission, and asks for confirmation before deleting. If the server still refuses, the error toast reuses the same "contains documents" / "no permission" copy.

## Telemetry

Studio usage of variants is measured with telemetry events defined in `__telemetry__/variants.telemetry.ts` (plus the inventory, release detail link and publish events listed under "Content Variants" in `docs/TELEMETRY.md`). Each "from where" dimension is a required `location` prop or option on the shared piece that logs it: `CreateVariantDialog`, `EditVariantDialog`, `useVariantDeleteAction`, `useVariantDocumentOperations().createVariantDocument` and `useCopyToDrafts`. `useScheduleDraftOperations().deleteScheduledDraft` logs `Variant Version Created` with a fixed `delete_scheduled_draft_dialog`, since `DeleteScheduledDraftDialog` is its only variant caller. A new call site picks a value from the `location` vocabulary in `docs/TELEMETRY.md`.

## Test Coverage

Focused unit/integration coverage lives under `packages/sanity/src/core/variants`.

Covered areas include:

- variants store query/listen behavior
- create/update/delete operations
- ID generation
- invalid variant detection
- overview table behavior and routing
- create/edit dialog validation and submit behavior
- duplicate flow: prefilled form, document duplication plan, single-transaction document copy, and the documents dialog
- condition row validation and partial-edit regressions
- condition suggestion helpers
- conditions config reduction, normalization, mapped dropdown-picker form flow, and condition mismatch errors
- detail page rendering, edit dialog, footer, and detail duplicate and delete menu

Focused command:

```sh
pnpm vitest run --project=sanity packages/sanity/src/core/variants/
```

E2E coverage lives in `e2e/tests/variants/`, with shared seeding and cleanup helpers in `e2e/helpers/variants.ts`.

`variantTool.spec.ts` covers the Variants tool:

- happy-path create flow
- required title and complete condition validation
- duplicate condition keys
- partial key editing
- autocomplete suggestions from existing variants
- delete flow from the overview
- cleanup by title prefix

`variantEditing.spec.ts` covers an editor's path through a document's variants:

- the detail page's targeting sentences, priority line and documents table
- opening a document from that table with the variant selected
- the missing-draft banner, with the form read-only and Publish disabled
- creating the missing variant through the banner and the inventory's Create variant form
- editing and publishing a variant draft, and comparing it with Default, without changing Default
- deleting variant versions from the inventory

Useful e2e type check:

```sh
pnpm exec tsc --project e2e/tsconfig.json --noEmit
```

The focused browser e2e command is:

```sh
pnpm test:e2e -- --project=chromium e2e/tests/variants/variantTool.spec.ts
```

Local browser execution has previously hit `EMFILE: too many open files, watch` before launching the browser. The spec has been authored and typechecked, but should be run in an environment without that watcher limit.

## Pending Work

- Drop the local `SanityClientWithVariantsActions` typing wrapper once `@sanity/client` exports the variant definition action types.
- Expand the detail-specific actions menu independently from the overview row menu.
- Reassess whether inline detail editing is needed after the dialog-based edit flow has been used.
