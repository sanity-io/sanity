/**
 * Private internals of `sanity` that the login screen and the first tool page do not use: forms
 * and inputs, field diffs and change indicators, presence, previews, comments UI, document hooks and
 * everything else that renders after a studio has loaded. Studio v7 exports them from the same
 * path, so one plugin version can import them on v6 and v7. Each export re-exports the module that
 * implements it on v6, never a copy of it.
 *
 * Import this entry only from code that is loaded lazily itself: a `lazy()` tool, input or
 * document component, or a dynamic `import()` with destructured names. Importing it from a studio
 * config, or from anything a config imports up front, makes every studio download it before the
 * login screen and slows down the first load.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

import {CommentsProvider} from '../../core/comments/context/comments/CommentsProvider'
import {CommentsEnabledProvider} from '../../core/comments/context/enabled/CommentsEnabledProvider'
import {useCommentsEnabled} from '../../core/comments/hooks/useCommentsEnabled'
import {useCommentsMode} from '../../core/comments/hooks/useCommentsMode'

export {ChangeIndicator} from '../../core/changeIndicators/ChangeIndicator'
export {ChangeIndicatorsTracker} from '../../core/changeIndicators/tracker'
export {CommandList} from '../../core/components/commandList/CommandList'
export {DocumentVersionsStatus} from '../../core/components/documentStatus/DocumentVersionsStatus'
export {DocumentVersionsStatusIndicator} from '../../core/components/documentStatusIndicator/DocumentVersionsStatusIndicator'
export {CalendarFilter} from '../../core/components/inputs/DateFilters/calendar/CalendarFilter'
export {DatePicker} from '../../core/components/inputs/DateInputs/DatePicker'
export {PreviewCard} from '../../core/components/previewCard/PreviewCard'
export {TimeZoneButton} from '../../core/components/timeZone/timeZoneButton/TimeZoneButton'
export {useZIndex} from '../../core/components/zOffsets/useZIndex'
export {type NavbarAction} from '../../core/config/studio/types'
export {DiffFromTo} from '../../core/field/diff/components/DiffFromTo'
export {
  findIndex,
  getValueAtPath,
  pathsAreEqual,
  pathToString,
  stringToPath,
} from '../../core/field/paths/helpers'
export {type Diff, type DiffProps, type ObjectDiff} from '../../core/field/types'
export {FormInput} from '../../core/form/components/FormInput'
export {FormField} from '../../core/form/components/formField/FormField'
export {FormFieldHeaderText} from '../../core/form/components/formField/FormFieldHeaderText'
export {FormFieldSet} from '../../core/form/components/formField/FormFieldSet'
export {useFieldActions} from '../../core/form/field/actions/useFieldActions'
export {getCalendarLabels} from '../../core/form/inputs/DateInputs/utils'
export {VirtualizerScrollInstanceProvider} from '../../core/form/inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'
export {MemberItemError} from '../../core/form/members/array/MemberItemError'
export {MemberField, type MemberFieldProps} from '../../core/form/members/object/MemberField'
export {MemberFieldError} from '../../core/form/members/object/MemberFieldError'
export {MemberFieldSet} from '../../core/form/members/object/MemberFieldset'
export {ObjectInputMember} from '../../core/form/members/object/ObjectInputMember'
export {ObjectInputMembers} from '../../core/form/members/object/ObjectInputMembers'
export {createPatchChannel} from '../../core/form/patch/PatchChannel'
export {prefixPath} from '../../core/form/patch/patch'
export {type DocumentFormNode} from '../../core/form/store/types/nodes'
export {
  FormCallbacksProvider,
  type FormCallbacksValue,
  useFormCallbacks,
} from '../../core/form/studio/contexts/FormCallbacks'
export {useDocumentForm} from '../../core/form/useDocumentForm'
export {fromMutationPatches} from '../../core/form/utils/mutationPatch'
export {useConnectionState} from '../../core/hooks/useConnectionState'
export {useDocumentOperation} from '../../core/hooks/useDocumentOperation'
export {useEditState} from '../../core/hooks/useEditState'
export {useSyncState} from '../../core/hooks/useSyncState'
export {getTargetSiblings} from '../../core/hooks/useTargetDocumentState'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  useValidationStatus,
} from '../../core/hooks/useValidationStatus'
export {DocumentPreviewPresence} from '../../core/presence/DocumentPreviewPresence'
export {FieldPresence, FieldPresenceInner} from '../../core/presence/FieldPresence'
export {PresenceScope} from '../../core/presence/PresenceScope'
export {PresenceOverlay} from '../../core/presence/overlay/PresenceOverlay'
export {Preview} from '../../core/preview/components/Preview'
export {SanityDefaultPreview} from '../../core/preview/components/SanityDefaultPreview'
export {type Id} from '../../core/preview/types'
export {useUnstableObserveDocument} from '../../core/preview/useObserveDocument'
export {useValuePreview} from '../../core/preview/useValuePreview'
export {getPreviewStateObservable} from '../../core/preview/utils/getPreviewStateObservable'
export {getPreviewValueWithFallback} from '../../core/preview/utils/getPreviewValueWithFallback'
export {useDocumentValues} from '../../core/store/document/hooks/useDocumentValues'
export {useResolveInitialValueForType} from '../../core/store/document/useResolveInitialValueForType'
export {type EventsStore} from '../../core/store/events/types'
export {useEventsStore} from '../../core/store/events/useEventsStore'
export {useDocumentPairPermissions} from '../../core/store/grants/documentPairPermissions'
export {type DocumentPresence, type PresenceLocation} from '../../core/store/presence/types'
export {useDocumentPresence} from '../../core/store/presence/useDocumentPresence'
export {DiagnosticsReport} from '../../core/studio/components/navbar/resources/DiagnosticsReport'
export {StudioDiagnosticsBridge} from '../../core/studio/diagnostics/StudioDiagnosticsBridge'
export {type StudioDiagnostics} from '../../core/studio/diagnostics/gatherStudioDiagnostics'
export {parseStudioDiagnostics} from '../../core/studio/diagnostics/parseStudioDiagnostics'
export {UpsellDialog, type UpsellDialogProps} from '../../core/studio/upsell/UpsellDialog'
export {type UpsellDataResult} from '../../core/studio/upsell/types'
export {
  type InterpolationProp,
  UpsellDescriptionSerializer,
} from '../../core/studio/upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
export {useDocumentPreviewValues} from '../../core/tasks/hooks/useDocumentPreviewValues'
export {getTargetDocument} from '../../core/util/getTargetDocument'
export {isArray} from '../../core/util/isArray'
export {useLoadable} from '../../core/util/useLoadable'
export {useVariantDocumentOperations} from '../../core/variants/hooks/useVariantDocumentOperations'
export {
  DEFAULT_ANNOTATIONS,
  DEFAULT_BLOCK_STYLES,
  DEFAULT_DECORATORS,
  DEFAULT_LIST_TYPES,
} from '@sanity/schema'

/**
 * `CommentsProvider`, at the name Studio v7 exports it under.
 *
 * @internal
 */
export const CommentsProviderLegacy: typeof CommentsProvider = CommentsProvider

/**
 * `CommentsEnabledProvider`, at the name Studio v7 exports it under.
 *
 * @internal
 */
export const CommentsEnabledProviderLegacy: typeof CommentsEnabledProvider = CommentsEnabledProvider

/**
 * `useCommentsEnabled`, at the name Studio v7 exports it under.
 *
 * @internal
 */
export const useCommentsEnabledLegacy: typeof useCommentsEnabled = useCommentsEnabled

/**
 * `useCommentsMode`, at the name Studio v7 exports it under.
 *
 * @internal
 */
export const useCommentsModeLegacy: typeof useCommentsMode = useCommentsMode
