import {type Action, isHttpError, type Mutation, type SanityClient} from '@sanity/client'
import {uuid} from '@sanity/uuid'

import {getErrorMessage} from '../../util/getErrorMessage'
import {CapabilityError} from '../errors'
import {type DocumentPair} from './documentPair'
import {type PatchStep, toPatchOperations} from './patchSteps'

const CONFIRM_TIMEOUT_MS = 5_000

const REQUEST_OPTIONS = {skipCrossDatasetReferenceValidation: true, tag: 'webmcp.save'}

/** Someone else changed or removed the document first. Nothing was written. */
export class ConflictError extends Error {
  name = 'ConflictError'
}

/** `null` when the request may have been carried out. */
const toRefusal = (error: unknown): Error | null => {
  if (!isHttpError(error)) return null
  const {statusCode, message} = error
  if (statusCode === 404 || statusCode === 409) return new ConflictError(message)
  if (statusCode === 401 || statusCode === 403) {
    return new CapabilityError('NO_PERMISSION', `The user may not make this change: ${message}`)
  }
  if (statusCode === 429) {
    return new CapabilityError(
      'RATE_LIMITED',
      'Too many requests. Nothing was saved. Wait a while.',
    )
  }
  if (statusCode === 408 || statusCode >= 500) return null
  return new CapabilityError('INVALID_INPUT', `The change was refused: ${message}`)
}

/** @internal */
export interface SaveOptions {
  pair: DocumentPair
  /** Returns once the change is stored. The transaction id becomes the document's revision. */
  send: (transactionId: string) => Promise<unknown>
}

/**
 * Sends one transaction, and resolves when it is stored and the Studio shows it. The document store
 * retries a failed save in the background and drops a refused one, so it cannot tell a caller how a
 * save ended. That is why this does not go through it.
 *
 * @internal
 */
export const save = async ({pair, send}: SaveOptions): Promise<{revision: string}> => {
  const transactionId = uuid()
  // Not the caller's signal: a request that was sent has to be followed to its end
  const waiting = new AbortController()
  const shown = pair.waitForState(
    ({draft, published, version}) =>
      [draft, published, version].some((document) => document?._rev === transactionId),
    {signal: waiting.signal, timeoutMs: CONFIRM_TIMEOUT_MS},
  )
  // Failing to show a change does not undo it
  const isShown = shown.catch(() => false)
  try {
    await send(transactionId)
  } catch (error) {
    const refusal = toRefusal(error)
    if (refusal) {
      waiting.abort()
      throw refusal
    }
    if (!(await isShown)) {
      throw new CapabilityError(
        'RUN_FAILED',
        `The connection failed while saving, so the change may have been made. Read the document before you try again. ${getErrorMessage(error)}`,
        {status: 'unknown'},
      )
    }
  }
  await isShown
  return {revision: transactionId}
}

/**
 * Changes a document that exists, if it still has this revision. It uses mutations, because the edit
 * action has no field for a revision.
 *
 * @internal
 */
export const sendPatches = (
  client: SanityClient,
  {documentId, revision, steps}: {documentId: string; revision: string; steps: PatchStep[]},
  transactionId: string,
): Promise<unknown> => {
  const mutations = steps.map((step, index): Mutation => {
    const lock = index === 0 ? {ifRevisionID: revision} : {}
    return {patch: {id: documentId, ...lock, ...toPatchOperations(step)}}
  })
  return client.mutate(mutations, {...REQUEST_OPTIONS, transactionId, returnDocuments: false})
}

/**
 * Makes a draft of the published document, if that still has this revision, and changes the draft.
 *
 * @internal
 */
export const sendNewDraft = (
  client: SanityClient,
  options: {publishedId: string; draftId: string; revision: string; steps: PatchStep[]},
  transactionId: string,
): Promise<unknown> => {
  const {publishedId, draftId, revision, steps} = options
  const actions: Action[] = [
    {
      actionType: 'sanity.action.document.version.create',
      publishedId,
      baseId: publishedId,
      versionId: draftId,
      ifBaseRevisionId: revision,
    },
    ...steps.map((step): Action => ({
      actionType: 'sanity.action.document.edit',
      draftId,
      publishedId,
      patch: toPatchOperations(step),
    })),
  ]
  return client.action(actions, {...REQUEST_OPTIONS, transactionId})
}

/** @internal */
export const sendNewDocument = (
  client: SanityClient,
  {publishedId, attributes}: {publishedId: string; attributes: {_id: string; _type: string}},
  transactionId: string,
): Promise<unknown> =>
  client.action(
    {
      actionType: 'sanity.action.document.create',
      publishedId,
      attributes,
      ifExists: 'fail',
    },
    {...REQUEST_OPTIONS, transactionId},
  )
