/**
 * Private hooks of `sanity` that read studio state, such as the workspace the studio is showing.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {createHookFromObservableFactory} from '../../core/util/createHookFromObservableFactory'
export {useActiveWorkspace} from '../../core/studio/activeWorkspaceMatcher/useActiveWorkspace'
export {useColorSchemeValue} from '../../core/studio/colorScheme'
export {useDocumentOperation} from '../../core/hooks/useDocumentOperation'
export {useDocumentPairPermissions} from '../../core/store/grants/documentPairPermissions'
export {useDocumentPresence} from '../../core/store/presence/useDocumentPresence'
export {useDocumentValues} from '../../core/store/document/hooks/useDocumentValues'
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {useDocumentVersionInfo} from '../../core/releases/store/useDocumentVersionInfo'
export {useEditState} from '../../core/hooks/useEditState'
export {useFormCallbacks} from '../../core/form/studio/contexts/FormCallbacks'
export {useRelativeTime} from '../../core/hooks/useRelativeTime'
export {useResolveInitialValueForType} from '../../core/store/document/useResolveInitialValueForType'
export {useSyncState} from '../../core/hooks/useSyncState'
export {useUnstableObserveDocument} from '../../core/preview/useObserveDocument'
export {useUserColorManager} from '../../core/user-color/hooks'
// oxlint-disable-next-line no-deprecated -- only the boolean overload is deprecated
export {useValidationStatus} from '../../core/hooks/useValidationStatus'
export {useWorkspaces} from '../../core/studio/workspaces/useWorkspaces'
export {useWorkspaceSchemaId} from '../../core/hooks/useWorkspaceSchemaId'
