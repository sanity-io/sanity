/**
 * Oxlint JS plugin enforcing Mode 1's strict UI-free validation boundary
 * on `*.validation.{ts,mts,js,mjs}` files (and any helper modules placed under a validation folder).
 *
 * Rules:
 * - `ui-free-imports`: disallows runtime UI, Studio, JSX, and stylesheet/asset imports.
 * - `no-current-user`: disallows `.currentUser` access and `{currentUser}` destructuring.
 * - `no-browser-globals`: disallows unbound DOM/browser globals (`window`, `document`, `localStorage`, etc.)
 *   while allowing shadowed local bindings such as `({document}) => ...` in validation callbacks.
 */

import {BANNED_BROWSER_GLOBALS, classifyBannedImport} from '../enforce/policy.mjs'

/** @param {any} node */
function isTypeOnly(node) {
  if (node.importKind === 'type' || node.exportKind === 'type') return true
  const specifiers = node.specifiers ?? []
  return (
    specifiers.length > 0 &&
    specifiers.every((s) => s.importKind === 'type' || s.exportKind === 'type')
  )
}

/** @param {any} context @param {any} node */
function getScopeSafe(context, node) {
  if (context.sourceCode && typeof context.sourceCode.getScope === 'function') {
    return context.sourceCode.getScope(node)
  }
  if (typeof context.getScope === 'function') {
    return context.getScope()
  }
  return null
}

/** @param {any} def */
function isAmbientDefinition(def) {
  return def?.node?.declare === true || def?.parent?.declare === true
}

/** @param {any} scope @param {string} name */
function isLocallyBound(scope, name) {
  let curr = scope
  while (curr) {
    if (curr.set && typeof curr.set.has === 'function' && curr.set.has(name)) {
      const variable = curr.set.get(name)
      // Built-in global variables synthesized on the global scope have `defs.length === 0`.
      // Ambient `declare` declarations define a name but emit no runtime binding.
      if (variable && Array.isArray(variable.defs) && variable.defs.length > 0) {
        if (variable.defs.some((def) => !isAmbientDefinition(def))) return true
        curr = curr.upper
        continue
      }
      if (curr.type !== 'global') {
        return true
      }
    }
    curr = curr.upper
  }
  return false
}

const uiFreeImportsRule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow UI, Studio, JSX, and stylesheet imports inside strict validation modules',
    },
    messages: {
      bannedImport: '{{reason}}',
      bannedJsx: 'JSX syntax is forbidden inside strict validation modules.',
    },
    schema: [],
  },
  create(context) {
    /** @param {any} node */
    function checkStaticImportOrExport(node) {
      if (!node.source || typeof node.source.value !== 'string' || isTypeOnly(node)) return
      const result = classifyBannedImport(node.source.value)
      if (result.banned) {
        context.report({
          node: node.source,
          messageId: 'bannedImport',
          data: {reason: result.reason},
        })
      }
    }

    return {
      ImportDeclaration: checkStaticImportOrExport,
      ExportNamedDeclaration: checkStaticImportOrExport,
      ExportAllDeclaration: checkStaticImportOrExport,
      ImportExpression(node) {
        if (node.source?.type === 'Literal' && typeof node.source.value === 'string') {
          const result = classifyBannedImport(node.source.value)
          if (result.banned) {
            context.report({
              node: node.source,
              messageId: 'bannedImport',
              data: {reason: result.reason},
            })
          }
        }
      },
      JSXElement(node) {
        context.report({node, messageId: 'bannedJsx'})
      },
      JSXFragment(node) {
        context.report({node, messageId: 'bannedJsx'})
      },
    }
  },
}

const noCurrentUserRule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow `currentUser` inside server/strict validation modules (use ACLs instead)',
    },
    messages: {
      currentUser:
        '`currentUser` is unsupported in server-side/strict validation modules (validation sits above user roles; use Sanity ACLs for role-based permissions).',
    },
    schema: [],
  },
  create(context) {
    return {
      MemberExpression(node) {
        if (
          (!node.computed &&
            node.property?.type === 'Identifier' &&
            node.property.name === 'currentUser') ||
          (node.computed &&
            node.property?.type === 'Literal' &&
            node.property.value === 'currentUser')
        ) {
          context.report({node, messageId: 'currentUser'})
        }
      },
      ObjectPattern(node) {
        for (const prop of node.properties ?? []) {
          if (prop.type !== 'Property') continue
          if (
            (!prop.computed &&
              prop.key?.type === 'Identifier' &&
              prop.key.name === 'currentUser') ||
            (prop.key?.type === 'Literal' && prop.key.value === 'currentUser')
          ) {
            context.report({node: prop, messageId: 'currentUser'})
          }
        }
      },
    }
  },
}

function isAssignmentTarget(pattern) {
  let top = pattern
  while (top.parent) {
    const up = top.parent
    const continuesPattern =
      up.type === 'ObjectPattern' ||
      up.type === 'ArrayPattern' ||
      up.type === 'RestElement' ||
      (up.type === 'Property' && up.value === top && up.parent?.type === 'ObjectPattern') ||
      (up.type === 'AssignmentPattern' && up.left === top)
    if (!continuesPattern) break
    top = up
  }
  const owner = top.parent
  if (!owner) return false
  return (
    (owner.type === 'AssignmentExpression' && owner.left === top) ||
    ((owner.type === 'ForInStatement' || owner.type === 'ForOfStatement') && owner.left === top)
  )
}

const RUNTIME_TS_WRAPPERS = new Set([
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'TSTypeAssertion',
  'TSInstantiationExpression',
])

const noBrowserGlobalsRule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow free browser/DOM global references inside headless validation modules',
    },
    messages: {
      browserGlobal:
        'Browser/DOM global `{{name}}` is forbidden inside headless validation modules.',
    },
    schema: [],
  },
  create(context) {
    return {
      Identifier(node) {
        if (!BANNED_BROWSER_GLOBALS.has(node.name)) return

        const parent = node.parent
        if (!parent) return

        // Ignore non-computed property names (`ctx.location`, `{document: doc}` when non-shorthand)
        if (parent.type === 'MemberExpression' && parent.property === node && !parent.computed) {
          return
        }
        if (
          parent.type === 'Property' &&
          parent.key === node &&
          !parent.computed &&
          !parent.shorthand
        ) {
          return
        }
        // Ignore declaration sites
        if (
          ((parent.type === 'VariableDeclarator' ||
            parent.type === 'FunctionDeclaration' ||
            parent.type === 'FunctionExpression' ||
            parent.type === 'ClassDeclaration' ||
            parent.type === 'ClassExpression') &&
            parent.id === node) ||
          parent.type === 'ImportSpecifier' ||
          parent.type === 'ImportDefaultSpecifier' ||
          parent.type === 'ImportNamespaceSpecifier' ||
          parent.type === 'ExportAllDeclaration' ||
          // In `export {window}` one identifier is both `local` and `exported`: it reads the global.
          (parent.type === 'ExportSpecifier' &&
            parent.exported === node &&
            parent.local !== node) ||
          (parent.type === 'ExportSpecifier' && parent.parent?.source) ||
          ((parent.type === 'MethodDefinition' ||
            parent.type === 'PropertyDefinition' ||
            parent.type === 'AccessorProperty') &&
            parent.key === node &&
            !parent.computed)
        ) {
          return
        }
        // Ignore TypeScript type annotations, but not the wrappers that still evaluate their operand
        if (
          typeof parent.type === 'string' &&
          parent.type.startsWith('TS') &&
          !RUNTIME_TS_WRAPPERS.has(parent.type)
        ) {
          return
        }

        // A shorthand pattern key repeats its value, which is checked on its own
        if (parent.type === 'Property' && parent.key === node && parent.value !== node) {
          return
        }

        // Ignore function parameter bindings (including destructuring patterns),
        // while keeping default value expressions (`const { a = window.x } = y`) checked.
        let prev = node
        let curr = parent
        while (curr) {
          if (curr.type === 'AssignmentPattern' && curr.right === prev) {
            break
          }
          if (curr.type === 'Property' && curr.computed && curr.key === prev) {
            break
          }
          if (
            curr.type === 'ObjectPattern' ||
            curr.type === 'ArrayPattern' ||
            curr.type === 'RestElement' ||
            (curr.type === 'AssignmentPattern' && curr.left === prev)
          ) {
            // `({document} = ctx)` assigns to the existing binding, so the name is still a reference
            if (!isAssignmentTarget(curr)) return
            break
          }
          if (
            curr.type === 'FunctionDeclaration' ||
            curr.type === 'FunctionExpression' ||
            curr.type === 'ArrowFunctionExpression' ||
            curr.type === 'BlockStatement'
          ) {
            break
          }
          prev = curr
          curr = curr.parent
        }

        const scope = getScopeSafe(context, node)
        if (scope && isLocallyBound(scope, node.name)) {
          return
        }

        context.report({
          node,
          messageId: 'browserGlobal',
          data: {name: node.name},
        })
      },
    }
  },
}

export default {
  meta: {name: '@repo/validation-boundary'},
  rules: {
    'ui-free-imports': uiFreeImportsRule,
    'no-current-user': noCurrentUserRule,
    'no-browser-globals': noBrowserGlobalsRule,
  },
}
