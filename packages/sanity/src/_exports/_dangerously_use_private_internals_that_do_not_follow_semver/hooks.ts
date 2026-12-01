/**
 * Private hooks of `sanity` that read studio state, such as the workspace the studio is showing.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {useActiveWorkspace} from '../../core/studio/activeWorkspaceMatcher/useActiveWorkspace'
export {useDocumentOperation} from '../../core/hooks/useDocumentOperation'
export {useDocumentPresence} from '../../core/store/presence/useDocumentPresence'
export {useRelativeTime} from '../../core/hooks/useRelativeTime'
// oxlint-disable-next-line no-deprecated -- only the boolean overload is deprecated
export {useValidationStatus} from '../../core/hooks/useValidationStatus'
