import {Worker} from 'node:worker_threads'

import {type SanityDocument, type User, type ValidationMarker} from '@sanity/types'

export interface WorkerValidationClient {
  fetch<T = unknown>(
    query: string,
    params?: Record<string, unknown>,
    options?: Record<string, unknown>,
  ): Promise<T>
  withConfig?(config?: Record<string, unknown>): WorkerValidationClient
}

export interface WorkerValidateOptions {
  document: SanityDocument
  client?: WorkerValidationClient
  getDocumentExists?: (options: {id: string; signal?: AbortSignal}) => Promise<boolean>
  customValidation?: boolean
  validateReferenceTypes?: boolean
  currentUser?: Omit<User, 'role'> | null
  environment?: 'cli' | 'studio'
  signal?: AbortSignal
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
  cleanupSignal?: () => void
}

interface WorkerMessage {
  type: 'ready' | 'rpc' | 'rpc-abort' | 'result'
  requestId?: number
  rpcId?: number
  method?: 'client.fetch' | 'getDocumentExists'
  payload?: {
    query?: string
    params?: Record<string, unknown>
    config?: Record<string, unknown>
    options?: Record<string, unknown>
    hasSignal?: boolean
    id?: string
  }
  ok?: boolean
  result?: WorkerValidationResult
  error?: string
}

export class ValidationWorkerProxy {
  private readonly worker: Worker
  private readonly readyPromise: Promise<void>
  private readonly pendingRequests = new Map<number, PendingValidationRequest>()
  private readonly pendingRpcAborts = new Map<number, AbortController>()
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
        this.handleMessage(msg).catch((err: unknown) => {
          this.fail(err instanceof Error ? err : new Error(String(err)))
        })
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
    for (const [rpcId, controller] of this.pendingRpcAborts) {
      this.pendingRpcAborts.delete(rpcId)
      controller.abort(this.terminalError)
    }
    for (const [requestId, pending] of this.pendingRequests) {
      this.pendingRequests.delete(requestId)
      pending.cleanupSignal?.()
      pending.reject(this.terminalError)
    }
  }

  private async handleMessage(msg: WorkerMessage): Promise<void> {
    if (msg.type === 'result' && msg.requestId !== undefined) {
      const pending = this.pendingRequests.get(msg.requestId)
      if (!pending) return
      this.pendingRequests.delete(msg.requestId)
      pending.cleanupSignal?.()
      if (msg.ok && msg.result) {
        pending.resolve(msg.result)
      } else {
        pending.reject(new Error(msg.error ?? 'Worker validation failed'))
      }
      return
    }

    if (msg.type === 'rpc-abort' && msg.rpcId !== undefined) {
      const controller = this.pendingRpcAborts.get(msg.rpcId)
      if (controller) {
        this.pendingRpcAborts.delete(msg.rpcId)
        controller.abort()
      }
      return
    }

    if (msg.type === 'rpc' && msg.rpcId !== undefined) {
      const opts =
        msg.requestId !== undefined ? this.pendingRequests.get(msg.requestId)?.options : undefined
      const rpcController = msg.payload?.hasSignal ? new AbortController() : undefined
      if (rpcController) {
        this.pendingRpcAborts.set(msg.rpcId, rpcController)
      }
      const rpcSignal =
        opts?.signal && rpcController
          ? AbortSignal.any([opts.signal, rpcController.signal])
          : (rpcController?.signal ?? opts?.signal)
      try {
        let data: unknown
        if (msg.method === 'client.fetch') {
          if (!opts?.client) {
            throw new Error('No client provided to ValidationWorkerProxy')
          }
          const config = msg.payload?.config
          const targetClient =
            config && Object.keys(config).length > 0 && opts.client.withConfig
              ? opts.client.withConfig(config)
              : opts.client
          const rawOptions = msg.payload?.options
          const fetchOptions =
            rawOptions || rpcSignal
              ? {
                  ...rawOptions,
                  ...(rpcSignal ? {signal: rpcSignal} : undefined),
                }
              : undefined
          data = fetchOptions
            ? await targetClient.fetch(msg.payload?.query ?? '', msg.payload?.params, fetchOptions)
            : await targetClient.fetch(msg.payload?.query ?? '', msg.payload?.params)
        } else if (msg.method === 'getDocumentExists') {
          if (!opts?.getDocumentExists) {
            throw new Error('No getDocumentExists provided to ValidationWorkerProxy')
          }
          data = await opts.getDocumentExists(
            rpcSignal
              ? {id: msg.payload?.id ?? '', signal: rpcSignal}
              : {id: msg.payload?.id ?? ''},
          )
        } else {
          throw new Error(`Unknown RPC method: ${String(msg.method)}`)
        }
        if (!rpcController?.signal.aborted) {
          this.respondToRpc({type: 'rpc-response', rpcId: msg.rpcId, ok: true, data})
        }
      } catch (err) {
        if (!rpcController?.signal.aborted) {
          this.respondToRpc({
            type: 'rpc-response',
            rpcId: msg.rpcId,
            ok: false,
            error: err instanceof Error ? err.message : String(err),
          })
        }
      } finally {
        this.pendingRpcAborts.delete(msg.rpcId)
      }
    }
  }

  // The result of `client.fetch` may not be structured-cloneable and the worker may already be
  // gone. Neither may escape as an unhandled rejection: the worker would wait for a reply forever,
  // so a failed reply fails the requests that are waiting on it.
  private respondToRpc(response: Record<string, unknown>): void {
    try {
      this.worker.postMessage(response)
    } catch (err) {
      this.fail(err instanceof Error ? err : new Error(String(err)))
    }
  }

  async validate(options: WorkerValidateOptions): Promise<WorkerValidationResult> {
    options.signal?.throwIfAborted()
    await this.readyPromise
    options.signal?.throwIfAborted()
    const terminalError = this.terminalError
    if (terminalError) {
      throw terminalError
    }
    const requestId = this.nextRequestId++
    return new Promise((resolve, reject) => {
      let cleanupSignal: (() => void) | undefined
      if (options.signal) {
        const onAbort = () => {
          try {
            this.worker.postMessage({type: 'abort', requestId})
          } catch {
            // Worker already gone; terminal error will reject this request.
          }
        }
        options.signal.addEventListener('abort', onAbort, {once: true})
        cleanupSignal = () => options.signal?.removeEventListener('abort', onAbort)
      }
      this.pendingRequests.set(requestId, {resolve, reject, options, cleanupSignal})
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
          hasGetDocumentExists: Boolean(options.getDocumentExists),
          hasSignal: Boolean(options.signal),
        })
      } catch (err) {
        this.pendingRequests.delete(requestId)
        cleanupSignal?.()
        reject(err)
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
