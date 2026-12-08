/**
 * Private internals of `sanity` that a studio needs before the user has signed in, at the path
 * Studio v7 exports them from, so one plugin version can import them on v6 and v7. Each export
 * re-exports the module that implements it on v6, never a copy of it.
 *
 * On v7 this subpath is kept small because a studio loads it, and every module its config
 * imports, before it renders the login screen. Code that only runs after sign-in imports from the
 * other subpaths instead.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {TextWithTone, type TextWithToneProps} from '../../core/components/textWithTone/TextWithTone'
export {
  StudioDiagnosticsBridge,
  type StudioDiagnosticsBridgeApi,
} from '../../core/studio/diagnostics/StudioDiagnosticsBridge'
