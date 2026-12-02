/**
 * Private internals of `sanity` that the studio does not need to render its login screen or its
 * first page: the document stack (forms and inputs, field diffs and change indicators, presence
 * overlays, comments and tasks UI) and the hooks, dialogs and helpers that render inside a tool or
 * a document.
 *
 * Import this entry only from code that is loaded lazily itself, so the studio's initial load is
 * not slowed down: a `lazy()` tool, input or document component, or a dynamic `import()` with
 * destructured names. A static import from a studio config, or from anything the config imports,
 * makes every studio download this entry before it can show the login screen. The `first-load`
 * and `shell-load` tests in the `@repo/test-exports` workspace check built studios for that.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {
  DEFAULT_ANNOTATIONS,
  DEFAULT_BLOCK_STYLES,
  DEFAULT_DECORATORS,
  DEFAULT_LIST_TYPES,
} from '@sanity/schema'
export {ChangeIndicator} from '../../core/changeIndicators/ChangeIndicator'
export {ChangeIndicatorsTracker} from '../../core/changeIndicators/tracker'
export {CommentsProvider} from '../../core/comments-v2/context/comments/CommentsProvider'
export {CommandList} from '../../core/components/commandList/CommandList'
export {DocumentVersionsStatus} from '../../core/components/documentStatus/DocumentVersionsStatus'
export {DocumentVersionsStatusIndicator} from '../../core/components/documentStatusIndicator/DocumentVersionsStatusIndicator'
export {CalendarFilter} from '../../core/components/inputs/DateFilters/calendar/CalendarFilter'
export {DatePicker} from '../../core/components/inputs/DateInputs/DatePicker'
export {PreviewCard} from '../../core/components/previewCard/PreviewCard'
export {StatusButton, type StatusButtonProps} from '../../core/components/StatusButton'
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
export {FormFieldHeaderText} from '../../core/form/components/formField/FormFieldHeaderText'
export {FormFieldSet} from '../../core/form/components/formField/FormFieldSet'
export {useFieldActions} from '../../core/form/field/actions/useFieldActions'
export {VirtualizerScrollInstanceProvider} from '../../core/form/inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'
export {getCalendarLabels} from '../../core/form/inputs/DateInputs/utils'
export {
  FormField,
  FormInput,
  MemberField,
  MemberFieldError,
  MemberFieldSet,
  ObjectInputMember,
  ObjectInputMembers,
} from '../../core/form/lazy'
export {MemberItemError} from '../../core/form/members/array/MemberItemError'
export {type MemberFieldProps} from '../../core/form/members/object/MemberField'
export {prefixPath} from '../../core/form/patch/patch'
export {createPatchChannel} from '../../core/form/patch/PatchChannel'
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
  // oxlint-disable-next-line no-deprecated -- only the boolean overload is deprecated
  useValidationStatus,
} from '../../core/hooks/useValidationStatus'
export {DocumentPreviewPresence} from '../../core/presence/DocumentPreviewPresence'
export {FieldPresence, FieldPresenceInner} from '../../core/presence/FieldPresence'
export {PresenceOverlay} from '../../core/presence/overlay/PresenceOverlay'
export {PresenceScope} from '../../core/presence/PresenceScope'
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
export {type StudioDiagnostics} from '../../core/studio/diagnostics/gatherStudioDiagnostics'
export {parseStudioDiagnostics} from '../../core/studio/diagnostics/parseStudioDiagnostics'
export {StudioDiagnosticsBridge} from '../../core/studio/diagnostics/StudioDiagnosticsBridge'
export {type UpsellDataResult} from '../../core/studio/upsell/types'
export {
  type InterpolationProp,
  UpsellDescriptionSerializer,
} from '../../core/studio/upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
export {UpsellDialog, type UpsellDialogProps} from '../../core/studio/upsell/UpsellDialog'
export {useDocumentPreviewValues} from '../../core/tasks/hooks/useDocumentPreviewValues'
export {getTargetDocument} from '../../core/util/getTargetDocument'
export {isArray} from '../../core/util/isArray'
export {useLoadable} from '../../core/util/useLoadable'
export {useVariantDocumentOperations} from '../../core/variants/hooks/useVariantDocumentOperations'
export {
  STUDIO_RESIZE_TRANSITION_TYPE,
  STUDIO_SCHEME_TRANSITION_TYPE,
  STUDIO_SKIP_TRANSITION_TYPE,
} from '../../core/viewTransitions/transitionTypes'
