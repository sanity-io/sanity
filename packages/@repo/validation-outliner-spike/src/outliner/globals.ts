/** Globals that browsers, workers and Node.js all define. */
export const SAFE_PURE_GLOBALS = new Set<string>([
  'AbortController',
  'AbortSignal',
  'AggregateError',
  'Array',
  'ArrayBuffer',
  'Atomics',
  'BigInt',
  'BigInt64Array',
  'BigUint64Array',
  'Blob',
  'Boolean',
  'BroadcastChannel',
  'CompressionStream',
  'Crypto',
  'CryptoKey',
  'DOMException',
  'DataView',
  'Date',
  'DecompressionStream',
  'Error',
  'EvalError',
  'EventTarget',
  'File',
  'FinalizationRegistry',
  'Float32Array',
  'Float64Array',
  'FormData',
  'Function',
  'Headers',
  'Infinity',
  'Int16Array',
  'Int32Array',
  'Int8Array',
  'Intl',
  'Iterator',
  'JSON',
  'Map',
  'Math',
  'MessageChannel',
  'MessagePort',
  'NaN',
  'Number',
  'Object',
  'Promise',
  'Proxy',
  'RangeError',
  'ReadableStream',
  'ReferenceError',
  'Reflect',
  'RegExp',
  'Request',
  'Response',
  'Set',
  'SharedArrayBuffer',
  'String',
  'SubtleCrypto',
  'Symbol',
  'SyntaxError',
  'TextDecoder',
  'TextDecoderStream',
  'TextEncoder',
  'TextEncoderStream',
  'TransformStream',
  'TypeError',
  'URIError',
  'URL',
  'URLSearchParams',
  'Uint16Array',
  'Uint32Array',
  'Uint8Array',
  'Uint8ClampedArray',
  'WeakMap',
  'WeakRef',
  'WeakSet',
  'WebAssembly',
  'WebSocket',
  'WritableStream',
  'arguments',
  'atob',
  'btoa',
  'clearInterval',
  'clearTimeout',
  'console',
  'crypto',
  'decodeURI',
  'decodeURIComponent',
  'encodeURI',
  'encodeURIComponent',
  'fetch',
  'isFinite',
  'isNaN',
  'parseFloat',
  'parseInt',
  'performance',
  'queueMicrotask',
  'setInterval',
  'setTimeout',
  'structuredClone',
  'undefined',
])

export const FORBIDDEN_DOM_GLOBALS = new Set<string>([
  'CustomEvent',
  'DOMParser',
  'Document',
  'Element',
  'Event',
  'HTMLElement',
  'IntersectionObserver',
  'MutationObserver',
  'Node',
  'ResizeObserver',
  'Window',
  'XMLHttpRequest',
  'alert',
  'cancelAnimationFrame',
  'confirm',
  'cookieStore',
  'document',
  'getComputedStyle',
  'history',
  'indexedDB',
  'localStorage',
  'location',
  'matchMedia',
  'navigator',
  'prompt',
  'requestAnimationFrame',
  'screen',
  'self',
  'sessionStorage',
  'window',
])

const FORBIDDEN_UI_EXACT_PACKAGES = new Set<string>([
  '@portabletext/editor',
  '@portabletext/react',
  '@sanity/icons',
  '@sanity/logos',
  '@sanity/ui',
  'framer-motion',
  'motion',
  'react',
  'react-dom',
  'react-is',
  'react-rx',
  'sanity',
  'styled-components',
  'ui5',
])

const FORBIDDEN_UI_PREFIXES = [
  '@emotion/',
  '@portabletext/plugin-',
  '@sanity/icons/',
  '@sanity/ui/',
  'react-dom/',
  'react/',
  'sanity/',
]

const FORBIDDEN_ASSET_EXT_RE =
  /\.(?:css|scss|sass|less|styl|svg|png|jpe?g|gif|webp|woff2?)(?:\?.*)?$/i

const KNOWN_PURE_PACKAGES = new Set<string>([
  '@portabletext/toolkit',
  '@portabletext/types',
  '@sanity/client',
  '@sanity/id-utils',
  '@sanity/schema',
  '@sanity/types',
  '@sanity/util',
  '@sanity/validation',
  'date-fns',
  'dequal',
  'groq',
  'lodash-es',
  'rxjs',
  'zod',
])

export const IMPURE_STUDIO_OR_HOOK_NAMES = new Set<string>([
  'currentUser',
  'getStudioCurrentUser',
  'useClient',
  'useColorScheme',
  'useCurrentUser',
  'useDocumentOperation',
  'useFormValue',
  'useSchema',
  'useToast',
  'useValidationStatus',
  'useWorkspace',
])

/** Whether a name stands for the user or the runtime of a Studio session. */
export function isStudioBindingName(name: string): boolean {
  return name === 'currentUser' || IMPURE_STUDIO_OR_HOOK_NAMES.has(name)
}

export const REACT_HOOK_NAME_RE = /^use[A-Z]/

export function isForbiddenUiSpecifier(specifier: string): boolean {
  if (FORBIDDEN_ASSET_EXT_RE.test(specifier)) {
    return true
  }
  if (FORBIDDEN_UI_EXACT_PACKAGES.has(specifier)) {
    return true
  }
  return FORBIDDEN_UI_PREFIXES.some((prefix) => specifier.startsWith(prefix))
}

export function isKnownPureSpecifier(specifier: string, extraPurePackages?: string[]): boolean {
  if (KNOWN_PURE_PACKAGES.has(specifier)) {
    return true
  }
  for (const pkg of KNOWN_PURE_PACKAGES) {
    if (specifier.startsWith(`${pkg}/`)) {
      return true
    }
  }
  if (extraPurePackages) {
    for (const pkg of extraPurePackages) {
      if (specifier === pkg || specifier.startsWith(`${pkg}/`)) {
        return true
      }
    }
  }
  return false
}

export function computeLineColumn(source: string, offset: number): {line: number; column: number} {
  let line = 1
  let lastNewline = -1
  const bounded = Math.min(Math.max(0, offset), source.length)
  for (let i = 0; i < bounded; i++) {
    if (source.charCodeAt(i) === 10) {
      line++
      lastNewline = i
    }
  }
  return {line, column: bounded - lastNewline}
}

/** Whether a package only exists to read the environment that code runs in. */
export function isEnvironmentModule(specifier: string): boolean {
  return specifier === 'process' || specifier === 'node:process'
}

/**
 * Names the browser global a `globalThis` access reaches, or returns `null` when the access is safe.
 * A `null` property is a use that cannot be read statically (an alias, a rest element, a dynamic
 * key, an argument), and `globalThis.globalThis` only leads back to one, so both are rejected.
 */
export function getForbiddenGlobalThisAccess(access: {
  objectName: string
  propertyName: string | null
}): string | null {
  if (access.objectName !== 'globalThis') return null
  if (access.propertyName === null || access.propertyName === 'globalThis') return 'globalThis'
  return FORBIDDEN_DOM_GLOBALS.has(access.propertyName) ? `globalThis.${access.propertyName}` : null
}

/** Packages whose functions do not change the values a schema or component passes to them. */
const READING_PACKAGES = new Set<string>(['react', 'sanity'])

/** Whether functions of the package may change what they are given. */
export const isOpaquePackage = (source: string) =>
  !READING_PACKAGES.has(source) && !isKnownPureSpecifier(source)

/** Methods of the rule builder with a callback that gets the value and the validation context. */
export const RULE_CALLBACK_METHODS = new Set(['custom', 'media'])
