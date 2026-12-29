import {type SanityClient} from '@sanity/client'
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
  FieldDefinitionBase

/**
 * The input object described by a list of fields. Every property is optional: `defineField` keeps
 * the name and type of a field, but `rule.required()` runs at runtime and leaves no trace in the
 * types. `run` is only called with input that passed validation.
 *
 * @beta
 */
export type InferCapabilityInput<TFields extends readonly CapabilityInputField[]> = {
  [TField in TFields[number] as TField['name']]?: CapabilityInputValues[TField['type']]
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
  target: string
  draft: SanityDocument | null
  published: SanityDocument | null
  /** The document in the targeted release, when the target is a release. */
  version: SanityDocument | null
  /** The `_rev` of the targeted version, `null` when it does not exist. */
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
export interface CapabilityDocument extends CapabilityDocumentSnapshot {
  /**
   * Edits the targeted version with the Studio's own guards. Resolves once the change is saved, and
   * rejects when a guard blocks it.
   */
  edit: (patches: CapabilityPatch[]) => Promise<{revision: string}>
}

/** @beta */
export interface CapabilityCheckContext<
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
> {
  /** Not validated yet, and empty while the UI only wants to know whether to offer the action. */
  input: InferCapabilityInput<TFields>
  document: TTarget extends 'document' ? CapabilityDocumentSnapshot : undefined
}

/** @beta */
export interface CapabilityRunContext<
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
> {
  /** Validated against the input fields. */
  input: InferCapabilityInput<TFields>
  document: TTarget extends 'document' ? CapabilityDocument : undefined
}

/** @beta */
export interface CapabilityServices {
  getClient: (options: WorkspaceClientOptions) => SanityClient
  schema: Schema
  currentUser: CurrentUser | null
  /** Aborted when the caller cancels. */
  signal: AbortSignal
}

/** @beta */
export interface CapabilitySurfaces<
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
> {
  /** The document action. `false` leaves it out. */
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
  /** Lowercase letters, digits and underscores. Unique in the workspace. */
  name: string
  title: string
  /** Tells an agent when to use the capability. Written in English. */
  description: string
  target: TTarget
  /** The document types the capability applies to. All types when left out. */
  documentTypes?: TTarget extends 'document' ? readonly string[] : never
  /** @defaultValue `consequential` */
  effect?: CapabilityEffect
  input?: TFields
  /** Must be synchronous and pure: the UI calls it while rendering. */
  check?(context: CapabilityCheckContext<TFields, TTarget>): CapabilityAvailability
  /** Returns a value that can be serialised as JSON. */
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
 * - `blocked`: nothing was written. `code` is stable, `message` is for people.
 * - `started`: the action began and does not report when it ends.
 * - `needs_user`: the user has to finish it in the Studio.
 * - `unknown`: the request may or may not have reached the server.
 *
 * @beta
 */
export type CapabilityOutcome<TResult = unknown> =
  | {status: 'completed'; result: TResult}
  | {status: 'blocked'; code: string; message: string}
  | {status: 'started'; message: string}
  | {status: 'needs_user'; message: string}
  | {status: 'unknown'; message: string}

/** @beta */
export interface UseCapabilityResult<
  TFields extends readonly CapabilityInputField[],
  TResult = unknown,
> {
  availability: CapabilityAvailability
  isRunning: boolean
  run: (input?: InferCapabilityInput<TFields>) => Promise<CapabilityOutcome<TResult>>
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
  description: string
  document?: {id: string; type: string; target: string; revision: string | null}
}

/** @internal */
export type ConfirmationDecision = 'approved' | 'declined'

/** @internal */
export interface PendingConfirmation {
  request: ConfirmationRequest
  settle: (decision: ConfirmationDecision) => void
}

/** @internal */
export interface ConfirmationController {
  /** Rejects when `signal` aborts. */
  request: (
    request: ConfirmationRequest,
    options: {signal: AbortSignal},
  ) => Promise<ConfirmationDecision>
  /** The confirmation to show, or `null`. */
  pending$: Observable<PendingConfirmation | null>
}

/** @internal */
export interface DocumentServiceTarget extends Omit<CapabilityDocumentTarget, 'documentType'> {
  /** Looked up in the dataset when left out. */
  documentType?: string
}

/** @internal */
export interface CreateDocumentOptions {
  templateId: string
  templateParameters?: Record<string, unknown>
  value?: Record<string, unknown>
}

/** @internal */
export interface DocumentService {
  /** Emits a snapshot for the UI. `null` while the document is loading. */
  observe: (target: CapabilityDocumentTarget) => Observable<CapabilityDocumentSnapshot | null>
  /** Reads the current state. Rejects with a `CapabilityError` when the target is not usable. */
  resolve: (target: DocumentServiceTarget) => Promise<CapabilityDocument>
  /** Creates a draft from a template the user may use. */
  create: (options: CreateDocumentOptions) => Promise<CapabilityDocument>
}

/** @internal */
export type StudioActionKind = 'builtin' | 'capability' | 'bridged'

/** @internal */
export interface StudioActionSummary {
  /** Unique across providers. */
  id: string
  kind: StudioActionKind
  title: string
  effect: CapabilityEffect
  availability: CapabilityAvailability
}

/** @internal */
export interface StudioActionProvider {
  kind: StudioActionKind
  list: (target: DocumentServiceTarget) => Promise<StudioActionSummary[]>
  run: (
    actionId: string,
    options: {target: DocumentServiceTarget; input: Record<string, unknown>; signal: AbortSignal},
  ) => Promise<CapabilityOutcome>
}

/** @internal */
export type BuiltinActionName = 'publish' | 'unpublish' | 'discardChanges' | 'delete'

/** @internal */
export interface BuiltinAction {
  name: BuiltinActionName
  title: string
  effect: CapabilityEffect
  /** Runs before the user is asked to confirm, and again afterwards. */
  check: (document: CapabilityDocument) => Promise<CapabilityAvailability>
  run: (document: CapabilityDocument, options: {signal: AbortSignal}) => Promise<CapabilityOutcome>
}

/** @internal */
export type BuiltinActionFactory = (runtime: WebMcpRuntime) => BuiltinAction

/**
 * What the user has in front of them. Read it when a call starts, never earlier.
 *
 * @internal
 */
export interface WebMcpStudioState {
  workspace: Workspace
  perspective: PerspectiveContextValue
  router: RouterContextValue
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
  /** The one path every surface runs capabilities through: guards, validation, checks, consent. */
  runCapability: <
    TFields extends readonly CapabilityInputField[],
    TTarget extends CapabilityTarget,
    TResult,
  >(
    options: RunCapabilityOptions<TFields, TTarget, TResult>,
  ) => Promise<CapabilityOutcome<TResult>>
  /** Sources of the actions `studio_list_actions` offers. */
  actionProviders: Registry<StudioActionProvider>
  /** Tools of mounted components, from `useAgentTool`. */
  componentTools: Registry<AgentTool>
}

/** @internal */
export interface RunCapabilityOptions<
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
  TResult,
> {
  capability: Capability<TFields, TTarget, TResult>
  surface: 'agent' | 'documentAction' | 'component'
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
