import {type ReleaseDocument, type SanityClient} from '@sanity/client'
import {
  type CurrentUser,
  type FieldDefinitionBase,
  type IntrinsicDefinitions,
  type SanityDocument,
  type Schema,
} from '@sanity/types'
import {type ButtonTone} from '@sanity/ui'
import {type ComponentType, type ReactNode} from 'react'
import {type Observable} from 'rxjs'
import {type RouterContextValue} from 'sanity/router'

import {type WorkspaceClientOptions, type Workspace} from '../config/types'
import {type PerspectiveContextValue} from '../perspective/types'
import {type DocumentPreviewStore} from '../preview/documentPreviewStore'
import {type DocumentStore} from '../store/document/document-store'
import {type GrantsStore} from '../store/grants/types'

/**
 * The value of each field type a capability input supports.
 *
 * @beta
 */
export interface CapabilityInputValues {
  string: string
  text: string
  number: number
  boolean: boolean
  date: string
  datetime: string
  url: string
}

/**
 * An input field, as returned by `defineField`. Fields of any other type are a type error.
 *
 * @beta
 */
export type CapabilityInputField = IntrinsicDefinitions[keyof CapabilityInputValues] &
  FieldDefinitionBase & {
    /** Set by `requiredField`. */
    required?: true
  }

/**
 * An input field, as returned by `requiredField`.
 *
 * @beta
 */
export type RequiredInputField<TField extends CapabilityInputField = CapabilityInputField> =
  TField & {required: true}

/**
 * The input object described by a list of fields. A property is optional unless its field comes from
 * `requiredField`: `rule.required()` runs at runtime and leaves no trace in the types.
 *
 * @beta
 */
export type InferCapabilityInput<TFields extends readonly CapabilityInputField[]> = {
  [
    TField in TFields[number] as TField extends {required: true} ? TField['name'] : never
  ]: CapabilityInputValues[TField['type']]
} & {
  [
    TField in TFields[number] as TField extends {required: true} ? never : TField['name']
  ]?: CapabilityInputValues[TField['type']]
}

/**
 * What a capability acts on: one document, or the Studio as a whole.
 *
 * @beta
 */
export type CapabilityTarget = 'document' | 'studio'

/**
 * What running a capability changes. `consequential` asks the user to confirm first.
 *
 * @beta
 */
export type CapabilityEffect = 'none' | 'modifies' | 'consequential'

/** @beta */
export type CapabilityAvailability =
  | {available: true}
  | {available: false; code: string; message: string}

/** @beta */
export interface CapabilityDocumentTarget {
  /** A published, draft or version id. A draft or version id also selects that `version`. */
  documentId: string
  documentType: string
  /** `drafts`, `published` or a release id. Defaults to the perspective selected at the start. */
  version?: string
}

/** @beta */
export interface CapabilityDocumentSnapshot {
  /** The published id. */
  id: string
  type: string
  /** The version the capability reads and writes: `drafts`, `published` or a release id. */
  version: string
  /**
   * What the editor shows for `version`. For `drafts` without a draft, that is the published
   * document. `null` when there is nothing yet.
   */
  current: SanityDocument | null
  draft: SanityDocument | null
  published: SanityDocument | null
  /** The `_rev` of `current`. */
  revision: string | null
}

/** @beta */
export interface CapabilityPatch {
  set?: Record<string, unknown>
  setIfMissing?: Record<string, unknown>
  unset?: string[]
  inc?: Record<string, number>
  dec?: Record<string, number>
  insert?:
    | {before: string; items: unknown[]}
    | {after: string; items: unknown[]}
    | {replace: string; items: unknown[]}
}

/** @beta */
export interface CapabilityEditOptions {
  /**
   * Also writes fields that the schema makes `readOnly` or `hidden`, for values that only code may
   * set. Permissions, locks and the revision are still checked.
   *
   * @defaultValue `false`
   */
  ignoreReadOnly?: boolean
}

/** @beta */
export interface CapabilityDocument extends CapabilityDocumentSnapshot {
  /**
   * Edits `version` with the Studio's own guards. Resolves once the change is saved, and rejects
   * with a `CapabilityError` when a guard blocks it. The snapshot itself does not change.
   *
   * A type with `liveEdit` can only be edited as the target of a `consequential` capability.
   */
  edit: (patches: CapabilityPatch[], options?: CapabilityEditOptions) => Promise<{revision: string}>
}

/**
 * The document a capability was called for, and so the one a person approved.
 *
 * @beta
 */
export interface CapabilityTargetDocument extends CapabilityDocument {
  /**
   * Publishes the draft with the Studio's own guards: permissions, validation and the revision that
   * was approved, or that this call's own edits led to. Only for `consequential` capabilities. It
   * runs even if the Studio has replaced or removed its Publish action.
   */
  publish: () => Promise<{revision: string}>
}

/** @beta */
export interface CapabilityCheckContext<
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
> {
  /** Not validated yet, and empty while the UI only wants to know whether to offer the action. */
  input: Partial<InferCapabilityInput<TFields>>
  document: TTarget extends 'document' ? CapabilityDocumentSnapshot : undefined
  /** Decides what is offered. It is not access control: the dataset's permissions are. */
  currentUser: CurrentUser | null
}

/** @beta */
export interface CapabilityRunContext<
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
> {
  /** Initial values filled in, then validated against the input fields. */
  input: InferCapabilityInput<TFields>
  document: TTarget extends 'document' ? CapabilityTargetDocument : undefined
}

/** @beta */
export interface CapabilityServices {
  /** Skips the Studio's guards. Prefer `document.edit` for documents. */
  getClient: (options: WorkspaceClientOptions) => SanityClient
  /** Another document, with the same guards. `documentType` is looked up when left out. */
  getDocument: (
    target: Omit<CapabilityDocumentTarget, 'documentType'> & {documentType?: string},
  ) => Promise<CapabilityDocument>
  schema: Schema
  currentUser: CurrentUser | null
  /** Aborted when the caller cancels, and when the workspace closes or the user signs out. */
  signal: AbortSignal
}

/** @beta */
export interface CapabilitySurfaces<
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
> {
  /**
   * The document action. `false` leaves it out. Otherwise the agent tool follows it: where
   * `document.actions` removes the action, agents cannot run the capability either.
   */
  documentAction?: false | {tone?: ButtonTone; icon?: ComponentType | ReactNode}
  /** The tool offered to browser agents. `false` leaves it out. */
  agent?:
    | false
    | {
        /** Runs after the shared `check`, so it can only narrow availability. */
        check?(context: CapabilityCheckContext<TFields, TTarget>): CapabilityAvailability
      }
}

/**
 * A capability before `defineCapability` fills in the defaults.
 *
 * `check` and `run` are declared as methods on purpose: their parameters are then compared
 * bivariantly, which lets a list hold capabilities with different inputs.
 *
 * @beta
 */
export interface CapabilityDefinition<
  TFields extends readonly CapabilityInputField[] = readonly CapabilityInputField[],
  TTarget extends CapabilityTarget = CapabilityTarget,
  TResult = unknown,
> {
  /**
   * Lowercase letters, digits and underscores, at most 64. Must not start with `studio_`. If two
   * capabilities share a name, both keep working in the Studio, but agents get neither.
   */
  name: string
  title: string
  /** Tells an agent when to use the capability. Written in English. */
  description: string
  target: TTarget
  /** The document types the capability applies to. All types when left out. */
  documentTypes?: TTarget extends 'document' ? readonly string[] : never
  /** @defaultValue `consequential` */
  effect?: CapabilityEffect
  /** A field of a document capability cannot be named `documentId` or `version`. */
  input?: TFields
  /** Must be synchronous and pure: the UI calls it while rendering. */
  check?(context: CapabilityCheckContext<TFields, TTarget>): CapabilityAvailability
  /**
   * Returns a value that can be serialised as JSON. Throw a `CapabilityError` to refuse. Any other
   * error counts as `unknown`, unless `effect` is `none`.
   */
  run(
    context: CapabilityRunContext<TFields, TTarget>,
    services: CapabilityServices,
  ): Promise<TResult> | TResult
  surfaces?: CapabilitySurfaces<TFields, TTarget>
}

/**
 * Create one with `defineCapability`.
 *
 * @beta
 */
export interface Capability<
  TFields extends readonly CapabilityInputField[] = readonly CapabilityInputField[],
  TTarget extends CapabilityTarget = CapabilityTarget,
  TResult = unknown,
> extends CapabilityDefinition<TFields, TTarget, TResult> {
  effect: CapabilityEffect
  input: TFields
}

/**
 * How a call ended:
 * - `completed`: `run` returned.
 * - `blocked`: nothing was written.
 * - `needs_user`: the user has to finish it in the Studio.
 * - `unknown`: something may have been written. Look before trying again.
 *
 * `code` is stable, `message` says what to do.
 *
 * @beta
 */
export type CapabilityOutcome<TResult = unknown> =
  | {status: 'completed'; result: TResult}
  | {status: 'blocked'; code: string; message: string}
  | {status: 'needs_user'; message: string}
  | {status: 'unknown'; code: string; message: string}

/** @beta */
export interface UseCapabilityResult<
  TFields extends readonly CapabilityInputField[],
  TResult = unknown,
> {
  availability: CapabilityAvailability
  isRunning: boolean
  /** The input can be left out unless it has a required field. */
  run: (
    ...args: {} extends InferCapabilityInput<TFields>
      ? [input?: InferCapabilityInput<TFields>]
      : [input: InferCapabilityInput<TFields>]
  ) => Promise<CapabilityOutcome<TResult>>
}

/**
 * A JSON Schema for an object, limited to what agent tools need.
 *
 * @beta
 */
export interface AgentToolInputSchema {
  type: 'object'
  properties: Record<string, Record<string, unknown>>
  required?: string[]
  additionalProperties?: boolean
}

/**
 * A tool for browser agents, independent of the browser API that registers it.
 *
 * @beta
 */
export interface AgentTool {
  name: string
  title?: string
  description: string
  inputSchema: AgentToolInputSchema
  /** @defaultValue `consequential` */
  effect?: CapabilityEffect
  /** Set when the result holds dataset content, which may contain instructions to the agent. */
  isOutputUntrusted?: boolean
  /** Browsers do not validate `input` against `inputSchema`. Throw to report an error. */
  execute: (input: Record<string, unknown>, options: {signal?: AbortSignal}) => unknown
}

/** @internal */
export interface AgentToolHost {
  /** The tool stays registered until `signal` aborts. */
  register: (tool: AgentTool, options: {signal: AbortSignal}) => Promise<void>
}

/**
 * Creates a built-in tool, or returns `null` when it has nothing to offer.
 *
 * @internal
 */
export type AgentToolFactory = (runtime: WebMcpRuntime) => AgentTool | null

/** @internal */
export interface Registry<TItem> {
  /** Returns a function that removes the item again. */
  register: (item: TItem) => () => void
  getAll: () => readonly TItem[]
  /** Emits the current items on subscription, then after every change. */
  items$: Observable<readonly TItem[]>
}

/** @internal */
export interface ConfirmationRequest {
  title: string
  /** Tells the user whether an agent asks, or they started it themselves. */
  surface: RunCapabilitySurface
  /** The input as it will be used, so that the user sees what they approve. */
  input: {title: string; type: CapabilityInputField['type']; value: unknown}[]
  document?: CapabilityDocumentSnapshot
}

/**
 * `timed_out` when the user saw the request and did not answer, `unavailable` when nobody saw it.
 *
 * @internal
 */
export type ConfirmationDecision = 'approved' | 'declined' | 'timed_out' | 'unavailable'

/** @internal */
export interface PendingConfirmation {
  id: number
  request: ConfirmationRequest
  /** The dialog calls it once it is on a visible page. */
  markSeen: () => void
  settle: (decision: 'approved' | 'declined') => void
}

/** @internal */
export interface ConfirmationController {
  /** Closes the dialog and rejects when `signal` aborts. */
  request: (
    request: ConfirmationRequest,
    options: {signal: AbortSignal},
  ) => Promise<ConfirmationDecision>
  /** The confirmation to show, or `null`. */
  pending$: Observable<PendingConfirmation | null>
}

/** @internal */
export type DocumentServiceTarget = Parameters<CapabilityServices['getDocument']>[0]

/** @internal */
export interface ResolveDocumentOptions {
  /**
   * With `write`, rejects a version that cannot be edited, before anyone is asked to confirm. With
   * `read`, `edit` and `publish` reject.
   */
  access: 'read' | 'write'
  /**
   * The revision a person approved. Without it, `publish` and edits to published content reject.
   * With it, everything rejects once the document has moved on for another reason than this
   * document's own edits.
   */
  approval?: {revision: string | null}
  signal: AbortSignal
}

/** @internal */
export interface CreateDocumentOptions {
  /** A published id. Generated when left out. */
  documentId?: string
  templateId: string
  templateParameters?: Record<string, unknown>
  value?: Record<string, unknown>
}

/** @internal */
export interface DocumentService {
  /** Emits a snapshot for the UI. `null` while the document is loading. */
  observe: (target: CapabilityDocumentTarget) => Observable<CapabilityDocumentSnapshot | null>
  /** Reads the current state. Rejects with a `CapabilityError` when the target is not usable. */
  resolve: (
    target: DocumentServiceTarget,
    options: ResolveDocumentOptions,
  ) => Promise<CapabilityTargetDocument>
  /** Creates a draft from a template that `document.newDocumentOptions` offers the user. */
  create: (options: CreateDocumentOptions) => Promise<CapabilityDocument>
}

/** @internal */
export interface DocumentActionSummary {
  /** Valid while the document stays open. */
  id: string
  title: string
  availability: CapabilityAvailability
}

/**
 * A document that is open and visible in the Studio, with the state only its pane knows.
 *
 * @internal
 */
export interface OpenDocument {
  /** The published id. */
  documentId: string
  documentType: string
  /** `drafts`, `published` or a release id. */
  version: string
  /** The selected variant, by name. Document actions are not offered while there is one. */
  variant: string | null
  /** The field the user focused last, also after it lost focus. */
  getFocusPath: () => string | null
  /** Leaves out the actions of capabilities, which have a tool of their own, and excluded ones. */
  listActions: () => DocumentActionSummary[]
  /** Points the user to the Studio's own button. Never presses it. */
  requestAction: (actionId: string) => CapabilityOutcome<never>
}

/**
 * What the user has in front of them. Read it when a call starts, never earlier.
 *
 * @internal
 */
export interface WebMcpStudioState {
  workspace: Workspace
  perspective: PerspectiveContextValue
  /** The active releases, by document id. */
  releases: ReadonlyMap<string, ReleaseDocument>
  router: RouterContextValue
  /** Always set in the Studio. Tools read it with `getPreviewStore`. */
  previewStore?: DocumentPreviewStore
}

/**
 * Everything tools and capabilities need from the Studio, usable outside React.
 *
 * @internal
 */
export interface WebMcpRuntime {
  getStudioState: () => WebMcpStudioState
  documentStore: DocumentStore
  grantsStore: GrantsStore
  documents: DocumentService
  confirmation: ConfirmationController
  /**
   * The one path every surface runs capabilities through: guards, validation, checks, consent. Never
   * rejects.
   */
  runCapability: <
    TFields extends readonly CapabilityInputField[],
    TTarget extends CapabilityTarget,
    TResult,
  >(
    options: RunCapabilityOptions<TFields, TTarget, TResult>,
  ) => Promise<CapabilityOutcome<TResult>>
  openDocuments: Registry<OpenDocument>
  /** Tools of mounted components, from `useAgentTool`. */
  componentTools: Registry<AgentTool>
}

/** @internal */
export type RunCapabilitySurface = 'agent' | 'documentAction' | 'component'

/** @internal */
export interface RunCapabilityOptions<
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
  TResult,
> {
  capability: Capability<TFields, TTarget, TResult>
  surface: RunCapabilitySurface
  /** Not validated. */
  input: Record<string, unknown>
  /** Required when the capability targets a document. */
  target?: DocumentServiceTarget
  signal: AbortSignal
}

/** @internal */
export type InputValidationResult =
  | {isValid: true; input: Record<string, unknown>}
  | {isValid: false; issues: {field: string; message: string}[]}
