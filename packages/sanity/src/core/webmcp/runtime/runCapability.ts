import startCase from 'lodash-es/startCase.js'

import {getDocumentVersionType} from '../../config/document/useConfiguredDocumentActionIds'
import {getReleaseDocumentIdFromReleaseId} from '../../releases/util/getReleaseDocumentIdFromReleaseId'
import {getErrorMessage} from '../../util/getErrorMessage'
import {isCardinalityOneRelease} from '../../util/releaseUtils'
import {CapabilityError} from '../errors'
import {validateInput} from '../input/validateInput'
import {getCapabilityDocumentAction} from '../surfaces/documentAction'
import {
  type Capability,
  type CapabilityAvailability,
  type CapabilityDocumentSnapshot,
  type CapabilityInputField,
  type CapabilityOutcome,
  type CapabilityServices,
  type CapabilityTarget,
  type CapabilityTargetDocument,
  type ConfirmationDecision,
  type ConfirmationRequest,
  type DocumentServiceTarget,
  type InferCapabilityInput,
  type ResolveDocumentOptions,
  type RunCapabilityOptions,
  type WebMcpRuntime,
  type WebMcpStudioState,
} from '../types'
import {createWriteTracker} from './createWriteTracker'

/**
 * Something an agent did that may have changed data.
 *
 * @internal
 */
export interface AgentChange {
  title: string
  document?: Pick<CapabilityDocumentSnapshot, 'id' | 'type' | 'version'>
}

type AnyCapabilityInput = InferCapabilityInput<readonly CapabilityInputField[]>

interface PreparedCall {
  capability: Capability
  document: CapabilityTargetDocument | undefined
  input: AnyCapabilityInput
}

const REFUSALS: Record<
  Exclude<ConfirmationDecision, 'approved'>,
  [code: string, message: string]
> = {
  declined: [
    'USER_DECLINED',
    'The user declined. Nothing was changed. Do not ask again unless they want it.',
  ],
  timed_out: [
    'CONFIRMATION_TIMED_OUT',
    'The user did not answer in time. Nothing was changed. Check that they are ready before you try again.',
  ],
  unavailable: [
    'CONFIRMATION_UNAVAILABLE',
    'Nobody could be asked, because the dialog was not on screen in time. Nothing was changed. Ask the user to bring the Studio to the front, then try again.',
  ],
}

const createRemovedError = ({name}: Capability) =>
  new CapabilityError('REMOVED_BY_STUDIO', `This Studio does not offer "${name}" here.`)

/** A plugin may hold on to a capability that the workspace has replaced with its own version. */
const findCapability = (requested: Capability, {workspace}: WebMcpStudioState): Capability => {
  const capabilities = workspace.capabilities ?? []
  if (capabilities.includes(requested)) return requested

  const [replacement, ...others] = capabilities.filter(({name}) => name === requested.name)
  if (!replacement || others.length > 0) throw createRemovedError(requested)
  return replacement
}

const assertDocumentType = (
  {name, documentTypes}: Capability,
  {id, type}: CapabilityDocumentSnapshot,
) => {
  if (!documentTypes || documentTypes.includes(type)) return
  throw new CapabilityError(
    'INVALID_INPUT',
    `"${name}" works on documents of type ${documentTypes.join(', ')}, but "${id}" is of type ${type}.`,
  )
}

/** Resolves the actions with the context the document pane uses. */
const assertActionOffered = (
  capability: Capability,
  {id, type, version}: CapabilityDocumentSnapshot,
  {workspace, releases}: WebMcpStudioState,
) => {
  const documentAction = getCapabilityDocumentAction(capability)
  if (!documentAction) return

  const releaseId = version === 'drafts' || version === 'published' ? undefined : version
  const release = releaseId && releases.get(getReleaseDocumentIdFromReleaseId(releaseId))
  const actions = workspace.document.actions({
    documentId: id,
    schemaType: type,
    releaseId,
    versionType: getDocumentVersionType({
      isVersionDocument: releaseId !== undefined,
      isScheduledDraft: Boolean(release && isCardinalityOneRelease(release)),
      // The pane shows a live document without a perspective, although its version is `published`
      perspectiveName: workspace.schema.get(type)?.liveEdit ? undefined : version,
      draftsEnabled: workspace.document.drafts.enabled,
    }),
  })
  if (!actions.includes(documentAction)) throw createRemovedError(capability)
}

const assertAvailable = (availability: CapabilityAvailability) => {
  if (availability.available) return
  throw new CapabilityError(availability.code, availability.message)
}

const assertConfirmed = (decision: ConfirmationDecision) => {
  if (decision !== 'approved') throw new CapabilityError(...REFUSALS[decision])
}

const describeInput = (
  fields: readonly CapabilityInputField[],
  input: Record<string, unknown>,
): ConfirmationRequest['input'] =>
  fields
    .filter(({name}) => Object.hasOwn(input, name))
    .map(({name, title, type}) => ({title: title || startCase(name), type, value: input[name]}))

/** Everything that has to hold before `run`. Throws when something does not. */
const prepareCall = async (
  runtime: WebMcpRuntime,
  requested: Capability,
  {
    surface,
    input: rawInput,
    target,
    signal,
  }: Omit<RunCapabilityOptions<[], CapabilityTarget, unknown>, 'capability'>,
): Promise<PreparedCall> => {
  signal.throwIfAborted()
  const capability = findCapability(requested, runtime.getStudioState())
  const isAgent = surface === 'agent'

  const resolveDocument = async (
    documentTarget: DocumentServiceTarget | undefined,
    approval?: ResolveDocumentOptions['approval'],
  ) => {
    if (capability.target !== 'document') return undefined
    if (!documentTarget) throw new CapabilityError('INVALID_INPUT', 'A document is required')

    const access = capability.effect === 'none' ? 'read' : 'write'
    const document = await runtime.documents.resolve(documentTarget, {access, approval, signal})
    signal.throwIfAborted()
    assertDocumentType(capability, document)
    if (isAgent) assertActionOffered(capability, document, runtime.getStudioState())
    return document
  }

  const document = await resolveDocument(target)
  const validation = await validateInput(runtime, capability.input, rawInput, {signal})
  if (!validation.isValid) {
    const issues = validation.issues.map(({field, message}) =>
      field ? `"${field}": ${message}` : message,
    )
    throw new CapabilityError('INVALID_INPUT', issues.join(' '))
  }
  const input = validation.input as AnyCapabilityInput

  const runChecks = (current: CapabilityTargetDocument | undefined) => {
    const {currentUser} = runtime.getStudioState().workspace
    const context = {input, document: current, currentUser}
    if (capability.check) assertAvailable(capability.check(context))
    const agent = isAgent && capability.surfaces?.agent
    if (agent && agent.check) assertAvailable(agent.check(context))
  }
  runChecks(document)
  if (capability.effect !== 'consequential') return {capability, document, input}

  assertConfirmed(
    await runtime.confirmation.request(
      {title: capability.title, surface, input: describeInput(capability.input, input), document},
      {signal},
    ),
  )
  // The version is named, because the user may have selected another one since
  const approved =
    document &&
    (await resolveDocument(
      {documentId: document.id, documentType: document.type, version: document.version},
      {revision: document.revision},
    ))
  runChecks(approved)
  return {capability, document: approved, input}
}

const toRefusal = ({name}: Capability, error: unknown, signal: AbortSignal) => {
  if (error instanceof CapabilityError) return error.toOutcome()
  if (signal.aborted) {
    return new CapabilityError(
      'ABORTED',
      'The call was cancelled. Nothing was changed.',
    ).toOutcome()
  }
  console.error(`The capability "${name}" could not start`, error)
  return new CapabilityError(
    'RUN_FAILED',
    `"${name}" could not start. Nothing was changed. ${getErrorMessage(error)}`,
  ).toOutcome()
}

const toFailure = (
  {name, effect}: Capability,
  error: unknown,
  {hasPossibleWrite, signal}: {hasPossibleWrite: boolean; signal: AbortSignal},
) => {
  const isExpected = error instanceof CapabilityError
  if (isExpected && !hasPossibleWrite) return error.toOutcome()
  if (!isExpected && !signal.aborted) console.error(`The capability "${name}" failed`, error)

  const code = isExpected ? error.code : signal.aborted ? 'ABORTED' : 'RUN_FAILED'
  const status = hasPossibleWrite || effect !== 'none' ? 'unknown' : 'blocked'
  const advice =
    status === 'unknown' ? ' Something may have changed. Look before you try again.' : ''
  return new CapabilityError(code, `${getErrorMessage(error)}${advice}`, {status}).toOutcome()
}

/** A document that cannot be edited can still be read, for example to copy from it. */
const getOtherDocument = async (
  runtime: WebMcpRuntime,
  target: DocumentServiceTarget,
  {effect}: Capability,
  signal: AbortSignal,
) => {
  if (effect === 'none') return runtime.documents.resolve(target, {access: 'read', signal})
  try {
    return await runtime.documents.resolve(target, {access: 'write', signal})
  } catch (error) {
    const isReadable =
      error instanceof CapabilityError &&
      (error.code === 'TARGET_NOT_EDITABLE' || error.code === 'NO_PERMISSION')
    if (!isReadable) throw error
    return runtime.documents.resolve(target, {access: 'read', signal})
  }
}

/**
 * Resolves the target, then runs guards, input validation, `check`, confirmation and `check` again
 * before `run`. Never rejects.
 *
 * @internal
 */
export const runCapability = async <
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
  TResult,
>(
  runtime: WebMcpRuntime,
  {capability: requested, ...options}: RunCapabilityOptions<TFields, TTarget, TResult>,
  {onAgentChange}: {onAgentChange?: (change: AgentChange) => void} = {},
): Promise<CapabilityOutcome<TResult>> => {
  const {signal, surface} = options
  let call: PreparedCall
  try {
    call = await prepareCall(runtime, requested as Capability, options)
    signal.throwIfAborted()
  } catch (error) {
    return toRefusal(requested as Capability, error, signal)
  }

  const {capability, document, input} = call
  const writes = createWriteTracker()
  try {
    const {schema, currentUser, getClient} = runtime.getStudioState().workspace
    const services: CapabilityServices = {
      getClient,
      getDocument: async (target) =>
        writes.track(await getOtherDocument(runtime, target, capability, signal)),
      schema,
      currentUser,
      signal,
    }
    const result = await capability.run(
      {input, document: document && writes.track(document)},
      services,
    )
    if (surface === 'agent' && capability.effect !== 'none') {
      onAgentChange?.({title: capability.title, document})
    }
    return {status: 'completed', result: result as TResult}
  } catch (error) {
    return toFailure(capability, error, {hasPossibleWrite: writes.hasPossibleWrite(), signal})
  }
}
