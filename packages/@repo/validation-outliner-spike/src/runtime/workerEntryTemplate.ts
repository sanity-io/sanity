/** @param schemaTypesImport - Code that defines `schemaTypes`. */
export function generateWorkerRunnerCode(schemaTypesImport: string): string {
  return `import { parentPort } from 'node:worker_threads';
import { Schema } from '@sanity/schema';
import { builtinTypes } from '@sanity/schema/_internal';
import { validateDocument } from '@sanity/validation';
${schemaTypesImport}

const builtinSchema = Schema.compile({ name: 'builtin', types: builtinTypes });
const compiledSchema = Schema.compile({
  name: 'default',
  parent: builtinSchema,
  types: schemaTypes,
});

let rpcCounter = 0;
const pendingRpcs = new Map();

function rpcCall(requestId, method, payload, signal) {
  if (!parentPort) {
    return Promise.reject(new Error('Validation worker requires parentPort'));
  }
  if (signal?.aborted) {
    return Promise.reject(signal.reason);
  }
  const rpcId = ++rpcCounter;
  return new Promise((resolve, reject) => {
    const settle = (callback) => (value) => {
      pendingRpcs.delete(rpcId);
      signal?.removeEventListener('abort', onAbort);
      callback(value);
    };
    const pending = { resolve: settle(resolve), reject: settle(reject) };
    const onAbort = () => {
      pending.reject(signal.reason);
      parentPort.postMessage({ type: 'rpc-abort', requestId, rpcId });
    };
    pendingRpcs.set(rpcId, pending);
    signal?.addEventListener('abort', onAbort, { once: true });
    try {
      parentPort.postMessage({ type: 'rpc', requestId, rpcId, method, payload });
    } catch (err) {
      pending.reject(err);
    }
  });
}

// The real client stays on the host. This one records each configuration it is given, in order, so
// the host can apply the same \`withConfig\` calls to the real client before it fetches.
function createRpcClient(request, initialConfigs) {
  let configs = initialConfigs;
  const client = {
    clone() {
      return createRpcClient(request, configs);
    },
    config(nextConfig) {
      if (nextConfig === undefined) {
        return Object.assign({}, request.clientConfig, ...configs);
      }
      configs = [...configs, nextConfig];
      return client;
    },
    withConfig(nextConfig) {
      return createRpcClient(request, nextConfig ? [...configs, nextConfig] : configs);
    },
    fetch(query, params, options) {
      const { signal, ...fetchOptions } = options ?? {};
      return rpcCall(
        request.requestId,
        'client.fetch',
        { query, params, options: fetchOptions, configs },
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
      if (msg.ok) {
        pending.resolve(msg.data);
      } else {
        pending.reject(new Error(msg.error || 'Worker RPC failed'));
      }
      return;
    }
    if (msg.type === 'validate') {
      try {
        const result = await validateDocument({
          document: msg.document,
          schema: compiledSchema,
          customValidation: msg.customValidation ?? true,
          environment: msg.environment ?? 'cli',
          validateReferenceTypes: msg.validateReferenceTypes,
          currentUser: msg.currentUser,
          client: msg.hasClient ? createRpcClient(msg, []) : undefined,
          getDocumentExists: msg.hasGetDocumentExists
            ? ({ id }) => rpcCall(msg.requestId, 'getDocumentExists', { id })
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
      }
    }
  });
  parentPort.postMessage({ type: 'ready' });
}
`
}
