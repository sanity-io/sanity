/**
 * Private internals of `sanity` that only code behind a lazy boundary uses: the document stack
 * (forms and inputs, field diffs and change indicators, presence overlays, comments and tasks
 * UI, document panes and other structure panes) and the hooks and dialogs that render inside a
 * tool or a document.
 *
 * A studio renders its shell (the navbar, the tool menu and a tool that is not found) without any
 * of this, so this subpath must never be part of what a studio loads to render `/404`. Import it
 * only from code that is loaded lazily itself: a `lazy()` tool, input or document component, or a
 * dynamic `import()` with destructured names. The `shell-load` test in the `@repo/test-exports`
 * workspace checks built studios for a static import of this subpath.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {ChangeIndicator} from '../../core/changeIndicators/ChangeIndicator'
export {ChangeIndicatorsTracker} from '../../core/changeIndicators/tracker'
export {CommentsProvider} from '../../core/comments-v2/context/comments/CommentsProvider'
export {CommentsProvider as CommentsProviderLegacy} from '../../core/comments/context/comments/CommentsProvider'
export {CommentsEnabledProvider as CommentsEnabledProviderLegacy} from '../../core/comments/context/enabled/CommentsEnabledProvider'
export {useCommentsEnabled as useCommentsEnabledLegacy} from '../../core/comments/hooks/useCommentsEnabled'
export {DocumentVersionsStatus} from '../../core/components/documentStatus/DocumentVersionsStatus'
export {DocumentVersionsStatusIndicator} from '../../core/components/documentStatusIndicator/DocumentVersionsStatusIndicator'
export {CalendarFilter} from '../../core/components/inputs/DateFilters/calendar/CalendarFilter'
export {DatePicker} from '../../core/components/inputs/DateInputs/DatePicker'
export {TimeZoneButton} from '../../core/components/timeZone/timeZoneButton/TimeZoneButton'
export {FormFieldHeaderText} from '../../core/form/components/formField/FormFieldHeaderText'
export {FormFieldSet} from '../../core/form/components/formField/FormFieldSet'
export {useFieldActions} from '../../core/form/field/actions/useFieldActions'
export {getCalendarLabels} from '../../core/form/inputs/DateInputs/utils'
export {
  MemberFieldSet,
  ObjectInputMembers,
  FormBuilder,
  FormField,
  FormInput,
  MemberField,
  MemberFieldError,
  ObjectInputMember,
} from '../../core/form/lazy'
export {type MemberFieldProps} from '../../core/form/members/object/MemberField'
export {prefixPath} from '../../core/form/patch/patch'
export {type DocumentFormNode} from '../../core/form/store/types/nodes'
export {
  type FormCallbacksValue,
  FormCallbacksProvider,
} from '../../core/form/studio/contexts/FormCallbacks'
export {useDocumentForm} from '../../core/form/useDocumentForm'
export {fromMutationPatches} from '../../core/form/utils/mutationPatch'
export {PerspectiveProvider} from '../../core/perspective/PerspectiveProvider'
export {DocumentPreviewPresence} from '../../core/presence/DocumentPreviewPresence'
export {FieldPresence, FieldPresenceInner} from '../../core/presence/FieldPresence'
export {PresenceOverlay} from '../../core/presence/overlay/PresenceOverlay'
export {PresenceScope} from '../../core/presence/PresenceScope'
export {useDocumentPreviewValues} from '../../core/tasks/hooks/useDocumentPreviewValues'
export {Pane} from '../../structure/components/pane/Pane'
export {
  StructureToolProvider,
  type StructureToolProviderProps,
} from '../../structure/StructureToolProvider'
export {useStructureTool} from '../../structure/useStructureTool'
export {MemberItemError} from '../../core/form/members/array/MemberItemError'
export {VirtualizerScrollInstanceProvider} from '../../core/form/inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'
export {createPatchChannel} from '../../core/form/patch/PatchChannel'
// oxlint-disable-next-line no-deprecated -- deprecated API stays available on the internals entry until it is removed
export {DocumentStatus} from '../../core/components/documentStatus/DocumentStatus'
// oxlint-disable-next-line no-deprecated -- deprecated API stays available on the internals entry until it is removed
export {DocumentStatusIndicator} from '../../core/components/documentStatusIndicator/DocumentStatusIndicator'
export {useCommentsMode as useCommentsModeLegacy} from '../../core/comments/hooks/useCommentsMode'
export {StatusButton, type StatusButtonProps} from '../../core/components/StatusButton'
