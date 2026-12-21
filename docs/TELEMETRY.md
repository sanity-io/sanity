# Sanity Studio Telemetry

This document describes how frontend tracking and event sending works in the Sanity Studio.

## Overview

Sanity Studio uses the `@sanity/telemetry` package to collect anonymized usage data and performance metrics. Events are batched, enriched with studio context, and sent to Sanity's intake API. All telemetry respects user consent and can be disabled.

## Architecture

```
StudioProvider
  └── StudioTelemetryProvider          # Creates batched store, enriches events with context
        └── TelemetryProvider            # React context from @sanity/telemetry/react
              └── PerformanceTelemetryTracker   # Core Web Vitals + legacy INP
                    └── [Studio children]        # Components use useTelemetry() hook
```

### Key Files

| File                                                                          | Purpose                                                                 |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `packages/sanity/src/core/studio/telemetry/StudioTelemetryProvider.tsx`       | Main provider - creates the batched store, enriches events with context |
| `packages/sanity/src/core/studio/telemetry/types.ts`                          | `TelemetryContext` interface definition                                 |
| `packages/sanity/src/core/studio/telemetry/PerformanceTelemetry.ts`           | Mounts Core Web Vitals and legacy INP tracking                          |
| `packages/sanity/src/core/studio/telemetry/useWebVitalsTelemetry.ts`          | Core Web Vitals via `web-vitals/attribution`                            |
| `packages/sanity/src/core/studio/telemetry/useMeasurePerformanceTelemetry.ts` | Legacy INP v1 tracking                                                  |
| `packages/sanity/src/core/studio/MaybeEnableErrorReporting.ts`                | Consent check for error reporting                                       |

## How Events Are Defined

Events are defined using `defineEvent()` from `@sanity/telemetry`. Each event has a name, version, description, and optional typed payload and sampling rate.

```typescript
import {defineEvent} from '@sanity/telemetry'

interface DocumentPublishedInfo {
  publishedImmediately: boolean
  previouslyPublished: boolean
}

export const DocumentPublished = defineEvent<DocumentPublishedInfo>({
  name: 'Document Published',
  version: 1,
  description: 'User clicked the "Publish" button in the document pane',
})
```

### Optional Sampling

Events can specify a `maxSampleRate` (in milliseconds) to throttle high-frequency metrics:

```typescript
export const PerformanceINPMeasuredV2 = defineEvent<INPMetricWithAttribution>({
  name: 'Performance INP Measured',
  version: 2,
  description: 'Interaction to Next Paint with attribution',
  maxSampleRate: 30_000, // At most once every 30 seconds
})
```

### Event Definition Convention

Event definitions live in `__telemetry__/` directories alongside the feature code that uses them:

```
src/
  core/
    comments/__telemetry__/comments.telemetry.ts
    canvas/__telemetry__/canvas.telemetry.ts
    releases/__telemetry__/releases.telemetry.ts
    tasks/__telemetry__/tasks.telemetry.ts
    form/__telemetry__/form.telemetry.ts
    studio/__telemetry__/performance.telemetry.ts
    ...
  document-editor/
    actions/documentActions/__telemetry__/documentActions.telemetry.ts
    header/__telemetry__/copyDocument.telemetry.ts
    inspectors/__telemetry__/documentHistory.telemetry.ts
    ...
  structure/
    panes/document/__telemetry__/documentPanes.telemetry.ts
    panes/documentList/__telemetry__/documentListSearch.telemetry.ts
    ...
```

## Standard property value sets

Some interactions happen on more than one UI surface or through more than one
trigger. Rather than baking that context into the event name (which fragments a
single action across many high-cardinality names), encode it as a property on a
generic event. For those properties to be aggregatable, the values must come
from a shared, low-cardinality vocabulary.

The value sets below are canonical. When instrumenting a new event, reuse an
existing value where one fits; only introduce a new value when no existing one
describes the surface or trigger, and coordinate additions with the Data /
Analytics team so downstream dbt models and Looker dashboards stay in sync.

**Owner:** Studio App team (`SAPP`), in coordination with Data / Analytics.

### `location`

The UI surface an interaction happened on.

| Value                           | Description                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------- |
| `document_pane`                 | The main document editor pane                                                          |
| `array_list`                    | An array-of-objects list field                                                         |
| `nested_object_dialog`          | A nested object edit dialog or popover (tree editing)                                  |
| `variants_overview`             | The Variants tool's list of variant definitions                                        |
| `variant_detail`                | A variant definition's detail page in the Variants tool                                |
| `navbar_menu`                   | A perspective menu in the studio navbar                                                |
| `document_group_inventory`      | The document group inventory beside the document pane                                  |
| `version_context_menu`          | The context menu of a version, on a version chip or an inventory row                   |
| `not_in_variant_banner`         | The document pane banner shown when a variant has no version yet                       |
| `schedule_draft_action`         | The schedule draft document action                                                     |
| `document_inspector`            | The document group inventory in the document inspector (Manage versions)               |
| `compare_versions_menu`         | The version picker of the compare versions view                                        |
| `navbar_label`                  | The current perspective's label in the studio navbar                                   |
| `releases_overview`             | The Releases tool's list of releases                                                   |
| `document_header`               | A version chip in the document header                                                  |
| `document_history`              | The document's history timeline                                                        |
| `duplicate_release_toast`       | The toast shown after a release is duplicated                                          |
| `revert_release_toast`          | The toast shown after a release is reverted                                            |
| `variant_dialog`                | The dialog that creates or edits a variant definition                                  |
| `delete_scheduled_draft_dialog` | The dialog that deletes a scheduled draft, optionally keeping its content as the draft |

### `position`

Where in a collection an object was created or edited. Pairs with
`location: "array_list"`.

| Value       | Description                                 |
| ----------- | ------------------------------------------- |
| `new`       | Created via the array's primary add control |
| `appended`  | Inserted after an existing item             |
| `prepended` | Inserted before an existing item            |
| `nested`    | An existing nested item opened for editing  |

### `path`

How a navigation or open interaction was triggered.

| Value               | Description                                                        |
| ------------------- | ------------------------------------------------------------------ |
| `breadcrumb`        | Via a breadcrumb control                                           |
| `close_button`      | Via a dialog close button                                          |
| `keyboard_shortcut` | Via a keyboard shortcut                                            |
| `status_line`       | Via the document footer status button                              |
| `change_indicator`  | Via the change bar beside an edited field                          |
| `pane_menu`         | Via a document pane menu item                                      |
| `url`               | Via a deep link, reload, or history navigation (no in-app control) |

The nested object editing events - `Nested Dialog Opened`, `Object Created`, `Object Edited`, `Object Removed`, `Editor Opened` and `Editor Closed` - also carry a `path`, holding a serialized document field path rather than a value from this table. Those paths include array item `_key` values, so they are high cardinality. Filter by event name before grouping on `path`.

### `context` (copy/paste only, not shared)

`Field Copied` and `Field Pasted` carry a `context` describing the trigger. It is deliberately outside the shared vocabulary above and its values are camelCase, not snake_case. Do not "align" `keyboardShortcut` with `path`'s `keyboard_shortcut`: the value is emitted verbatim from `source` on the public `CopyOptions` / `PasteOptions` types, so renaming it breaks both plugin callers and the continuity of the existing time series. Group `context` only within these two events.

| Value                 | Description                                                               |
| --------------------- | ------------------------------------------------------------------------- |
| `fieldAction`         | Via the field action menu                                                 |
| `documentFieldAction` | Via a document-level field action (not currently emitted from the studio) |
| `keyboardShortcut`    | Via Ctrl/Cmd+C or Ctrl/Cmd+V                                              |
| `arrayItem`           | Via an array item menu                                                    |
| `unknown`             | Fallback when the caller passed no source                                 |

## How Events Are Sent

### React Hook

Components log events using the `useTelemetry()` hook from `@sanity/telemetry/react`:

```typescript
import {useTelemetry} from '@sanity/telemetry/react'

import {DocumentPublished} from './__telemetry__/documentActions.telemetry'

function MyComponent() {
  const telemetry = useTelemetry()

  const handlePublish = () => {
    telemetry.log(DocumentPublished, {
      publishedImmediately: true,
      previouslyPublished: false,
    })
  }
}
```

### Feature-Specific Telemetry Hooks

For features with multiple events, a dedicated hook encapsulates the telemetry logic:

```typescript
// useCommentsTelemetry.ts
export function useCommentsTelemetry() {
  const telemetry = useTelemetry()

  return {
    linkCopied: () => telemetry.log(CommentLinkCopied),
    viewedFromLink: () => telemetry.log(CommentViewedFromLink),
    listViewChanged: () => telemetry.log(CommentListViewChanged),
  }
}
```

### Batching and Transport

Events are **not sent immediately**. They are collected in a batched store and flushed periodically:

| Setting                | Value                                              |
| ---------------------- | -------------------------------------------------- |
| Flush interval         | **30 seconds** (production)                        |
| Flush interval (debug) | **1 second**                                       |
| Session ID             | Created once per page load via `createSessionId()` |

**Two delivery methods:**

1. **HTTP POST** (primary) - `POST /intake/batch` via the Sanity client
2. **Beacon API** (page unload) - `navigator.sendBeacon()` to `/intake/batch` for reliable delivery when the page is closing

### Event Enrichment

Every event in a batch is enriched with a `TelemetryContext` object before sending:

```typescript
// Payload sent to /intake/batch
{
  projectId: "abc123",
  batch: [
    {
      // Original event data (name, version, data, timestamp, etc.)
      ...event,
      // Enrichment context
      context: {
        // Static (captured once)
        userAgent: "Mozilla/5.0...",
        screen: { density: 2, height: 1080, width: 1920, innerHeight: 900, innerWidth: 1600 },
        studioVersion: "5.18.0",
        reactVersion: "19.2.3",
        portableTextEditorVersion: "8.1.5",
        appSdkVersion: "3.3.0",
        environment: "production",
        connection: { effectiveType: "4g", downlink: 10, rtt: 50, saveData: false },

        // Dynamic (updated on navigation)
        orgId: "org_xyz",
        activeTool: "structure",
        workspaceCount: 2,
        activeWorkspace: "default",
        activeProjectId: "abc123",
        activeDataset: "production",
        pluginCount: 12,
        schemaTypeCount: 84,
      }
    }
  ]
}
```

The context is stored in a `useRef` so that dynamic values (workspace, tool, org) can update without re-creating the batched store.
Workspace, plugin, and schema type counts are derived from the already-resolved Studio configuration. Connection quality uses the browser Network Information API when available. None of these fields add Sanity API requests.

### Dependency versions

`portableTextEditorVersion` and `appSdkVersion` come from `@portabletext/editor` and `@sanity/sdk-react`'s own `package.json`. The `sanity` npm build leaves that JSON import external, which has two consequences for reading the data:

- A studio built from its own `node_modules` reports the versions it resolved. `sanity` declares both as semver ranges, so these can run ahead of the versions `sanity` was released against.
- An auto-updating studio reports the versions the CDN bundle was built against. That bundle inlines both manifests, so every studio on a given bundle reports the same pair regardless of what the project installed.

The published ESM therefore carries an `import ... with {type: 'json'}` statement. A studio embedded in another app needs a bundler that supports import attributes; the Sanity CLI's own build does.

## Consent

Telemetry is **consent-gated**. Before any events are sent, the studio checks the user's consent status:

```
GET /intake/telemetry-status
→ { status: "granted" | "denied" }
```

- If `"granted"`: events are sent normally
- If `"denied"`: events are silently dropped

This check happens once when the `StudioTelemetryProvider` mounts (via the `resolveConsent` option on the batched store).

A separate consent check exists for error reporting (`MaybeEnableErrorReporting`), using the same endpoint with a different tag (`telemetry-consent.error-reporting`).

## Debug Mode

Set the environment variable to log events to the console instead of sending them:

```
SANITY_STUDIO_DEBUG_TELEMETRY=true
```

In debug mode:

- Consent is auto-granted
- Flush interval drops to 1 second
- Events are logged to `console.log` with `[telemetry]` prefix
- No network requests are made
- Every session reports soft navigations (production samples 10%)

## Event Categories

### Performance (Core Web Vitals)

Tracked automatically via `web-vitals/attribution` library:

| Event                       | Metric                    | Version          |
| --------------------------- | ------------------------- | ---------------- |
| `Performance LCP Measured`  | Largest Contentful Paint  | v2               |
| `Performance FCP Measured`  | First Contentful Paint    | v2               |
| `Performance CLS Measured`  | Cumulative Layout Shift   | v2               |
| `Performance TTFB Measured` | Time to First Byte        | v2               |
| `Performance INP Measured`  | Interaction to Next Paint | v1 (legacy) + v2 |

`Performance Soft Navigation Measured` (v1) carries the LCP, FCP, INP and CLS of one soft navigation (a same-document URL change after a click), in Chromium only. It is sent for 10% of sessions, at most 200 times per session, once the next soft navigation has settled or the page hides. It carries `route` (tool and pane kind) and `change` (what the navigation changed), never the URL.

### Document Actions

| Event                                                 | When                                                         |
| ----------------------------------------------------- | ------------------------------------------------------------ |
| `Document Published`                                  | Publish button clicked (`isVariant` marks variant documents) |
| `Publish Button Clicked`                              | Publish operation stages (started/completed/failed)          |
| `Publish Button Becomes Disabled - Started/Completed` | Publish button state transitions                             |

### Document History and Changes

These events cover the history / review changes side pane. `Document History Inspector Opened` fires from an effect watching the inspector transition open, so it captures every entry point, including deep links and reloads that arrive with the pane already open (`path: 'url'`). `url` also covers any pane remount, such as switching perspective or release variant with the pane already open, since `DocumentPane` keys the provider on those. Treat `url` opens as views rather than intent, and filter them out when measuring engagement. There is no close event, so dwell time is not derivable.

| Event                                    | When                                            | Payload                                                       |
| ---------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------- |
| `Document History Inspector Opened`      | The pane transitions open                       | `{ tab: 'history' \| 'review', path }`                        |
| `Document History Inspector Tab Changed` | The active tab changes while the pane is open   | `{ tab, previousTab }`                                        |
| `Document Changes Reverted`              | A revert is confirmed in the review changes tab | `{ scope: 'all' \| 'group' \| 'field', changeCount: number }` |

`path` uses the shared [`path`](#path) vocabulary (`status_line`, `change_indicator`, `pane_menu`, `url`).

`Document Changes Reverted` counts confirmed reverts; opening the confirmation dialog logs nothing. `changeCount` is the flat count of field changes, so `all`, `group` and `field` measure at the same depth and compare directly. It runs ahead of the rows on screen, which collapse sibling changes into groups: a 20-block Portable Text edit is one row and 20 changes. One event covers one gesture, so the count will not reconcile against mutations - reverting a group issues a patch per field. Discard changes and release revert are separate events.

`Tab Changed` fires from the same effect, watching the resolved tab, so it covers every switch including the ones that bypass the tab list, such as the status line jumping to review while the pane is already open on history. The two events never overlap: an open seeds the previous tab from the entry point, so the tab shown on open is reported by `Opened` alone.

`Tab Changed` carries no attribution. Tab-list clicks, status-line jumps and change-indicator jumps are indistinguishable. Browser back and forward between `?changesInspectorTab=history` and `?changesInspectorTab=review` fires it too, inflating the count the way `url` inflates `Opened`.

### Releases

| Event                               | When                                                                                                                       |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `Version Document Added to Release` | Document added to a release                                                                                                |
| `Release Created/Deleted/Published` | Release lifecycle                                                                                                          |
| `Release Scheduled/Unscheduled`     | Release scheduling                                                                                                         |
| `Release Archived/Unarchived`       | Release archival                                                                                                           |
| `Release Reverted/Duplicated`       | Release management                                                                                                         |
| `Release Description Set`           | Release description usage - set at creation or edited in Studio (action, character count, contains-URL; never the content) |
| `Release Link/ID/Title Copied`      | Clipboard actions                                                                                                          |
| `Navigated to Releases Overview`    | Navigation                                                                                                                 |
| `Navigated to Scheduled Drafts`     | Navigation                                                                                                                 |
| `Release Detail Link Clicked`       | A link to a release's detail page is followed. Payload `{ location }`                                                      |

`Release Detail Link Clicked` carries where the link was: `navbar_menu` (the detail link beside a release in the navbar's releases menu), `navbar_label` (the current perspective's label), `releases_overview` (a release's title in the overview), `variant_detail` (a release chip in a variant definition's documents table), `document_inspector` or `document_header` (View release in the context menu of a version, in the inventory or on a version chip), `document_history` (a release published event in the history timeline), `duplicate_release_toast` or `revert_release_toast`. Only link clicks count; arriving on the page through a deep link or a reload logs nothing.

### Scheduled Drafts

Scheduled drafts (cardinality-one releases) emit their own events so their usage can be distinguished from content releases. Each is logged from `useScheduleDraftOperations` after its operation succeeds.

| Event                         | When                                        | Payload           |
| ----------------------------- | ------------------------------------------- | ----------------- |
| `Scheduled Draft Created`     | A draft is scheduled for publishing         | none              |
| `Scheduled Draft Rescheduled` | A scheduled draft's publish time is changed | `{ fromPaused }`  |
| `Scheduled Draft Cancelled`   | A scheduled draft is cancelled              | `{ keptAsDraft }` |

### Content Variants

Whether a workspace enables variants is the `variantsEnabled` field of `Workspace Features Observed`. The events below are logged after their action succeeds, so they count what was done in the Studio rather than what other API clients did. Definitions live in `core/variants/__telemetry__/variants.telemetry.ts` and `core/documentGroupInventory/__telemetry__/documentGroupInventory.telemetry.ts`; links to a release's detail page are `Release Detail Link Clicked` (see [Releases](#releases)). Publishing a variant document is `Document Published` with `isVariant: true`.

| Event                                       | When                                                                                     | Payload                                                                                                                                         |
| ------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `Variant Definition Created`                | A definition is created from the create dialog                                           | `{ location: 'variants_overview' \| 'navbar_menu', conditionCount }`                                                                            |
| `Variant Definition Edited`                 | A definition is saved from the edit dialog                                               | `{ location: 'variants_overview' \| 'variant_detail', titleChanged, descriptionChanged, conditionsChanged, priorityChanged }`                   |
| `Variant Definition Deleted`                | A definition is deleted                                                                  | `{ location: 'variants_overview' \| 'variant_detail' }`                                                                                         |
| `Variants Tool Filtered`                    | A filter in the Variants tool changes                                                    | `{ location: 'variants_overview' \| 'variant_detail', activeFilterCount }`                                                                      |
| `Variant Definition Opened`                 | A definition's detail page opens                                                         | none                                                                                                                                            |
| `Variant Definition Document Opened`        | A document is opened from a definition's documents table                                 | `{ bundle: 'published' \| 'drafts' \| 'release' }`                                                                                              |
| `Variant Version Created`                   | A version of a document is created in a variant                                          | `{ location, bundle: 'published' \| 'drafts' \| 'release', fromExistingVersion }`                                                               |
| `Document Group Inventory Version Selected` | A version's row is picked in the document group inventory                                | `{ location: 'document_inspector' \| 'compare_versions_menu', bundle: 'published' \| 'drafts' \| 'release' \| 'agent', isVariant }`             |
| `Document Group Inventory Version Created`  | A version is created from the inventory                                                  | `{ action: 'create_variant' \| 'add_to_release' \| 'copy_to_drafts', isVariant }`                                                               |
| `Variant Detail Link Clicked`               | A link to a definition's detail page is followed                                         | `{ location: 'navbar_menu' \| 'variants_overview' \| 'variant_dialog' }`                                                                        |
| `Variant Conditions Loaded`                 | The conditions of a variant type are loaded from `beta.variants.types.<type>.conditions` | `{ source: 'static' \| 'function', async, outcome: 'ready' \| 'error' \| 'timeout', durationMs, conditionCount, valueCount, usedSanityClient }` |

`Variant Version Created` carries one of `document_group_inventory`, `version_context_menu`, `not_in_variant_banner`, `schedule_draft_action` and `delete_scheduled_draft_dialog` as its `location`, or `document_pane` for any other control in the document pane, such as a custom form component. It is logged by `useVariantDocumentOperations`, which the Studio's create paths go through, by `useCopyToDrafts` when a version context menu copies a variant version to drafts, and by `useScheduleDraftOperations` when deleting a scheduled variant draft keeps its content as the variant draft (`delete_scheduled_draft_dialog`, `bundle: 'drafts'`). A variant version created from the inventory logs both it and `Document Group Inventory Version Created`. Typing into the drafts version of a published variant also creates a variant version, through the document store rather than the create action, and logs neither. Copying a variant version to drafts logs it with `location: 'version_context_menu'` and `bundle: 'drafts'`, also when the copy replaces an existing variant draft; from the inventory it also logs `Document Group Inventory Version Created` with `copy_to_drafts`.

`Variant Conditions Loaded` fires once per workspace and variant type when a variant surface first needs the conditions, and again on every retry of a callback that failed. A fixed list reports `source: 'static'`. A callback reports whether it returned a promise, how long it took and whether it called the `getClient` it is given. The hosts a callback requests are not reported, since they can identify a customer's own infrastructure.

`Variants Tool Filtered` reports the condition filters of the overview, and the bundle filter of a definition's documents table on the detail page, where `activeFilterCount` is `0` or `1`. Free-text search is not reported.

`Variant Detail Link Clicked` reports the detail link beside a variant in the navbar's variants menu (`navbar_menu`), a definition's title in the overview (`variants_overview`) and the link to an existing definition with the same title or conditions in the create and edit dialogs (`variant_dialog`). `Variant Definition Opened` counts every arrival on the detail page, links or not.

`Variant Definition Opened` fires when the detail page has resolved its definition, whatever led there, including deep links and reloads; a page for a definition that does not exist logs nothing. When `beta.reactActivityMode` keeps the tool mounted, revealing it again fires the event again.

`Document Published` fires when Publish is clicked, like for any document, so it counts publishes started rather than publishes that landed. For variants, `Publish Button Clicked` can stay at `started` even when the publish landed: publishing removes the variant draft, and the document pane can swap out the publish action while it resolves the new target. Variant versions in a content release are published with the release and never reach either event.

### Comments

| Event                       | When                             |
| --------------------------- | -------------------------------- |
| `Comment Link Copied`       | Comment link copied to clipboard |
| `Comment Viewed From Link`  | Comment opened via shared link   |
| `Comment List View Changed` | View mode toggled                |

### Tasks

| Event                             | When               |
| --------------------------------- | ------------------ |
| `Task Created/Duplicated/Removed` | Task lifecycle     |
| `Task Status Changed`             | Task state changes |
| `Task Link Copied/Opened`         | Task sharing       |

### Search

| Event                              | When                         |
| ---------------------------------- | ---------------------------- |
| `Recent Search Clicked`            | User clicks a recent search  |
| `Document List Load Time Measured` | Search performance (sampled) |

### Canvas

| Event                                | When                     |
| ------------------------------------ | ------------------------ |
| `Canvas Opened`                      | Canvas opened            |
| `Canvas Link CTA Clicked/Redirected` | Canvas link interactions |
| `Canvas Unlink CTA Clicked/Approved` | Canvas unlinking         |

### Form Interactions

| Event                                        | When               |
| -------------------------------------------- | ------------------ |
| `Portable Text Input Expanded/Collapsed`     | PTE editor state   |
| `Portable Text Invalid Value Ignore/Resolve` | PTE error handling |
| `Created Draft`                              | New draft creation |

### Divergences

A divergence session starts on the first `Inspected Divergence` event for a document and lasts while the document stays open with unresolved divergences. Each studio pane, browser tab, and device tracks its own session, so one user can hold parallel sessions for the same document. Both `Inspected Divergence` and `Acted On Divergence` carry the session id, so BigQuery can join the resolution funnel per session.

| Event                         | When                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Inspected Divergence`        | User views a divergence in a single node                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `Acted On Divergence`         | User resolves a divergence. Payload carries `action: 'take-upstream-value' \| 'mark-resolved'`                                                                                                                                                                                                                                                                                                                                                                    |
| `Workspace Features Observed` | Fires once per active workspace, re-emitting on workspace switch, with a low-cardinality snapshot of the resolved feature flags (releases, tasks, scheduled drafts/publishing, media library, canvas, variants, document group inventory, events API, announcements, drafts, partial indexing, direct uploads, search strategy, advanced version control). Values are read straight off the resolved workspace; an absent field means the studio default applies. |

### Other

- **Copy/Paste** - Document ID and URL copied
- **Upsell dialogs** - Free trial and feature upsell interactions
- **Studio announcements** - Announcement views and interactions
- **Request permission dialogs** - Permission request flows
- **Document out-of-sync** - Divergence and conflict events
- **Document pair loading** - Loading performance metrics
- **Listener latency** - Real-time listener performance
- **Nested object editing** - Tree-editing interactions
- **Draft live edit banner** - Banner interactions
- **Focus events** - Document panel focus tracking

## Adding a New Tracked Event

1. **Create the event definition** in a `__telemetry__/` directory alongside your feature:

   ```typescript
   // src/core/myFeature/__telemetry__/myFeature.telemetry.ts
   import {defineEvent} from '@sanity/telemetry'

   interface MyEventData {
     actionType: string
   }

   export const MyFeatureUsed = defineEvent<MyEventData>({
     name: 'My Feature Used',
     version: 1,
     description: 'User interacted with my feature',
   })
   ```

2. **Log the event** from your component:

   ```typescript
   import {useTelemetry} from '@sanity/telemetry/react'

   import {MyFeatureUsed} from './__telemetry__/myFeature.telemetry'

   function MyFeature() {
     const telemetry = useTelemetry()

     const handleAction = (type: string) => {
       telemetry.log(MyFeatureUsed, {actionType: type})
     }
   }
   ```

3. For features with multiple events, consider creating a **dedicated telemetry hook** (e.g., `useMyFeatureTelemetry()`) to encapsulate all event logging for that feature.

## Testing

The telemetry provider is tested via mocks in:
`packages/sanity/src/core/studio/telemetry/__tests__/StudioTelemetryProvider.test.tsx`

In unit tests, `@sanity/telemetry` and `@sanity/telemetry/react` are mocked. Components that use `useTelemetry()` will get a no-op logger by default.
