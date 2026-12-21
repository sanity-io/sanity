import {Worker} from 'node:worker_threads'

import {type SanityDocument, type User, type ValidationMarker} from '@sanity/types'
import {type ValidationClient} from '@sanity/validation'

type ClientConfig = Parameters<ValidationClient['withConfig']>[0]

/** The part of a Sanity client that validators can use from inside the worker. */
export interface WorkerValidationClient {
  fetch: ValidationClient['fetch']
  withConfig(config: ClientConfig): WorkerValidationClient
  config?(): object
}

export interface WorkerValidateOptions {
  document: SanityDocument
  client?: WorkerValidationClient
  getDocumentExists?: (options: {id: string}) => Promise<boolean>
  customValidation?: boolean
  validateReferenceTypes?: boolean
  currentUser?: Omit<User, 'role'> | null
  environment?: 'cli' | 'studio'
}

export interface WorkerValidationResult {
  status: 'passed' | 'failed' | 'notEvaluated'
  complete: boolean
  markers: ValidationMarker[]
}

interface PendingValidationRequest {
  resolve: (value: WorkerValidationResult) => void
  reject: (err: Error) => void
  options: WorkerValidateOptions
}

interface WorkerMessage {
  type: 'ready' | 'rpc' | 'rpc-abort' | 'result'
  requestId?: number
  rpcId?: number
  method?: 'client.fetch' | 'getDocumentExists'
  payload?: {
    query?: string
    params?: Record<string, unknown>
    options?: Record<string, unknown>
    configs?: ClientConfig[]
    id?: string
  }
  ok?: boolean
  result?: WorkerValidationResult
  error?: string
}

function toError(err: unknown): Error {
  return err instanceof Error ? err : new Error(String(err))
}

// `client.config()` is synchronous, so the worker needs the values up front. Entries that cannot be
// cloned (a logger, an auth observable) only matter to the real client, which stays on this side.
function getCloneableConfig(client: WorkerValidationClient): Record<string, unknown> {
  const config: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(client.config?.() ?? {})) {
    try {
      config[key] = structuredClone(value)
    } catch {
      continue
    }
  }
  return config
}

export class ValidationWorkerProxy {
  private readonly worker: Worker
  private readonly readyPromise: Promise<void>
  private readonly pendingRequests = new Map<number, PendingValidationRequest>()
  private readonly activeFetches = new Map<number, AbortController>()
  private nextRequestId = 1
  private terminalError: Error | null = null

  constructor(workerEntryPath: string, execArgv?: string[]) {
    this.worker = new Worker(workerEntryPath, execArgv ? {execArgv} : undefined)
    this.readyPromise = new Promise((resolve, reject) => {
      this.worker.on('message', (msg: WorkerMessage) => {
        if (msg?.type === 'ready') {
          resolve()
          return
        }
        void this.handleMessage(msg)
      })
      this.worker.on('error', (err: Error) => {
        this.fail(err)
        reject(err)
      })
      this.worker.on('exit', (code) => {
        const err = new Error(`Validation worker exited with code ${code}`)
        this.fail(err)
        reject(err)
      })
    })
    // Rejections reach callers through `validate`; this only prevents an unhandled rejection when
    // the worker dies before anyone has called it.
    this.readyPromise.catch(() => {})
  }

  private fail(err: Error): void {
    this.terminalError ??= err
    for (const [requestId, pending] of this.pendingRequests) {
      this.pendingRequests.delete(requestId)
      pending.reject(this.terminalError)
    }
    for (const controller of this.activeFetches.values()) {
      controller.abort(this.terminalError)
    }
  }

  private async handleMessage(msg: WorkerMessage): Promise<void> {
    if (msg.type === 'result' && msg.requestId !== undefined) {
      const pending = this.pendingRequests.get(msg.requestId)
      if (!pending) return
      this.pendingRequests.delete(msg.requestId)
      if (msg.ok && msg.result) {
        pending.resolve(msg.result)
      } else {
        pending.reject(new Error(msg.error ?? 'Worker validation failed'))
      }
      return
    }

    if (msg.type === 'rpc-abort' && msg.rpcId !== undefined) {
      this.activeFetches.get(msg.rpcId)?.abort()
      return
    }

    if (msg.type === 'rpc' && msg.rpcId !== undefined) {
      const {rpcId, requestId} = msg
      let response: Record<string, unknown>
      try {
        response = {ok: true, data: await this.runRpc(msg, rpcId)}
      } catch (err) {
        response = {ok: false, error: toError(err).message}
      }
      try {
        this.worker.postMessage({type: 'rpc-response', rpcId, ...response})
      } catch (err) {
        // The data cannot be cloned, for example a class instance with methods. Only the validation
        // that asked for it is affected, and it must not end as an ordinary validation marker. The
        // worker still gets an answer, or its validator would wait forever.
        const error = toError(err)
        const pending = requestId === undefined ? undefined : this.pendingRequests.get(requestId)
        if (pending && requestId !== undefined) {
          this.pendingRequests.delete(requestId)
          pending.reject(error)
        }
        this.worker.postMessage({type: 'rpc-response', rpcId, ok: false, error: error.message})
      }
    }
  }

  private async runRpc(msg: WorkerMessage, rpcId: number): Promise<unknown> {
    const options =
      msg.requestId === undefined ? undefined : this.pendingRequests.get(msg.requestId)?.options
    const payload = msg.payload ?? {}
    switch (msg.method) {
      case 'client.fetch': {
        if (!options?.client) {
          throw new Error('No client provided to ValidationWorkerProxy')
        }
        let client = options.client
        for (const config of payload.configs ?? []) {
          client = client.withConfig(config)
        }
        const controller = new AbortController()
        this.activeFetches.set(rpcId, controller)
        try {
          return await client.fetch(payload.query ?? '', payload.params ?? {}, {
            ...payload.options,
            signal: controller.signal,
          })
        } finally {
          this.activeFetches.delete(rpcId)
        }
      }
      case 'getDocumentExists': {
        if (!options?.getDocumentExists) {
          throw new Error('No getDocumentExists provided to ValidationWorkerProxy')
        }
        return options.getDocumentExists({id: payload.id ?? ''})
      }
      case undefined:
        throw new Error('RPC message has no method')
      default: {
        const unknownMethod: never = msg.method
        throw new Error(`Unknown RPC method: ${String(unknownMethod)}`)
      }
    }
  }

  async validate(options: WorkerValidateOptions): Promise<WorkerValidationResult> {
    await this.readyPromise
    const terminalError = this.terminalError
    if (terminalError) {
      throw terminalError
    }
    const requestId = this.nextRequestId++
    return new Promise((resolve, reject) => {
      this.pendingRequests.set(requestId, {resolve, reject, options})
      try {
        this.worker.postMessage({
          type: 'validate',
          requestId,
          document: options.document,
          customValidation: options.customValidation ?? true,
          validateReferenceTypes: options.validateReferenceTypes,
          currentUser: options.currentUser,
          environment: options.environment ?? 'cli',
          hasClient: Boolean(options.client),
          clientConfig: options.client ? getCloneableConfig(options.client) : undefined,
          hasGetDocumentExists: Boolean(options.getDocumentExists),
        })
      } catch (err) {
        this.pendingRequests.delete(requestId)
        reject(toError(err))
      }
    })
  }

  async close(): Promise<number> {
    this.terminalError ??= new Error('Validation worker was closed')
    const exitCode = await this.worker.terminate()
    this.fail(this.terminalError)
    return exitCode
  }
}
