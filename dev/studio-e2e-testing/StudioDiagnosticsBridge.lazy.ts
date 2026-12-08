// Lazy entry for StudioDiagnosticsBridge: `…/lazy` is only imported from code that loads after
// sign-in, so the e2e studio's config never downloads it before the login screen.
export {StudioDiagnosticsBridge as default} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
