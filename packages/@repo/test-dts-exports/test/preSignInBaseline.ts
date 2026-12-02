/**
 * Modules on this branch that a studio config evaluates before sign-in and that still import
 * `…/lazy` or `…/structure` at runtime, keyed by their path from the repository root, each with
 * the reason it has not been fixed yet. `no-internal-imports-from-public-entries.test.ts` passes
 * them and fails when a listed module no longer imports either path, so this list only shrinks.
 * Fix a module by loading it lazily (`lazy()` or a dynamic `import()`), not by adding it here.
 */
export const PRE_SIGN_IN_BASELINE: Readonly<Record<string, {readonly reason: string}>> = {}
