// Parses a TypeScript/JavaScript module with the Babel parser the repository already installs at
// its root (`@babel/core`). TypeScript 7 ships no JavaScript API, so it cannot do this.
import {parseSync} from '@babel/core'

/**
 * A Babel AST node. Typed loosely on purpose: the package build type-checks this file, and the
 * Babel types are not portable into its declarations.
 * @typedef {{type: string, start: number, end: number, [key: string]: any}} AstNode
 */

/**
 * @param {string} text
 * @param {string} file - decides whether JSX is enabled (`.tsx`, `.jsx`, `.js`, `.mjs`)
 * @returns {{program: AstNode & {body: AstNode[]}}}
 */
export function parseModule(text, file = 'file.tsx') {
  const isTypeScript = /\.[cm]?tsx?$/.test(file)
  const jsx = /\.(?:tsx|jsx|[cm]?js)$/.test(file)
  const ast = parseSync(text, {
    filename: file,
    configFile: false,
    babelrc: false,
    sourceType: 'module',
    parserOpts: {
      plugins: [...(isTypeScript ? ['typescript'] : []), ...(jsx ? ['jsx'] : [])],
      errorRecovery: true,
    },
  })
  if (!ast) throw new Error(`Could not parse ${file}`)
  return ast
}

/**
 * Calls `visit(node, parent)` for every node of the tree, parents first.
 * @param {any} node
 * @param {(node: AstNode, parent: AstNode | null) => void} visit
 * @param {AstNode | null} [parent]
 * @returns {void}
 */
export function walk(node, visit, parent = null) {
  if (!node || typeof node.type !== 'string') return
  visit(node, parent)
  for (const key of Object.keys(node)) {
    if (
      key === 'loc' ||
      key === 'leadingComments' ||
      key === 'trailingComments' ||
      key === 'innerComments'
    ) {
      continue
    }
    const value = node[key]
    if (Array.isArray(value)) {
      for (const child of value) walk(child, visit, node)
    } else if (value && typeof value === 'object') {
      walk(value, visit, node)
    }
  }
}

/**
 * The name a specifier imports or exports: an identifier or a string literal (`'a-b'`).
 * @param {AstNode} node
 * @returns {string}
 */
export function specifierName(node) {
  return node.type === 'StringLiteral' ? node.value : node.name
}
