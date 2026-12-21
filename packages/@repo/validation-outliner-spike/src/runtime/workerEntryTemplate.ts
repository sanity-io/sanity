export function generateWorkerRunnerCode(
  schemaTypesImportPath: string,
  hasNamedSchemaTypes = true,
): string {
  const schemaImportLine = hasNamedSchemaTypes
    ? `import { schemaTypes } from ${JSON.stringify(schemaTypesImportPath)};`
    : `import schemaTypes from ${JSON.stringify(schemaTypesImportPath)};`

  return `import { parentPort } from 'node:worker_threads';
import { Schema } from '@sanity/schema';
import { builtinTypes } from '@sanity/schema/_internal';
import { validateDocument } from '@sanity/validation';
${schemaImportLine}

const builtinSchema = Schema.compile({ name: 'builtin', types: builtinTypes });
const compiledSchema = Schema.compile({
  name: 'default',
  parent: builtinSchema,
  types: schemaTypes,
});

let rpcCounter = 0;
const pendingRpcs = new Map();
const activeRequests = new Map();

function createAbortError(reason) {
  return reason !== undefined ? reason : new DOMException('Aborted', 'AbortError');
}

function rpcCall(requestId, method, payload, signal) {
  if (!parentPort) {
    return Promise.reject(new Error('Validation worker requires parentPort'));
  }
  if (signal?.aborted) {
    return Promise.reject(createAbortError(signal.reason));
  }
  const rpcId = ++rpcCounter;
  return new Promise((resolve, reject) => {
    let cleanup;
    if (signal) {
      const onAbort = () => {
        if (!pendingRpcs.delete(rpcId)) return;
        parentPort.postMessage({ type: 'rpc-abort', rpcId });
        reject(createAbortError(signal.reason));
      };
      signal.addEventListener('abort', onAbort, { once: true });
      cleanup = () => signal.removeEventListener('abort', onAbort);
    }
    pendingRpcs.set(rpcId, { resolve, reject, cleanup });
    parentPort.postMessage({
      type: 'rpc',
      requestId,
      rpcId,
      method,
      payload,
    });
  });
}

function createRpcClient(requestId, initialConfig = {}) {
  const clientConfig = { ...initialConfig };
  const client = {
    clone() {
      return createRpcClient(requestId, clientConfig);
    },
    config(nextConfig) {
      if (nextConfig) {
        Object.assign(clientConfig, nextConfig);
        return client;
      }
      return { apiVersion: '2025-01-01', ...clientConfig };
    },
    withConfig(nextConfig) {
      return createRpcClient(
        requestId,
        nextConfig ? { ...clientConfig, ...nextConfig } : clientConfig,
      );
    },
    fetch(query, params, options) {
      const config = Object.keys(clientConfig).length > 0 ? { ...clientConfig } : undefined;
      let signal;
      let fetchOptions;
      if (options && typeof options === 'object') {
        const { signal: optSignal, ...rest } = options;
        signal = optSignal;
        if (Object.keys(rest).length > 0) {
          fetchOptions = rest;
        }
      }
      return rpcCall(
        requestId,
        'client.fetch',
        {
          query,
          params,
          config,
          options: fetchOptions,
          hasSignal: Boolean(signal),
        },
        signal,
      );
    },
  };
  return client;
}

if (parentPort) {
  parentPort.on('message', async (msg) => {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'rpc-response') {
      const pending = pendingRpcs.get(msg.rpcId);
      if (!pending) return;
      pendingRpcs.delete(msg.rpcId);
      pending.cleanup?.();
      if (msg.ok) {
        pending.resolve(msg.data);
      } else {
        pending.reject(new Error(msg.error || 'Worker RPC failed'));
      }
      return;
    }
    if (msg.type === 'abort') {
      activeRequests.get(msg.requestId)?.abort();
      return;
    }
    if (msg.type === 'validate') {
      const controller = msg.hasSignal ? new AbortController() : undefined;
      if (controller) {
        activeRequests.set(msg.requestId, controller);
      }
      try {
        const result = await validateDocument({
          document: msg.document,
          schema: compiledSchema,
          customValidation: msg.customValidation ?? true,
          environment: msg.environment ?? 'cli',
          validateReferenceTypes: msg.validateReferenceTypes,
          currentUser: msg.currentUser,
          signal: controller?.signal,
          client: msg.hasClient ? createRpcClient(msg.requestId) : undefined,
          getDocumentExists: msg.hasGetDocumentExists
            ? ({ id, signal }) =>
                rpcCall(
                  msg.requestId,
                  'getDocumentExists',
                  { id, hasSignal: Boolean(signal) },
                  signal,
                )
            : undefined,
        });
        parentPort.postMessage({
          type: 'result',
          requestId: msg.requestId,
          ok: true,
          result,
        });
      } catch (err) {
        parentPort.postMessage({
          type: 'result',
          requestId: msg.requestId,
          ok: false,
          error: err instanceof Error ? err.message : String(err),
        });
      } finally {
        activeRequests.delete(msg.requestId);
      }
    }
  });
  parentPort.postMessage({ type: 'ready' });
}
`
}
