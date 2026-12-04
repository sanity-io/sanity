# Studio v6 to v7 export changes

Generated from `v6-v7-export-changes.json` by `pnpm --filter @repo/test-dts-exports generate:v6-v7-export-changes`. Do not edit by hand.

Every export of a `sanity` entry on v6 (`origin/main`) that v7 (`origin/next-major`) moves, removes, or keeps with another release tag. A moved export keeps its name unless its line names the new one. The JSON also has the `@deprecated` text v6 ships for each export and the module that declares it on v6.

Runtime exports and type-only exports are listed in separate parts. A name that is both a value and a type, such as a class or an enum, is a runtime export.

| Part              | Moved | Removed | Kept, with another release tag | Total |
| ----------------- | ----- | ------- | ------------------------------ | ----- |
| Runtime exports   | 475   | 241     | 46                             | 762   |
| Type-only exports | 122   | 109     | 72                             | 303   |

## Runtime exports

| Fate                           | Count |
| ------------------------------ | ----- |
| Moved                          | 475   |
| Removed                        | 241   |
| Kept, with another release tag | 46    |
| Total                          | 762   |

### `sanity`

#### Moved (396)

- `ActiveWorkspaceMatcher` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ArrayOfObjectOptionsInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ArrayOfOptionsInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ArrayOfPrimitiveOptionsInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `AutoCollapseMenu` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `BetaBadge` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `BlockImagePreview` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `BlockPreview` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `BooleanInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `CONNECTING` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `CONTENT_RELEASES_TIME_ZONE_SCOPE` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `CapabilityGate` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ChangeBreadcrumb` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ChangeConnectorRoot` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ChangeFieldWrapper` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ChangeIndicator` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ChangeIndicatorsTracker` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ChangeList` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ChangeResolver` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ChangeTitleSegment` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ChangesError` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `Chip` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `CircularProgress` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `CollapseMenu` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `CollapseMenuButton` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ColorSchemeLocalStorageProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ColorSchemeProvider` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `CommandList` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `CompactPreview` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ConcreteRuleClass` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ConfigErrorGate` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ConfigPropertyError` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ConfigResolutionError` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ContextMenuButton` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `CorsOriginErrorScreen` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `CreateReferenceButton` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `CrossDatasetReferenceInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `CrossDatasetReferencePreview` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DEFAULT_ANNOTATIONS` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DEFAULT_BLOCK_STYLES` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DEFAULT_DECORATORS` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DEFAULT_LIST_TYPES` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DEFAULT_MAX_RECURSION_DEPTH` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DEFAULT_STUDIO_CLIENT_OPTIONS` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `DEFAULT_VARIANT_TYPE_KEY` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DRAFTS_FOLDER` (runtime): import from `@sanity/client/csm`. Import `{DRAFTS_FOLDER}` from `@sanity/client/csm` instead of `sanity`.
- `DateInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `Delay` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DiagnosticsReport` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DiffCard` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DiffErrorBoundary` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DiffFromTo` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DiffInspectWrapper` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DiffString` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DiffStringSegment` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DiffTooltip` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DocumentGroupInventory` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DocumentGroupInventoryFeedbackAction` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DocumentPreviewPresence` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DocumentVersionIcons` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DocumentVersionsStatus` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `DocumentVersionsStatusIndicator` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `EmailInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ErrorActions` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ErrorMessage` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `Event` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `EventsProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FallbackDiff` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FeedbackDialog` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FieldActionMenu` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FieldActionsProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FieldActionsResolver` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FieldChange` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FieldPresence` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FieldPresenceInner` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FieldPresenceWithOverlay` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `Filters` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormCallbacksProvider` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormCell` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormContainer` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormField` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormFieldHeaderText` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormFieldSet` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormFieldStatus` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormFieldValidationStatus` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormInput` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormRow` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FormValueProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FromTo` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `FromToArrow` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `GetFormValueProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `GroupChange` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `InlineCode` (runtime): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{InlineCode}` from `sanity/i18n` instead of `sanity`.
- `InlinePreview` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `InsufficientPermissionsMessage` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `LoadingBlock` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `LocaleProviderBase` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `MEDIA_LIBRARY_ASSET_ASPECT_TYPE_NAME` (runtime): import from `@sanity/types`. Import `{MEDIA_LIBRARY_ASSET_ASPECT_TYPE_NAME}` from `@sanity/types` instead of `sanity`.
- `MemberField` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `MemberFieldError` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `MemberFieldSet` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `MemberItemError` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `NumberInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ObjectInputMember` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ObjectInputMembers` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ObjectMembers` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `PerspectiveProvider` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `PopoverDialog` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `PortalBoundaryProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `PresenceOverlay` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `PresenceScope` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `Preview` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `PreviewCard` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `PreviewLoader` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `RELEASES_STUDIO_CLIENT_OPTIONS` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `ReferenceAutocomplete` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ReferenceInputOptionsProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ReferenceInputPreviewCard` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `RelativeTime` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ReleaseAvatar` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ReleaseAvatarIcon` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `ReleaseTitle` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `ReleasesNav` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `RequestErrorDialog` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `Resizable` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `RevertChangesButton` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `RevertChangesConfirmDialog` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SANITY_PATCH_TYPE` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SanityDefaultPreview` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SchemaError` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`, which has it on v6 too: import from there. Import `{SchemaError}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
- `SearchButton` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SearchDialog` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SearchHeader` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SearchPopover` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SearchProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SearchResultItemPreview` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SelectInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SingleDocReleaseProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `StudioAnnouncementsCard` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `StudioAnnouncementsDialog` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `StudioDiagnosticsBridge` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `StudioFeedbackDialog` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `StudioFeedbackProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `StudioLayoutComponent` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `StudioToolMenu` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `TagsArrayInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `TelephoneInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `TemplatePreview` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `TextInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `TextWithTone` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `TooltipOfDisabled` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `TransformPatches` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `Translate` (runtime): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{Translate}` from `sanity/i18n` instead of `sanity`.
- `UniversalArrayInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `UpdateReadOnlyPlugin` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `UpsellDescriptionSerializer` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `UpsellDialogDismissed` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `UpsellDialogLearnMoreCtaClicked` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `UpsellDialogUpgradeCtaClicked` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `UpsellDialogViewed` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `UrlInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `UserColorManagerProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `VARIANTS_STUDIO_CLIENT_OPTIONS` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `VERSION_FOLDER` (runtime): import from `@sanity/client/csm`. Import `{VERSION_FOLDER}` from `@sanity/client/csm` instead of `sanity`.
- `ValueError` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `VersionChip` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `VersionInlineBadge` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `VirtualizerScrollInstanceProvider` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `VisibleWorkspacesProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `WorkspaceLoader` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `WorkspacesProvider` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `_isCustomDocumentTypeDefinition` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `_isSanityDocumentTypeDefinition` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `_isType` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `asLoadable` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `catchWithCount` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `checkoutPair` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `classifyConfigError` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `classifyRequestError` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `collate` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `compileFieldPath` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `connectionState` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createBufferedDocument` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createConnectionStatusStore` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createDefaultIcon` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`, which has it on v6 too: import from there. Import `{createDefaultIcon}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
- `createDocumentPreviewStore` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createDocumentStore` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createGrantsStore` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createHistoryStore` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createHookFromObservableFactory` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `createMockAuthStore` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createObservableBufferedDocument` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createPatchChannel` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createPresenceStore` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createProjectStore` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createRequestErrorChannel` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createSanityMediaLibraryFileSource` (runtime): v7 keeps it only on `sanity/media-library`, which has it on v6 too: import from there. Import `{createSanityMediaLibraryFileSource}` from `sanity/media-library` instead of `sanity`.
- `createSanityMediaLibraryImageSource` (runtime): v7 keeps it only on `sanity/media-library`, which has it on v6 too: import from there. Import `{createSanityMediaLibraryImageSource}` from `sanity/media-library` instead of `sanity`.
- `createSearch` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `createUserColorManager` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createUserStore` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `createWorkspaceFromConfig` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `decodePath` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `defaultLocale` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `defaultRenderField` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `defaultRenderInput` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `defaultTemplateForType` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `defaultTemplatesForSchema` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `defineLocaleResourceBundle` (runtime): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{defineLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
- `defineLocalesResources` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `defineSearchMachine` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `deriveDocumentSyncState` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `documentFieldActionsReducer` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `editState` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `emitOperation` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `emptyValuesByType` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `encodePath` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `encodeVariantLinkParam` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `escapeField` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `evaluateWorkspaceHidden` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `fieldNeedsEscape` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `filterVariantsForSearch` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `findIndex` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `flattenConfig` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `formatRelativeLocale` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `formatRelativeLocalePublishDate` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `fromMutationPatches` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `generateStudioManifest` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`, which has it on v6 too: import from there. Import `{generateStudioManifest}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
- `getAnnotationAtPath` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getAnnotationColor` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getApiErrorCode` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getCalendarLabels` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getCreatableVariantTarget` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getDefaultVariant` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `getDocumentIdForCanvasLink` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getDocumentPairPermissions` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getDocumentValuePermissions` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getDocumentVersionType` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getDocumentVersionVariantId` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getErrorMessage` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getIdPair` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `getInitialValueStream` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getItemKey` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getItemKeySegment` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getNamelessWorkspaceIdentifier` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getPairListener` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getPairTarget` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getPreviewPaths` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getPreviewStateObservable` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getPreviewValueWithFallback` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getProjectGrants` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getProviderTitle` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getReleaseDocumentIdFromReleaseId` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getReleaseIdFromReleaseDocumentId` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `getReleaseTone` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getSchemaTypeTitle` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getSearchableTypes` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getSelectedVariant` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getTargetDocument` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getTargetScopeId` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getTargetSiblings` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getTemplatePermissions` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getValueAtPath` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getValueError` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getVariantPublishedSibling` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getVariantTitle` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `getVariantType` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `getWorkspaceIdentifier` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `grantsPermissionOn` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `idMatchesPerspective` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `initialDocumentFieldActions` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isAgentBundleName` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isArray` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isAuthStore` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isBuilder` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isCardinalityOneRelease` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `isClientRequestError` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isCookielessCompatibleLoginMethod` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isCreateDocumentVersionEvent` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isCreateIfNotExistsMutation` (runtime): import from `@sanity/types`. Import `{isCreateIfNotExistsMutation}` from `@sanity/types` instead of `sanity`.
- `isCreateLiveDocumentEvent` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isCreateMutation` (runtime): import from `@sanity/types`. Import `{isCreateMutation}` from `@sanity/types` instead of `sanity`.
- `isCreateOrReplaceMutation` (runtime): import from `@sanity/types`. Import `{isCreateOrReplaceMutation}` from `@sanity/types` instead of `sanity`.
- `isCreateSquashedMutation` (runtime): import from `@sanity/types`. Import `{isCreateSquashedMutation}` from `@sanity/types` instead of `sanity`.
- `isDefaultVariant` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isDeleteDocumentGroupEvent` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isDeleteDocumentVersionEvent` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isDeleteMutation` (runtime): import from `@sanity/types`. Import `{isDeleteMutation}` from `@sanity/types` instead of `sanity`.
- `isDocumentInSelectedVariant` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isDocumentLimitError` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isDraftPerspective` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isEditDocumentVersionEvent` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isEmptyObject` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isFieldChange` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isGoingToUnpublish` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isIndexSegment` (runtime): import from `@sanity/types`. Import `{isIndexSegment}` from `@sanity/types` instead of `sanity`.
- `isIndexTuple` (runtime): import from `@sanity/types`. Import `{isIndexTuple}` from `@sanity/types` instead of `sanity`.
- `isKeySegment` (runtime): import from `@sanity/types`. Import `{isKeySegment}` from `@sanity/types` instead of `sanity`.
- `isKeyedObject` (runtime): import from `@sanity/types`. Import `{isKeyedObject}` from `@sanity/types` instead of `sanity`.
- `isPatchMutation` (runtime): import from `@sanity/types`. Import `{isPatchMutation}` from `@sanity/types` instead of `sanity`.
- `isPublishDocumentVersionEvent` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isRecord` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `isReleasePerspective` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isScheduleDocumentVersionEvent` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isSearchStrategy` (runtime): import from `@sanity/types`. Import `{isSearchStrategy}` from `@sanity/types` instead of `sanity`.
- `isString` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isTimeoutError` (runtime): import from `@sanity/client`. Import `{isTimeoutError}` from `@sanity/client` instead of `sanity`.
- `isTitledListValue` (runtime): import from `@sanity/types`. Import `{isTitledListValue}` from `@sanity/types` instead of `sanity`.
- `isUnpublishDocumentEvent` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isUnscheduleDocumentVersionEvent` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isUpdateLiveDocumentEvent` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `isValidationError` (runtime): import from `@sanity/types`. Import `{isValidationError}` from `@sanity/types` instead of `sanity`.
- `isValidationErrorMarker` (runtime): import from `@sanity/types`. Import `{isValidationErrorMarker}` from `@sanity/types` instead of `sanity`.
- `isValidationInfo` (runtime): import from `@sanity/types`. Import `{isValidationInfo}` from `@sanity/types` instead of `sanity`.
- `isValidationInfoMarker` (runtime): import from `@sanity/types`. Import `{isValidationInfoMarker}` from `@sanity/types` instead of `sanity`.
- `isValidationWarning` (runtime): import from `@sanity/types`. Import `{isValidationWarning}` from `@sanity/types` instead of `sanity`.
- `isValidationWarningMarker` (runtime): import from `@sanity/types`. Import `{isValidationWarningMarker}` from `@sanity/types` instead of `sanity`.
- `listenQuery` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `operationEvents` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `parseStudioDiagnostics` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `pathsAreEqual` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `prefixPath` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `prepareConfig` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `prepareForPreview` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `prepareTemplates` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `resolveConditionalProperty` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `resolveConfig` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`, which has it on v6 too: import from there. Import `{resolveConfig}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
- `resolveInitialValue` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `resolveInitialValueForType` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `searchStrategies` (runtime): import from `@sanity/types`. Import `{searchStrategies}` from `@sanity/types` instead of `sanity`.
- `setAtPath` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `sliceString` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `sortReleases` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `toMutationPatches` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `truncateString` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `usEnglishLocale` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useActiveReleases` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `useActiveWorkspace` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `useAnnotationColor` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useColorSchemeInternalValue` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useColorSchemeSetValue` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useConditionalToast` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useConnectionState` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useCurrentLocale` (runtime): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{useCurrentLocale}` from `sanity/i18n` instead of `sanity`.
- `useDiffAnnotationColor` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useDocumentForm` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useDocumentOperation` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useDocumentOperationEvent` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useDocumentPairPermissions` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useDocumentPresence` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useDocumentPreviewValues` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useDocumentSyncState` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useDocumentValuePermissions` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useDocumentValues` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useEditState` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useEventsStore` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useFeatureEnabled` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useFieldActions` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useFormCallbacks` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useFormState` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useGetI18nText` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useHistoryStore` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useI18nText` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useInitialValue` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useInitialValueResolverContext` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `useLoadable` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useLocale` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `usePauseToEditScheduledDraft` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `usePortalBoundary` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useProject` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useProjectStore` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useReferenceInputOptions` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useRelativeTime` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `useResolveInitialValueForType` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useScheduledDraftsEnabled` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `useSetPerspective` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `useStudioUrl` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useSyncState` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useTemplatePermissions` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `useTimeZone` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `useTranslation` (runtime): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{useTranslation}` from `sanity/i18n` instead of `sanity`.
- `useUnique` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useUnstableObserveDocument` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useUser` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useUserColor` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useUserColorManager` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `useUserStore` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useValidationStatus` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useValuePreview` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useVariantDocumentOperations` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useVersionRelease` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `useWorkspaces` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `useZIndex` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `validateBasePaths` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `validation` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.

#### Removed (223)

- `AddonDatasetProvider` (runtime): Removed in v7.
- `ArrayOfObjectsInputMember` (runtime): Removed in v7.
- `ArrayOfObjectsInputMembers` (runtime): Removed in v7.
- `COMMENTS_INSPECTOR_NAME` (runtime): Removed in v7.
- `ColorSchemeCustomProvider` (runtime): Removed in v7.
- `CommentDeleteDialog` (runtime): Removed in v7.
- `CommentDisabledIcon` (runtime): Removed in v7.
- `CommentInlineHighlightSpan` (runtime): Removed in v7.
- `CommentInput` (runtime): Removed in v7.
- `CommentsAuthoringPathProvider` (runtime): Removed in v7.
- `CommentsEnabledProvider` (runtime): Removed in v7. Studio sets up comments for every document and task itself, and this is internal to Studio now. To turn comments off for a document type, use the `document.comments.enabled` config option. `comments: {legacy: true}` still selects the legacy comments inside the studio.
- `CommentsEnabledProviderV2` (runtime): Removed in v7, together with `CommentsEnabledProvider`: Comments API is the default, and Studio sets up comments for every document and task itself, so both are internal to Studio now. To turn comments off for a document type, use the `document.comments.enabled` config option. `comments: {legacy: true}` still selects the legacy comments inside the studio.
- `CommentsIntentProvider` (runtime): Removed in v7.
- `CommentsList` (runtime): Removed in v7.
- `CommentsProvider` (runtime): Removed in v7. Studio sets up comments for every document and task itself, and this is internal to Studio now. `comments: {legacy: true}` still selects the legacy comments inside the studio.
- `CommentsProviderV2` (runtime): Removed in v7, together with `CommentsProvider`: Comments API is the default, and Studio sets up comments for every document and task itself, so both are internal to Studio now. `comments: {legacy: true}` still selects the legacy comments inside the studio.
- `CommentsSelectedPathProvider` (runtime): Removed in v7.
- `DashboardLink` (runtime): Removed in v7.
- `DivergencesProvider` (runtime): Removed in v7.
- `DocumentStatus` (runtime): Removed in v7. Use DocumentVersionsStatus instead.
- `DocumentStatusIndicator` (runtime): Removed in v7. Use `DocumentVersionsStatusIndicator` instead.
- `EMPTY_ARRAY` (runtime): Removed in v7.
- `EMPTY_OBJECT` (runtime): Removed in v7.
- `EditScheduleForm` (runtime): Removed in v7.
- `FeedbackContext` (runtime): Removed in v7.
- `GetHookCollectionState` (runtime): Removed in v7. This was internal document-action plumbing with no public replacement.
- `HoveredFieldProvider` (runtime): Removed in v7.
- `ImperativeToast` (runtime): Removed in v7.
- `IsLastPaneProvider` (runtime): Removed in v7.
- `LATEST` (runtime): Removed in v7.
- `LISTENER_PAUSE_GRACE_PERIOD` (runtime): Removed in v7.
- `LegacyLayerProvider` (runtime): Removed in v7.
- `LiveManifestRegisterProvider` (runtime): Removed in v7.
- `LocaleProvider` (runtime): Removed in v7.
- `MetaInfo` (runtime): Removed in v7.
- `NoChanges` (runtime): Removed in v7.
- `PUBLISHED` (runtime): Removed in v7.
- `ParseErrorsProvider` (runtime): Removed in v7.
- `RELEASES_INTENT` (runtime): Removed in v7.
- `RESOLVE_INITIAL_VALUE_TIMEOUT_MS` (runtime): Removed in v7.
- `ResourceCacheProvider` (runtime): Removed in v7.
- `ScheduleAction` (runtime): Removed in v7: legacy scheduled publishing is no longer part of Studio. It is the `@sanity/scheduled-publishing` plugin now. Install it and import `{ScheduleAction}` from `@sanity/scheduled-publishing`.
- `ScheduledBadge` (runtime): Removed in v7: legacy scheduled publishing is no longer part of Studio. It is the `@sanity/scheduled-publishing` plugin now. Install it and import `{ScheduledBadge}` from `@sanity/scheduled-publishing`.
- `SchedulesContext` (runtime): Removed in v7.
- `ScrollContainer` (runtime): Removed in v7.
- `SourceProvider` (runtime): Removed in v7.
- `TIMELINE_ITEM_I18N_KEY_MAPPING` (runtime): Removed in v7.
- `Timeline` (runtime): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `TimelineController` (runtime): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `WithReferringDocuments` (runtime): Removed in v7. Use `useReferringDocuments` from `sanity` instead (pass `[]` as the second argument to keep the old full-document shape).
- `WorkspaceProvider` (runtime): Removed in v7.
- `ZIndexProvider` (runtime): Removed in v7.
- `_createAuthStore` (runtime): Removed in v7. Pass the same options on the workspace `auth` config key directly instead of wrapping them in `createAuthStore()`.
- `buildCommentRangeDecorations` (runtime): Removed in v7.
- `buildLegacyTheme` (runtime): Removed in v7. Build custom studio themes with `buildTheme` from `@sanity/themer` (or `buildTheme` from `@sanity/ui/theme`) and pass the result to the workspace `theme` config key.
- `buildRangeDecorationSelectionsFromComments` (runtime): Removed in v7.
- `buildTextSelectionFromFragment` (runtime): Removed in v7.
- `createAuthStore` (runtime): Removed in v7. Pass the same options on the workspace `auth` config key directly instead of wrapping them in `createAuthStore()`.
- `createConfig` (runtime): Removed in v7. Use `defineConfig` instead: `export default defineConfig({…})`.
- `createDraftFrom` (runtime): Removed in v7.
- `createKeyValueStore` (runtime): Removed in v7.
- `createPlugin` (runtime): Removed in v7. Use `definePlugin` instead: `export const myPlugin = definePlugin((options) => ({…}))`.
- `createPublishedFrom` (runtime): Removed in v7.
- `createSWR` (runtime): Removed in v7.
- `createSourceFromConfig` (runtime): Removed in v7.
- `defaultRenderAnnotation` (runtime): Removed in v7.
- `defaultRenderBlock` (runtime): Removed in v7.
- `defaultRenderInlineBlock` (runtime): Removed in v7.
- `defaultRenderItem` (runtime): Removed in v7.
- `defaultRenderPreview` (runtime): Removed in v7.
- `defaultTheme` (runtime): Removed in v7.
- `getConfigContextFromSource` (runtime): Removed in v7.
- `getDiffAtPath` (runtime): Removed in v7.
- `getExpandOperations` (runtime): Removed in v7.
- `getVersionInlineBadge` (runtime): Removed in v7.
- `globalScope` (runtime): Removed in v7.
- `hasCommentMessageValue` (runtime): Removed in v7.
- `isAddedItemDiff` (runtime): Removed in v7.
- `isCardinalityOnePerspective` (runtime): Removed in v7.
- `isDraft` (runtime): Removed in v7.
- `isGroupChange` (runtime): Removed in v7.
- `isInvalidSessionError` (runtime): Removed in v7.
- `isNetworkError` (runtime): Removed in v7.
- `isNewDocument` (runtime): Removed in v7.
- `isNonNullable` (runtime): Removed in v7.
- `isNonSelectableTerminalEvent` (runtime): Removed in v7.
- `isPausedCardinalityOneRelease` (runtime): Removed in v7.
- `isPerspectiveRaw` (runtime): Removed in v7.
- `isPerspectiveWriteable` (runtime): Removed in v7.
- `isPublishedPerspective` (runtime): Removed in v7.
- `isReleaseDocument` (runtime): Removed in v7.
- `isReleaseScheduledOrScheduling` (runtime): Removed in v7.
- `isRemovedItemDiff` (runtime): Removed in v7.
- `isSystemBundle` (runtime): Removed in v7.
- `isSystemBundleName` (runtime): Removed in v7.
- `isTextSelectionComment` (runtime): Removed in v7.
- `isTruthy` (runtime): Removed in v7.
- `isUnauthorizedError` (runtime): Removed in v7.
- `isUnchangedDiff` (runtime): Removed in v7.
- `isValidAnnouncementAudience` (runtime): Removed in v7.
- `isValidAnnouncementRole` (runtime): Removed in v7.
- `isVariantId` (runtime): Removed in v7.
- `joinPath` (runtime): Removed in v7.
- `listenerGate` (runtime): Removed in v7.
- `matchWorkspace` (runtime): Removed in v7.
- `measureFirstEmission` (runtime): Removed in v7.
- `measureFirstMatch` (runtime): Removed in v7.
- `mergeParseErrors` (runtime): Removed in v7.
- `newDraftFrom` (runtime): Removed in v7.
- `noop` (runtime): Removed in v7.
- `normalizeIndexSegment` (runtime): Removed in v7.
- `normalizeIndexTupleSegment` (runtime): Removed in v7.
- `normalizeKeySegment` (runtime): Removed in v7.
- `normalizePathSegment` (runtime): Removed in v7.
- `onRetry` (runtime): Removed in v7.
- `operatorDefinitions` (runtime): Removed in v7.
- `parseRetryAfter` (runtime): Removed in v7.
- `passthroughErrorHandler` (runtime): Removed in v7.
- `pauseWhileDocumentHidden` (runtime): Removed in v7.
- `reconnectListener` (runtime): Removed in v7.
- `remoteSnapshots` (runtime): Removed in v7.
- `removeDupes` (runtime): Removed in v7.
- `removeMissingReferences` (runtime): Removed in v7.
- `resolveDiffComponent` (runtime): Removed in v7.
- `resolveInitialObjectValue` (runtime): Removed in v7.
- `resolveSchemaTypes` (runtime): Removed in v7.
- `retryTransientFetch` (runtime): Removed in v7.
- `selectUpstreamVersion` (runtime): Removed in v7.
- `serializeError` (runtime): Removed in v7.
- `snapshotPair` (runtime): Removed in v7.
- `supportsTouch` (runtime): Removed in v7.
- `uncaughtErrorHandler` (runtime): Removed in v7.
- `unstable_useObserveDocument` (runtime): Removed in v7.
- `unstable_useValuePreview` (runtime): Removed in v7.
- `uploadSchema` (runtime): Removed in v7.
- `useAgentVersionDisplay` (runtime): Removed in v7.
- `useAllReleases` (runtime): Removed in v7.
- `useAllVariants` (runtime): Removed in v7.
- `useArchivedReleases` (runtime): Removed in v7.
- `useCanvasNavigate` (runtime): Removed in v7.
- `useChangeIndicatorsReportedValues` (runtime): Removed in v7.
- `useChangeIndicatorsReporter` (runtime): Removed in v7.
- `useColorScheme` (runtime): Removed in v7.
- `useColorSchemeOptions` (runtime): Removed in v7.
- `useComlinkStore` (runtime): Removed in v7.
- `useComments` (runtime): Removed in v7. `comments: {legacy: true}` still selects the legacy comments UI inside the studio.
- `useCommentsEnabled` (runtime): Removed in v7. Studio sets up comments for every document and task itself, and this is internal to Studio now. To turn comments off for a document type, use the `document.comments.enabled` config option. `comments: {legacy: true}` still selects the legacy comments inside the studio.
- `useCommentsEnabledV2` (runtime): Removed in v7, together with `useCommentsEnabled`: Comments API is the default, and Studio sets up comments for every document and task itself, so both are internal to Studio now. To turn comments off for a document type, use the `document.comments.enabled` config option. `comments: {legacy: true}` still selects the legacy comments inside the studio.
- `useCommentsMode` (runtime): Removed in v7. Studio sets up comments for every document and task itself, and this is internal to Studio now. `comments: {legacy: true}` still selects the legacy comments inside the studio.
- `useCommentsModeV2` (runtime): Removed in v7, together with `useCommentsMode`: Comments API is the default, and Studio sets up comments for every document and task itself, so both are internal to Studio now. `comments: {legacy: true}` still selects the legacy comments inside the studio.
- `useCommentsSelectedPath` (runtime): Removed in v7.
- `useCommentsTelemetry` (runtime): Removed in v7.
- `useConfigContextFromSource` (runtime): Removed in v7.
- `useConnectionStatusStore` (runtime): Removed in v7.
- `useCopyErrorDetails` (runtime): Removed in v7.
- `useCreatableVariantInitialValue` (runtime): Removed in v7.
- `useDidUpdate` (runtime): Removed in v7.
- `useDivergenceNavigator` (runtime): Removed in v7.
- `useDocumentChange` (runtime): Removed in v7.
- `useDocumentDivergences` (runtime): Removed in v7.
- `useDocumentIdStack` (runtime): Removed in v7.
- `useDocumentLimitsUpsellContext` (runtime): Removed in v7.
- `useDocumentPairPermissionsFromHookFactory` (runtime): Removed in v7.
- `useDocumentType` (runtime): Removed in v7.
- `useDocumentVersionInfo` (runtime): Removed in v7. Use {@link useDocumentVersions} instead.
- `useDocumentVersionTitle` (runtime): Removed in v7.
- `useEnhancedObjectDialog` (runtime): Removed in v7.
- `useEvents` (runtime): Removed in v7.
- `useExcludedPerspective` (runtime): Removed in v7.
- `useFeedback` (runtime): Removed in v7.
- `useFilteredReleases` (runtime): Removed in v7.
- `useFormatRelativeLocalePublishDate` (runtime): Removed in v7.
- `useGlobalCopyPasteElementHandler` (runtime): Removed in v7.
- `useGlobalPresence` (runtime): Removed in v7.
- `useHoveredField` (runtime): Removed in v7.
- `useInStudioFeedback` (runtime): Removed in v7.
- `useIsReleaseActive` (runtime): Removed in v7.
- `useKeyValueStore` (runtime): Removed in v7.
- `useManageFavorite` (runtime): Removed in v7.
- `useMiddlewareComponents` (runtime): Removed in v7.
- `useNavigateToCanvasDoc` (runtime): Removed in v7.
- `useOnScroll` (runtime): Removed in v7.
- `useParseErrorForPath` (runtime): Removed in v7.
- `useParseErrors` (runtime): Removed in v7.
- `usePausedScheduledDraft` (runtime): Removed in v7.
- `usePreviewCard` (runtime): Removed in v7.
- `useProjectDatasets` (runtime): Removed in v7.
- `useReconnectingToast` (runtime): Removed in v7.
- `useReleasesIds` (runtime): Removed in v7.
- `useReleasesToolAvailable` (runtime): Removed in v7.
- `useRenderingContextStore` (runtime): Removed in v7.
- `useReportParseError` (runtime): Removed in v7.
- `useResourceCache` (runtime): Removed in v7.
- `useRetryCountdown` (runtime): Removed in v7.
- `useReviewChanges` (runtime): Removed in v7.
- `useRovingFocus` (runtime): Removed in v7.
- `useScheduledDraftDocument` (runtime): Removed in v7.
- `useSearchMachine` (runtime): Removed in v7.
- `useSearchMaxFieldDepth` (runtime): Removed in v7.
- `useSearchState` (runtime): Removed in v7.
- `useSetVariant` (runtime): Removed in v7.
- `useShallowUnique` (runtime): Removed in v7.
- `useSingleDocRelease` (runtime): Removed in v7.
- `useSource` (runtime): Removed in v7.
- `useStudioFeedbackTags` (runtime): Removed in v7.
- `useTargetDocumentState` (runtime): Removed in v7.
- `useTargetScopeId` (runtime): Removed in v7.
- `useTelemetryConsent` (runtime): Removed in v7.
- `useTemplatePermissionsFromHookFactory` (runtime): Removed in v7.
- `useThrottledCallback` (runtime): Removed in v7.
- `useTimeAgo` (runtime): Removed in v7.
- `useTimelineSelector` (runtime): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `useTimelineStore` (runtime): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `useTrackerStore` (runtime): Removed in v7.
- `useTrackerStoreReporter` (runtime): Removed in v7.
- `useVersionOperations` (runtime): Removed in v7.
- `useVirtualizerScrollInstance` (runtime): Removed in v7.
- `useVisibleWorkspaces` (runtime): Removed in v7.
- `useWorkspaceLoader` (runtime): Removed in v7.
- `validateNames` (runtime): Removed in v7.
- `validateStructureNodeId` (runtime): Removed in v7.
- `validateWorkspaces` (runtime): Removed in v7.
- `visitDiff` (runtime): Removed in v7.

#### Kept, with another release tag (25)

- `CopyPasteProvider` (runtime): `@beta` on v6, `@public` on v7.
- `PatchEvent` (runtime): `@beta` on v6, `@public` on v7.
- `SANITY_VERSION` (runtime): `@beta` on v6, `@public` on v7.
- `dec` (runtime): `@beta` on v6, `@public` on v7.
- `defineDocumentFieldAction` (runtime): `@internal` on v6, `@beta` on v7.
- `diffMatchPatch` (runtime): `@beta` on v6, `@public` on v7.
- `inc` (runtime): `@beta` on v6, `@public` on v7.
- `insert` (runtime): `@beta` on v6, `@public` on v7.
- `isArrayOfBlocksInputProps` (runtime): `@beta` on v6, `@public` on v7.
- `isArrayOfObjectsInputProps` (runtime): `@beta` on v6, `@public` on v7.
- `isArrayOfPrimitivesInputProps` (runtime): `@beta` on v6, `@public` on v7.
- `isBooleanInputProps` (runtime): `@beta` on v6, `@public` on v7.
- `isDev` (runtime): `@internal` on v6, `@beta` on v7.
- `isNumberInputProps` (runtime): `@beta` on v6, `@public` on v7.
- `isObjectInputProps` (runtime): `@beta` on v6, `@public` on v7.
- `isObjectItemProps` (runtime): `@beta` on v6, `@public` on v7.
- `isProd` (runtime): `@internal` on v6, `@beta` on v7.
- `isStringInputProps` (runtime): `@beta` on v6, `@public` on v7.
- `renderStudio` (runtime): `@internal` on v6, `@public` on v7.
- `set` (runtime): `@beta` on v6, `@public` on v7.
- `setIfMissing` (runtime): `@beta` on v6, `@public` on v7.
- `unset` (runtime): `@beta` on v6, `@public` on v7.
- `useCopyPaste` (runtime): `@beta` on v6, `@public` on v7.
- `useGrantsStore` (runtime): `@beta` on v6, `@public` on v7.
- `useTools` (runtime): `@beta` on v6, `@public` on v7.

### `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`

#### Kept, with another release tag (13)

- `TransformPatches` (runtime): `@beta` on v6, `@internal` on v7.
- `isCreateLiveDocumentEvent` (runtime): `@beta` on v6, `@internal` on v7.
- `isDeleteDocumentGroupEvent` (runtime): `@beta` on v6, `@internal` on v7.
- `isDeleteDocumentVersionEvent` (runtime): `@beta` on v6, `@internal` on v7.
- `isEditDocumentVersionEvent` (runtime): `@beta` on v6, `@internal` on v7.
- `isPublishDocumentVersionEvent` (runtime): `@beta` on v6, `@internal` on v7.
- `isScheduleDocumentVersionEvent` (runtime): `@beta` on v6, `@internal` on v7.
- `isUnpublishDocumentEvent` (runtime): `@beta` on v6, `@internal` on v7.
- `isUnscheduleDocumentVersionEvent` (runtime): `@beta` on v6, `@internal` on v7.
- `isUpdateLiveDocumentEvent` (runtime): `@beta` on v6, `@internal` on v7.
- `useHistoryStore` (runtime): `@beta` on v6, `@internal` on v7.
- `useProjectStore` (runtime): `@beta` on v6, `@internal` on v7.
- `useUserStore` (runtime): `@beta` on v6, `@internal` on v7.

### `sanity/_singletons`

#### Removed (8)

- `DocumentActionPropsContext` (runtime): no v7 tombstone.
- `HasUsedScheduledPublishingPromiseContext` (runtime): no v7 tombstone.
- `SchedulePublishUpsellContext` (runtime): no v7 tombstone.
- `ScheduledPublishingEnabledContext` (runtime): no v7 tombstone.
- `ScheduledPublishingModePromiseContext` (runtime): no v7 tombstone.
- `SchedulesContext` (runtime): no v7 tombstone. v6 says: Studio v7 removes this.
- `SourceContext` (runtime): no v7 tombstone.
- `ValidationContext` (runtime): no v7 tombstone.

#### Kept, with another release tag (1)

- `RouterContext` (runtime): `@internal` on v6, `@beta` on v7.

### `sanity/_unstable-embedded`

#### Removed (1)

- `SourceProvider` (runtime): no v7 tombstone.

#### Kept, with another release tag (7)

- `CopyPasteProvider` (runtime): `@beta` on v6, `@public` on v7.
- `FormInput` (runtime): `@internal` on v6, `@beta` on v7.
- `PatchEvent` (runtime): `@beta` on v6, `@public` on v7.
- `TransformPatches` (runtime): `@beta` on v6, `@internal` on v7.
- `set` (runtime): `@beta` on v6, `@public` on v7.
- `setIfMissing` (runtime): `@beta` on v6, `@public` on v7.
- `unset` (runtime): `@beta` on v6, `@public` on v7.

### `sanity/desk`

#### Moved (46)

- `ComponentBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ComponentViewBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ConfirmDeleteDialog` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `DEFAULT_INTENT_HANDLER` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `DeskToolProvider` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import `StructureToolProvider` from there.
- `DocumentBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentInspectorHeader` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `DocumentListBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentListItemBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentListPane` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `DocumentPane` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `DocumentPaneProvider` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `DocumentTypeListBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `FormViewBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `GenericListBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `GenericViewBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `HELP_URL` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `InitialValueTemplateItemBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ListBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ListItemBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `MenuItemBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `MenuItemGroupBuilder` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PaneLayout` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `SerializeError` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `component` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `createStructureBuilder` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `defaultInitialValueTemplateItems` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `defaultIntentChecker` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `deskTool` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import `structureTool` from there.
- `documentFromEditor` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `documentFromEditorWithInitialValue` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `form` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `getOrderingMenuItem` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `getOrderingMenuItemsForSchemaType` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `getTypeNamesFromFilter` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `isDocumentListItem` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `maybeSerializeInitialValueTemplateItem` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `maybeSerializeMenuItem` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `maybeSerializeMenuItemGroup` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `maybeSerializeView` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `menuItemsFromInitialValueTemplateItems` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `shallowIntentChecker` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `structureLocaleNamespace` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `useDeskTool` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import `useStructureTool` from there.
- `useDocumentPane` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there.
- `usePaneRouter` (runtime): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.

#### Removed (1)

- `useDocumentTitle` (runtime): no v7 tombstone. v6 says: Studio v7 removes `sanity/desk` and this export.

### `sanity/router`

#### Moved (2)

- `decodeJsonParams` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/router`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.
- `encodeJsonParams` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/router`, which has it on v6 too: import from there. This export is `@internal` and can change or disappear in any release.

#### Removed (5)

- `RouterContext` (runtime): Removed in v7.
- `STICKY_PARAMS` (runtime): Removed in v7.
- `WithRouter` (runtime): Removed in v7. Use the `useRouter` hook from `sanity/router` instead: `const router = useRouter()`.
- `_createNode` (runtime): Removed in v7.
- `withRouter` (runtime): Removed in v7. Use the `useRouter` hook from `sanity/router` instead: `const router = useRouter()`.

### `sanity/structure`

#### Moved (31)

- `ConfirmDeleteDialog` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `DEFAULT_INTENT_HANDLER` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `DocumentInspectorHeader` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `DocumentListPane` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `DocumentPane` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `DocumentPaneProvider` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `HELP_URL` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `ORDER_BY_IDS_PARAM_FIELD` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `Pane` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `PaneContent` (runtime): import from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `SerializeError` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `StructureToolProvider` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
- `component` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `createStructureBuilder` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `defaultInitialValueTemplateItems` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `defaultIntentChecker` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `documentFromEditor` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `documentFromEditorWithInitialValue` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `form` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `getOrderingMenuItem` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `getOrderingMenuItemsForSchemaType` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `getTypeNamesFromFilter` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `isDocumentListItem` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `maybeSerializeInitialValueTemplateItem` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `maybeSerializeMenuItem` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `maybeSerializeMenuItemGroup` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `maybeSerializeView` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `menuItemsFromInitialValueTemplateItems` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `shallowIntentChecker` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `useDocumentPane` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
- `useStructureTool` (runtime): v7 keeps it only on `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`, which has it on v6 too: import from there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.

#### Removed (3)

- `PaneRouterContext` (runtime): Removed in v7.
- `useDocumentTitle` (runtime): Removed in v7.
- `usePaneOptions` (runtime): Removed in v7.

## Type-only exports

| Fate                           | Count |
| ------------------------------ | ----- |
| Moved                          | 122   |
| Removed                        | 109   |
| Kept, with another release tag | 72    |
| Total                          | 303   |

### `sanity`

#### Moved (18)

- `ImplicitLocaleResourceBundle` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{ImplicitLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
- `Locale` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{Locale}` from `sanity/i18n` instead of `sanity`.
- `LocaleConfigContext` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{LocaleConfigContext}` from `sanity/i18n` instead of `sanity`.
- `LocaleNestedResource` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{LocaleNestedResource}` from `sanity/i18n` instead of `sanity`.
- `LocalePluginOptions` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{LocalePluginOptions}` from `sanity/i18n` instead of `sanity`.
- `LocaleResourceBundle` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{LocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
- `LocaleResourceKey` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{LocaleResourceKey}` from `sanity/i18n` instead of `sanity`.
- `LocaleResourceRecord` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{LocaleResourceRecord}` from `sanity/i18n` instead of `sanity`.
- `LocaleSource` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{LocaleSource}` from `sanity/i18n` instead of `sanity`.
- `LocaleWeekInfo` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{LocaleWeekInfo}` from `sanity/i18n` instead of `sanity`.
- `LocalesBundlesOption` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{LocalesBundlesOption}` from `sanity/i18n` instead of `sanity`.
- `LocalesOption` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{LocalesOption}` from `sanity/i18n` instead of `sanity`.
- `StaticLocaleResourceBundle` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{StaticLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
- `TFunction` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{TFunction}` from `sanity/i18n` instead of `sanity`.
- `TranslateComponentMap` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{TranslateComponentMap}` from `sanity/i18n` instead of `sanity`.
- `TranslationProps` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{TranslationProps}` from `sanity/i18n` instead of `sanity`.
- `UseTranslationOptions` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{UseTranslationOptions}` from `sanity/i18n` instead of `sanity`.
- `UseTranslationResponse` (type): v7 keeps it only on `sanity/i18n`, which has it on v6 too: import from there. Import `{UseTranslationResponse}` from `sanity/i18n` instead of `sanity`.

#### Removed (101)

- `ArrayItemMetadata` (type): Removed in v7.
- `ArrayOfObjectsInputMembersProps` (type): Removed in v7.
- `ArrayOfObjectsMemberProps` (type): Removed in v7.
- `AuthStoreOptions` (type): Removed in v7 with `createAuthStore`. Pass the same options on the workspace `auth` config key.
- `AvailabilityReason` (type): Removed in v7.
- `Chunk` (type): Removed in v7.
- `ChunkType` (type): Removed in v7.
- `CombinedDocument` (type): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `CommentBaseCreatePayload` (type): Removed in v7.
- `CommentBaseCreatePayloadLegacy` (type): Removed in v7.
- `CommentContext` (type): Removed in v7.
- `CommentContextLegacy` (type): Removed in v7.
- `CommentCreatePayload` (type): Removed in v7.
- `CommentCreatePayloadLegacy` (type): Removed in v7.
- `CommentDocument` (type): Removed in v7.
- `CommentDocumentLegacy` (type): Removed in v7.
- `CommentFieldCreatePayload` (type): Removed in v7.
- `CommentFieldCreatePayloadLegacy` (type): Removed in v7.
- `CommentInputHandle` (type): Removed in v7.
- `CommentInputProps` (type): Removed in v7.
- `CommentIntentGetter` (type): Removed in v7.
- `CommentListBreadcrumbs` (type): Removed in v7.
- `CommentListBreadcrumbsLegacy` (type): Removed in v7.
- `CommentMessage` (type): Removed in v7.
- `CommentMessageLegacy` (type): Removed in v7.
- `CommentOperations` (type): Removed in v7.
- `CommentOperationsLegacy` (type): Removed in v7.
- `CommentPath` (type): Removed in v7.
- `CommentPathLegacy` (type): Removed in v7.
- `CommentPostPayload` (type): Removed in v7.
- `CommentPostPayloadLegacy` (type): Removed in v7.
- `CommentReactionItem` (type): Removed in v7.
- `CommentReactionItemLegacy` (type): Removed in v7.
- `CommentReactionOption` (type): Removed in v7.
- `CommentReactionOptionLegacy` (type): Removed in v7.
- `CommentReactionShortNames` (type): Removed in v7.
- `CommentReactionShortNamesLegacy` (type): Removed in v7.
- `CommentStatus` (type): Removed in v7.
- `CommentStatusLegacy` (type): Removed in v7.
- `CommentTaskCreatePayload` (type): Removed in v7.
- `CommentTaskCreatePayloadLegacy` (type): Removed in v7.
- `CommentTextSelection` (type): Removed in v7.
- `CommentTextSelectionLegacy` (type): Removed in v7.
- `CommentThreadItem` (type): Removed in v7.
- `CommentThreadItemLegacy` (type): Removed in v7.
- `CommentUpdateOperationOptions` (type): Removed in v7.
- `CommentUpdateOperationOptionsLegacy` (type): Removed in v7.
- `CommentUpdatePayload` (type): Removed in v7.
- `CommentUpdatePayloadLegacy` (type): Removed in v7.
- `CommentsIntentProviderProps` (type): Removed in v7.
- `CommentsListBreadcrumbItem` (type): Removed in v7.
- `CommentsListBreadcrumbItemLegacy` (type): Removed in v7.
- `CommentsSelectedPath` (type): Removed in v7.
- `CommentsTextSelectionItem` (type): Removed in v7.
- `CommentsTextSelectionItemLegacy` (type): Removed in v7.
- `CommentsType` (type): Removed in v7.
- `CommentsTypeLegacy` (type): Removed in v7.
- `CommentsUIMode` (type): Removed in v7.
- `CommentsUIModeLegacy` (type): Removed in v7.
- `CommitFunction` (type): Removed in v7.
- `CreateAuthStoreOptions` (type): Removed in v7 with `createAuthStore`. Pass the same options on the workspace `auth` config key.
- `CrossDatasetReferenceFilterResolver` (type): Removed in v7.
- `CrossDatasetReferenceFilterSearchOptions` (type): Removed in v7.
- `DocumentRemoteMutationVersionEvent` (type): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `DraftsModelDocument` (type): Removed in v7, along with the document preview store's `unstable_observePathsDocumentPair` that returned it. To observe a document's draft and published values, combine `observeDocumentPairAvailability` and `observePaths` from `useDocumentPreviewStore()` (from `sanity`).
- `FieldCommentsProps` (type): Removed in v7.
- `FormBuilderComponentResolverContext` (type): Removed in v7.
- `FormFieldValidation` (type): Removed in v7.
- `FormFieldValidationError` (type): Removed in v7.
- `FormFieldValidationInfo` (type): Removed in v7.
- `FormFieldValidationWarning` (type): Removed in v7.
- `KeyValueStore` (type): Removed in v7.
- `KeyValueStoreValue` (type): Removed in v7.
- `LegacyThemeProps` (type): Removed in v7. Build custom studio themes with `buildTheme` from `@sanity/themer` (or `buildTheme` from `@sanity/ui/theme`) and pass the result to the workspace `theme` config key.
- `LegacyThemeTints` (type): Removed in v7. Build custom studio themes with `buildTheme` from `@sanity/themer` (or `buildTheme` from `@sanity/ui/theme`) and pass the result to the workspace `theme` config key.
- `Loadable` (type): Removed in v7.
- `LoadableLegacy` (type): Removed in v7.
- `Location` (type): Removed in v7.
- `ParsedTimeRef` (type): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `Position` (type): Removed in v7.
- `PresentUser` (type): Removed in v7.
- `ScheduledPublishingPluginOptions` (type): Removed in v7: legacy scheduled publishing is no longer part of Studio. It is the `@sanity/scheduled-publishing` plugin now. Install it and pass the options to `scheduledPublishing()` from `@sanity/scheduled-publishing` instead of the `scheduledPublishing` workspace option.
- `ScrollContextValue` (type): Removed in v7.
- `ScrollEventHandler` (type): Removed in v7.
- `SelectionState` (type): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `Size` (type): Removed in v7.
- `Source` (type): Removed in v7. Each workspace is a single source now: use `Workspace` from `sanity`, which has the same properties.
- `SourceClientOptions` (type): Renamed in v7. Use `WorkspaceClientOptions` from `sanity` instead.
- `SourceOptions` (type): Removed in v7. Its options are part of `WorkspaceOptions` from `sanity` now.
- `SourceProviderProps` (type): Removed in v7. Each workspace is a single source now: read it with `useWorkspace` from `sanity`.
- `TimeAgoOpts` (type): Removed in v7.
- `TimelineControllerOptions` (type): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `TimelineOptions` (type): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `TimelineState` (type): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `TimelineStore` (type): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`.
- `ToastParams` (type): Removed in v7.
- `Transaction` (type): Removed in v7. Document history always uses the events API: `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, so the studio's initial load is not slowed down, and its type `EventsStore` from `sanity`. `sanity/migrate` exports an unrelated `Transaction` for migrations.
- `UseFeedbackReturn` (type): Removed in v7.
- `UseInStudioFeedbackReturn` (type): Removed in v7.
- `ValidationLocaleResourceKeys` (type): Removed in v7.
- `WeakCrossDatasetReferenceValue` (type): Removed in v7.

#### Kept, with another release tag (57)

- `AuthProbeResult` (type): `@internal` on v6, `@alpha` on v7.
- `BaseFeedbackTags` (type): `@internal` on v6, `@alpha` on v7.
- `BaseOptions` (type): `@beta` on v6, `@public` on v7.
- `CollatedHit` (type): `@internal` on v6, `@alpha` on v7.
- `ConnectedStatus` (type): `@internal` on v6, `@alpha` on v7.
- `ConnectingStatus` (type): `@internal` on v6, `@alpha` on v7.
- `CopyOptions` (type): `@beta` on v6, `@public` on v7.
- `CopyPasteContextType` (type): `@beta` on v6, `@public` on v7.
- `CrossDatasetReferenceInputProps` (type): `@beta` on v6, `@public` on v7.
- `Diff` (type): `@internal` on v6, `@alpha` on v7.
- `DiffProps` (type): `@internal` on v6, `@alpha` on v7.
- `DocumentFormNode` (type): `@internal` on v6, `@alpha` on v7.
- `DocumentLayoutProps` (type): `@internal` on v6, `@alpha` on v7.
- `DocumentMeta` (type): `@beta` on v6, `@public` on v7.
- `DocumentPresence` (type): `@internal` on v6, `@alpha` on v7.
- `DocumentValuePermission` (type): `@beta` on v6, `@public` on v7.
- `DynamicFeedbackTags` (type): `@internal` on v6, `@alpha` on v7.
- `EditorChange` (type): `@beta` on v6, `@public` on v7.
- `ErrorStatus` (type): `@internal` on v6, `@alpha` on v7.
- `EventsStore` (type): `@internal` on v6, `@alpha` on v7.
- `FeedbackPayload` (type): `@internal` on v6, `@alpha` on v7.
- `FormCallbacksValue` (type): `@internal` on v6, `@alpha` on v7.
- `FormDecPatch` (type): `@beta` on v6, `@public` on v7.
- `FormDiffMatchPatch` (type): `@beta` on v6, `@public` on v7.
- `FormIncPatch` (type): `@beta` on v6, `@public` on v7.
- `FormInsertPatch` (type): `@beta` on v6, `@public` on v7.
- `FormInsertPatchPosition` (type): `@beta` on v6, `@public` on v7.
- `FormPatch` (type): `@beta` on v6, `@public` on v7.
- `FormPatchBase` (type): `@beta` on v6, `@public` on v7.
- `FormPatchJSONValue` (type): `@beta` on v6, `@public` on v7.
- `FormPatchOrigin` (type): `@beta` on v6, `@public` on v7.
- `FormSetIfMissingPatch` (type): `@beta` on v6, `@public` on v7.
- `FormSetPatch` (type): `@beta` on v6, `@public` on v7.
- `FormUnsetPatch` (type): `@beta` on v6, `@public` on v7.
- `GrantsStore` (type): `@beta` on v6, `@public` on v7.
- `Id` (type): `@internal` on v6, `@alpha` on v7.
- `InsufficientPermissionsMessageProps` (type): `@internal` on v6, `@alpha` on v7.
- `InterpolationProp` (type): `@internal` on v6, `@alpha` on v7.
- `ListenQueryParams` (type): `@internal` on v6, `@alpha` on v7.
- `MemberFieldProps` (type): `@internal` on v6, `@alpha` on v7.
- `MutationEvent` (type): `@internal` on v6, `@alpha` on v7.
- `NavbarAction` (type): `@internal` on v6, `@alpha` on v7.
- `ObjectDiff` (type): `@internal` on v6, `@alpha` on v7.
- `PasteOptions` (type): `@beta` on v6, `@public` on v7.
- `PatchArg` (type): `@beta` on v6, `@public` on v7.
- `PermissionCheckResult` (type): `@beta` on v6, `@public` on v7.
- `PresenceLocation` (type): `@internal` on v6, `@alpha` on v7.
- `ProjectOrganizationData` (type): `@internal` on v6, `@beta` on v7.
- `RetryingStatus` (type): `@internal` on v6, `@alpha` on v7.
- `SanityClipboardItem` (type): `@beta` on v6, `@public` on v7.
- `SendFeedbackOptions` (type): `@internal` on v6, `@alpha` on v7.
- `StudioDiagnostics` (type): `@internal` on v6, `@alpha` on v7.
- `StudioManifest` (type): `@internal` on v6, `@alpha` on v7.
- `SystemVariant` (type): `@internal` on v6, `@beta` on v7.
- `TagValue` (type): `@internal` on v6, `@alpha` on v7.
- `UpsellDialogViewedInfo` (type): `@internal` on v6, `@alpha` on v7.
- `WorkspaceSummary` (type): `@internal` on v6, `@alpha` on v7.

### `sanity/_singletons`

#### Removed (1)

- `SchedulePublishUpsellContextValue` (type): no v7 tombstone.

### `sanity/_unstable-embedded`

#### Removed (2)

- `Source` (type): no v7 tombstone.
- `SourceClientOptions` (type): no v7 tombstone.

#### Kept, with another release tag (5)

- `FormPatch` (type): `@beta` on v6, `@public` on v7.
- `FormPatchJSONValue` (type): `@beta` on v6, `@public` on v7.
- `FormSetIfMissingPatch` (type): `@beta` on v6, `@public` on v7.
- `FormUnsetPatch` (type): `@beta` on v6, `@public` on v7.
- `PatchArg` (type): `@beta` on v6, `@public` on v7.

### `sanity/desk`

#### Moved (102)

- `BackLinkProps` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `BaseGenericList` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `BaseIntentParams` (type): v7 keeps it only on `sanity/router`, which has it on v6 too: import from there.
- `BaseResolvedPaneNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `BaseView` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `BuildableComponent` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `BuildableGenericList` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `BuildableList` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `Builder` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `Child` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ChildLinkProps` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ChildObservable` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ChildResolver` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ChildResolverOptions` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `Collection` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `CollectionBuilder` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `Component` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ComponentInput` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ComponentView` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ConfirmDeleteDialogProps` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `CustomComponentPaneNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DefaultDocumentNodeContext` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DefaultDocumentNodeResolver` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DeskToolContextValue` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import `StructureToolContextValue` from there.
- `DeskToolFeatures` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import `StructureToolFeatures` from there.
- `DeskToolMenuItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import `StructureToolMenuItem` from there.
- `DeskToolOptions` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import `StructureToolOptions` from there.
- `DeskToolPaneActionHandler` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import `StructureToolPaneActionHandler` from there.
- `DeskToolProviderProps` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import `StructureToolProviderProps` from there.
- `Divider` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentFieldMenuActionNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentList` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentListInput` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentListItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentListItemInput` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentListOptions` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentListPaneNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentListPaneProps` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentOptions` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentPaneNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentPaneProviderProps` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `DocumentTypeListInput` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `EditReferenceOptions` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `EditorNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `FormView` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `GenericList` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `GenericListInput` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `Intent` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `IntentChecker` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `IntentJsonParams` (type): v7 keeps it only on `sanity/router`, which has it on v6 too: import from there.
- `IntentParams` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ItemChild` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `List` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ListDisplayOptions` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ListInput` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ListItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ListItemChild` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ListItemDisplayOptions` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ListItemInput` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ListItemSerializeOptions` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ListPaneNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `MenuItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `MenuItemActionType` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `MenuItemGroup` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `MenuItemParamsType` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PaneListItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PaneListItemDivider` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PaneMenuItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PaneMenuItemGroup` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PaneNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PaneNodeResolver` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PaneRouterContextValue` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ParameterizedLinkProps` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PartialDocumentList` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PartialDocumentListItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PartialDocumentNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PartialListItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `PartialMenuItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ReferenceChildLinkProps` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `RouterPaneGroup` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `RouterPaneSibling` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `RouterPanes` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `Serializable` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `SerializablePaneNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `SerializeOptions` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `SerializePath` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `SortMenuItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `StructureBuilder` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `StructureBuilderOptions` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `StructureContext` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `StructureLocaleResourceKeys` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `StructureNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `StructureResolver` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `StructureResolverContext` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `UnresolvedPaneNode` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `UnserializedListItem` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `UnserializedListItemChild` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `UserComponent` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `UserViewComponent` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `View` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.
- `ViewBuilder` (type): v7 keeps it only on `sanity/structure`, which has it on v6 too: import from there.

#### Removed (1)

- `RouterPaneSiblingContext` (type): no v7 tombstone. v6 says: Studio v7 removes `sanity/desk` and this export.

### `sanity/presentation`

#### Removed (1)

- `PreviewUrlResolver` (type): Removed in v7 with the function form of the Presentation tool's `previewUrl` option. Pass `previewUrl` as a string or as an object with `initial` and `previewMode`.

### `sanity/router`

#### Removed (1)

- `WithRouterProps` (type): Removed in v7 with `withRouter` and `WithRouter`. Use the `useRouter` hook from `sanity/router` instead; its return value is typed as `RouterContextValue` from `sanity/router`.

### `sanity/structure`

#### Moved (2)

- `BaseIntentParams` (type): v7 keeps it only on `sanity/router`, which has it on v6 too: import from there. Import `{BaseIntentParams}` from `sanity/router` instead of `sanity/structure`.
- `IntentJsonParams` (type): v7 keeps it only on `sanity/router`, which has it on v6 too: import from there. Import `{IntentJsonParams}` from `sanity/router` instead of `sanity/structure`.

#### Removed (2)

- `RouterPaneSiblingContext` (type): Removed in v7.
- `UseDocumentTitle` (type): Removed in v7.

#### Kept, with another release tag (10)

- `Builder` (type): `@internal` on v6, `@alpha` on v7.
- `ConfirmDeleteDialogProps` (type): `@internal` on v6, `@alpha` on v7.
- `DocumentListPaneProps` (type): `@internal` on v6, `@alpha` on v7.
- `DocumentPaneNode` (type): `@internal` on v6, `@alpha` on v7.
- `IncomingReferencesOptions` (type): `@internal` on v6, `@beta` on v7.
- `SortMenuItem` (type): `@internal` on v6, `@alpha` on v7.
- `StructureToolContextValue` (type): `@internal` on v6, `@alpha` on v7.
- `StructureToolFeatures` (type): `@internal` on v6, `@alpha` on v7.
- `StructureToolPaneActionHandler` (type): `@internal` on v6, `@alpha` on v7.
- `StructureToolProviderProps` (type): `@internal` on v6, `@alpha` on v7.
