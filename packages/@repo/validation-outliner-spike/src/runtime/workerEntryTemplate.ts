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

function rpcCall(requestId, method, payload) {
  if (!parentPort) {
    return Promise.reject(new Error('Validation worker requires parentPort'));
  }
  const rpcId = ++rpcCounter;
  return new Promise((resolve, reject) => {
    pendingRpcs.set(rpcId, { resolve, reject });
    parentPort.postMessage({
      type: 'rpc',
      requestId,
      rpcId,
      method,
      payload,
    });
  });
}

function createRpcClient(requestId) {
  const client = {
    clone() {
      return client;
    },
    config(nextConfig) {
      return nextConfig ? client : { apiVersion: '2025-01-01' };
    },
    withConfig() {
      return client;
    },
    fetch(query, params) {
      return rpcCall(requestId, 'client.fetch', { query, params });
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
          client: msg.hasClient ? createRpcClient(msg.requestId) : undefined,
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
