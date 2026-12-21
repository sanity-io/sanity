import {Worker} from 'node:worker_threads'

import {type SanityDocument, type User, type ValidationMarker} from '@sanity/types'

export interface WorkerValidationClient {
  fetch: <T = unknown>(query: string, params?: Record<string, unknown>) => Promise<T>
  withConfig?: () => WorkerValidationClient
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
  type: 'ready' | 'rpc' | 'result'
  requestId?: number
  rpcId?: number
  method?: 'client.fetch' | 'getDocumentExists'
  payload?: {query?: string; params?: Record<string, unknown>; id?: string}
  ok?: boolean
  result?: WorkerValidationResult
  error?: string
}

export class ValidationWorkerProxy {
  private readonly worker: Worker
  private readonly readyPromise: Promise<void>
  private readonly pendingRequests = new Map<number, PendingValidationRequest>()
  private nextRequestId = 1

  constructor(workerEntryPath: string, execArgv?: string[]) {
    this.worker = new Worker(workerEntryPath, execArgv ? {execArgv} : undefined)
    this.readyPromise = new Promise((resolve, reject) => {
      const onError = (err: Error) => {
        reject(err)
      }
      const onMessage = (msg: WorkerMessage) => {
        if (msg?.type === 'ready') {
          this.worker.off('error', onError)
          resolve()
          return
        }
        void this.handleMessage(msg)
      }
      this.worker.once('error', onError)
      this.worker.on('message', onMessage)
    })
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

    if (msg.type === 'rpc' && msg.rpcId !== undefined) {
      const opts =
        msg.requestId !== undefined ? this.pendingRequests.get(msg.requestId)?.options : undefined
      try {
        let data: unknown
        if (msg.method === 'client.fetch') {
          if (!opts?.client) {
            throw new Error('No client provided to ValidationWorkerProxy')
          }
          data = await opts.client.fetch(msg.payload?.query ?? '', msg.payload?.params)
        } else if (msg.method === 'getDocumentExists') {
          if (!opts?.getDocumentExists) {
            throw new Error('No getDocumentExists provided to ValidationWorkerProxy')
          }
          data = await opts.getDocumentExists({id: msg.payload?.id ?? ''})
        } else {
          throw new Error(`Unknown RPC method: ${String(msg.method)}`)
        }
        this.worker.postMessage({
          type: 'rpc-response',
          rpcId: msg.rpcId,
          ok: true,
          data,
        })
      } catch (err) {
        this.worker.postMessage({
          type: 'rpc-response',
          rpcId: msg.rpcId,
          ok: false,
          error: err instanceof Error ? err.message : String(err),
        })
      }
    }
  }

  async validate(options: WorkerValidateOptions): Promise<WorkerValidationResult> {
    await this.readyPromise
    const requestId = this.nextRequestId++
    return new Promise((resolve, reject) => {
      this.pendingRequests.set(requestId, {resolve, reject, options})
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
      })
    })
  }

  async close(): Promise<number> {
    return this.worker.terminate()
  }
}
