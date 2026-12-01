/**
 * Private internals of `sanity` that only code behind a lazy boundary uses (forms and inputs, field
 * diffs and change indicators, presence, comments UI, document panes), at the path Studio v7
 * exports them from, so one plugin version can import them on v6 and v7. Each export re-exports the
 * module that implements it on v6, never a copy of it.
 *
 * On v7 this subpath must never be part of what a studio loads to render its shell, so import it
 * only from code that is loaded lazily itself: a `lazy()` tool, input or document component, or a
 * dynamic `import()` with destructured names.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {ChangeFieldWrapper} from '../../core/changeIndicators/ChangeFieldWrapper'
export {
  type ChangeIndicatorProps,
  ChangeIndicator,
} from '../../core/changeIndicators/ChangeIndicator'
export {type ConnectorContextValue} from '../../core/changeIndicators/ConnectorContext'
export {
  ChangeConnectorRoot,
  type ChangeConnectorRootProps,
} from '../../core/changeIndicators/overlay/ChangeConnectorRoot'
export {
  ChangeIndicatorsTracker,
  useChangeIndicatorsReportedValues,
  useChangeIndicatorsReporter,
} from '../../core/changeIndicators/tracker'
export {
  type ChangeIndicatorTrackerContextValue,
  type TrackedArea,
  type TrackedChange,
} from '../../core/changeIndicators/types'
export {
  CommentDisabledIcon,
  CommentDisabledIcon as CommentDisabledIconLegacy,
} from '../../core/comments/components/icons/CommentDisabledIcon'
export {CommentDeleteDialog as CommentDeleteDialogLegacy} from '../../core/comments/components/CommentDeleteDialog'
export {CommentsList as CommentsListLegacy} from '../../core/comments/components/list/CommentsList'
export {
  CommentInput,
  type CommentInputHandle,
  type CommentInputProps,
  CommentInput as CommentInputLegacy,
  type CommentInputHandle as CommentInputHandleLegacy,
  type CommentInputProps as CommentInputPropsLegacy,
} from '../../core/comments/components/pte/comment-input/CommentInput'
export {
  CommentInlineHighlightSpan,
  CommentInlineHighlightSpan as CommentInlineHighlightSpanLegacy,
} from '../../core/comments/components/pte/CommentInlineHighlightSpan'
export {
  COMMENTS_INSPECTOR_NAME,
  COMMENTS_INSPECTOR_NAME as COMMENTS_INSPECTOR_NAME_LEGACY,
} from '../../core/comments/constants'
export {CommentsAuthoringPathProvider as CommentsAuthoringPathProviderLegacy} from '../../core/comments/context/authoring-path/CommentsAuthoringPathProvider'
export {
  CommentsProvider,
  CommentsProvider as CommentsProviderLegacy,
} from '../../core/comments/context/comments/CommentsProvider'
export {CommentsEnabledProvider as CommentsEnabledProviderLegacy} from '../../core/comments/context/enabled/CommentsEnabledProvider'
export {
  CommentsSelectedPathProvider,
  CommentsSelectedPathProvider as CommentsSelectedPathProviderLegacy,
} from '../../core/comments/context/selected-path/CommentsSelectedPathProvider'
export {
  type CommentsSelectedPath,
  type CommentsSelectedPath as CommentsSelectedPathLegacy,
} from '../../core/comments/context/selected-path/types'
export {
  hasCommentMessageValue,
  hasCommentMessageValue as hasCommentMessageValueLegacy,
  isTextSelectionComment,
  isTextSelectionComment as isTextSelectionCommentLegacy,
} from '../../core/comments/helpers'
export {useComments as useCommentsLegacy} from '../../core/comments/hooks/useComments'
export {useCommentsEnabled as useCommentsEnabledLegacy} from '../../core/comments/hooks/useCommentsEnabled'
export {
  useCommentsSelectedPath,
  useCommentsSelectedPath as useCommentsSelectedPathLegacy,
} from '../../core/comments/hooks/useCommentsSelectedPath'
export {
  useCommentsTelemetry,
  useCommentsTelemetry as useCommentsTelemetryLegacy,
} from '../../core/comments/hooks/useCommentsTelemetry'
export {
  buildCommentRangeDecorations,
  buildCommentRangeDecorations as buildCommentRangeDecorationsLegacy,
} from '../../core/comments/utils/inline-comments/buildCommentRangeDecorations'
export {
  buildRangeDecorationSelectionsFromComments,
  buildRangeDecorationSelectionsFromComments as buildRangeDecorationSelectionsFromCommentsLegacy,
} from '../../core/comments/utils/inline-comments/buildRangeDecorationSelectionsFromComments'
export {
  buildTextSelectionFromFragment,
  buildTextSelectionFromFragment as buildTextSelectionFromFragmentLegacy,
} from '../../core/comments/utils/inline-comments/buildTextSelectionFromFragment'
export {DocumentVersionIcons} from '../../core/components/documentStatus/DocumentVersionIcons'
export {DocumentVersionsStatus} from '../../core/components/documentStatus/DocumentVersionsStatus'
export {DocumentVersionsStatusIndicator} from '../../core/components/documentStatusIndicator/DocumentVersionsStatusIndicator'
export {
  CalendarFilter,
  type CalendarProps as CalendarFilterProps,
} from '../../core/components/inputs/DateFilters/calendar/CalendarFilter'
export {DatePicker} from '../../core/components/inputs/DateInputs/DatePicker'
export {
  type TrackerContextGetSnapshot,
  type TrackerContextStore,
  useTrackerStore,
  useTrackerStoreReporter,
} from '../../core/components/react-track-elements/hooks'
export {
  type IsEqualFunction,
  type Reported,
  type ReporterHook,
} from '../../core/components/react-track-elements/types'
export {
  TimeZoneButton,
  type TimeZoneButtonZoneProps,
} from '../../core/components/timeZone/timeZoneButton/TimeZoneButton'
export {useDivergenceNavigator} from '../../core/divergence/divergenceNavigator'
export {
  DocumentGroupInventory,
  type DocumentGroupInventoryHandle,
  type DocumentGroupInventoryProps,
} from '../../core/documentGroupInventory/components/DocumentGroupInventory'
export {
  DocumentGroupInventoryFeedbackAction,
  type DocumentGroupInventoryFeedbackActionProps,
} from '../../core/documentGroupInventory/components/DocumentGroupInventoryFeedbackAction'
export {
  type DocumentGroupInventoryComponents,
  type DocumentGroupInventoryPerspectiveList,
  type DocumentGroupInventoryReferencePreviewLinkProps,
} from '../../core/documentGroupInventory/types'
export {
  type DiffVisitor,
  getAnnotationAtPath,
  getAnnotationColor,
  visitDiff,
  getDiffAtPath,
} from '../../core/field/diff/annotations/helpers'
export {ChangeBreadcrumb} from '../../core/field/diff/components/ChangeBreadcrumb'
export {type ChangeListProps, ChangeList} from '../../core/field/diff/components/ChangeList'
export {
  ChangeResolver,
  type ChangeResolverProps,
  GroupChange,
} from '../../core/field/diff/components/ChangeResolver'
export {ChangesError} from '../../core/field/diff/components/ChangesError'
export {ChangeTitleSegment} from '../../core/field/diff/components/ChangeTitleSegment'
export {TIMELINE_ITEM_I18N_KEY_MAPPING} from '../../core/field/diff/components/constants'
export {type DiffCardProps, DiffCard} from '../../core/field/diff/components/DiffCard'
export {
  DiffErrorBoundary,
  type DiffErrorBoundaryProps,
  type DiffErrorBoundaryState,
} from '../../core/field/diff/components/DiffErrorBoundary'
export {type DiffFromToProps, DiffFromTo} from '../../core/field/diff/components/DiffFromTo'
export {
  DiffInspectWrapper,
  type DiffInspectWrapperProps,
} from '../../core/field/diff/components/DiffInspectWrapper'
export {DiffString, DiffStringSegment} from '../../core/field/diff/components/DiffString'
export {
  type DiffTooltipProps,
  type DiffTooltipWithAnnotationsProps,
  DiffTooltip,
} from '../../core/field/diff/components/DiffTooltip'
export {Event} from '../../core/field/diff/components/Event'
export {FallbackDiff} from '../../core/field/diff/components/FallbackDiff'
export {FieldChange} from '../../core/field/diff/components/FieldChange'
export {FromTo, type FromToProps} from '../../core/field/diff/components/FromTo'
export {FromToArrow, type FromToArrowDirection} from '../../core/field/diff/components/FromToArrow'
export {MetaInfo, type MetaInfoProps} from '../../core/field/diff/components/MetaInfo'
export {NoChanges} from '../../core/field/diff/components/NoChanges'
export {RevertChangesButton} from '../../core/field/diff/components/RevertChangesButton'
export {RevertChangesConfirmDialog} from '../../core/field/diff/components/RevertChangesConfirmDialog'
export {ValueError} from '../../core/field/diff/components/ValueError'
export {type DocumentChangeContextInstance} from '../../core/field/diff/contexts/DocumentChangeContext'
export {
  emptyValuesByType,
  isAddedItemDiff,
  isFieldChange,
  isGroupChange,
  isRemovedItemDiff,
  isUnchangedDiff,
  noop,
} from '../../core/field/diff/helpers'
export {useDocumentChange} from '../../core/field/diff/hooks/useDocumentChange'
export {resolveDiffComponent} from '../../core/field/diff/resolve/resolveDiffComponent'
export {type FieldValueError, getValueError} from '../../core/field/validation'
export {type FormFieldProps} from '../../core/form/components/formField/FormField'
export {
  type FormFieldHeaderTextProps,
  FormFieldHeaderText,
} from '../../core/form/components/formField/FormFieldHeaderText'
export {
  FormFieldSet,
  type FormFieldSetProps,
} from '../../core/form/components/formField/FormFieldSet'
export {
  type FieldStatusProps,
  FormFieldStatus,
} from '../../core/form/components/formField/FormFieldStatus'
export {
  type FormFieldValidationStatusProps,
  FormFieldValidationStatus,
} from '../../core/form/components/formField/FormFieldValidationStatus'
export {
  type FormFieldValidation,
  type FormFieldValidationError,
  type FormFieldValidationInfo,
  type FormFieldValidationWarning,
} from '../../core/form/components/formField/types'
export {
  type FormInputAbsolutePathArg,
  type FormInputRelativePathArg,
} from '../../core/form/components/FormInput'
export {FormCell} from '../../core/form/components/layout/FormCell'
export {FormContainer} from '../../core/form/components/layout/FormContainer'
export {FormRow} from '../../core/form/components/layout/FormRow'
export {
  DivergencesProvider,
  useDocumentDivergences,
} from '../../core/form/contexts/DivergencesProvider'
export {type FormValueContextValue, FormValueProvider} from '../../core/form/contexts/FormValue'
export {GetFormValueProvider} from '../../core/form/contexts/GetFormValue'
export {
  FieldActionMenu,
  type FieldActionMenuProps,
} from '../../core/form/field/actions/FieldActionMenu'
export {FieldActionsProvider} from '../../core/form/field/actions/FieldActionsProvider'
export {
  type FieldActionsProps,
  FieldActionsResolver,
} from '../../core/form/field/actions/FieldActionsResolver'
export {useFieldActions} from '../../core/form/field/actions/useFieldActions'
export {HoveredFieldProvider} from '../../core/form/field/HoveredFieldProvider'
export {useHoveredField} from '../../core/form/field/useHoveredField'
export {
  useVirtualizerScrollInstance,
  type VirtualizerScrollInstance,
} from '../../core/form/inputs/arrays/ArrayOfObjectsInput/List/useVirtualizerScrollInstance'
export {CrossDatasetReferencePreview} from '../../core/form/inputs/CrossDatasetReferenceInput/CrossDatasetReferencePreview'
export {getCalendarLabels} from '../../core/form/inputs/DateInputs/utils'
export {
  type PortableTextMemberItem,
  UpdateReadOnlyPlugin,
} from '../../core/form/inputs/PortableText/PortableTextInput'
export {CreateButton as CreateReferenceButton} from '../../core/form/inputs/ReferenceInput/CreateButton'
export {ReferenceAutocomplete} from '../../core/form/inputs/ReferenceInput/ReferenceAutocomplete'
export {type CreateReferenceOption} from '../../core/form/inputs/ReferenceInput/types'
export {FormField} from '../../core/form/components/formField/FormField'
export {FormInput} from '../../core/form/components/FormInput'
export {MemberField} from '../../core/form/members/object/MemberField'
export {MemberFieldError} from '../../core/form/members/object/MemberFieldError'
export {MemberFieldSet} from '../../core/form/members/object/MemberFieldset'
export {ObjectInputMember} from '../../core/form/members/object/ObjectInputMember'
export {
  ObjectInputMembers,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  ObjectMembers,
} from '../../core/form/members/object/ObjectInputMembers'
export {FormBuilder} from '../../core/form/studio/FormBuilder'
export {FormProvider} from '../../core/form/studio/FormProvider'
export {
  ArrayOfObjectsInputMember,
  type ArrayOfObjectsMemberProps,
} from '../../core/form/members/array/ArrayOfObjectsInputMember'
export {
  ArrayOfObjectsInputMembers,
  type ArrayOfObjectsInputMembersProps,
} from '../../core/form/members/array/ArrayOfObjectsInputMembers'
export {type MemberFieldProps} from '../../core/form/members/object/MemberField'
export {type ObjectInputMemberProps} from '../../core/form/members/object/ObjectInputMember'
export {type ObjectMembersProps} from '../../core/form/members/object/ObjectInputMembers'
export {prefixPath, SANITY_PATCH_TYPE} from '../../core/form/patch/patch'
export {resolveConditionalProperty} from '../../core/form/store/conditional-property/resolveConditionalProperty'
export {setAtPath} from '../../core/form/store/stateTreeHelper'
export {type DocumentFormNode, type HiddenField} from '../../core/form/store/types/nodes'
export {
  type FormState,
  useFormState,
  type UseFormStateOptions,
} from '../../core/form/store/useFormState'
export {
  type ExpandFieldSetOperation,
  type ExpandOperation,
  type ExpandPathOperation,
  getExpandOperations,
  type SetActiveGroupOperation,
} from '../../core/form/store/utils/getExpandOperations'
export {mergeParseErrors, type ParseError} from '../../core/form/store/utils/mergeParseErrors'
export {
  type FormCallbacksValue,
  FormCallbacksProvider,
  useFormCallbacks,
} from '../../core/form/studio/contexts/FormCallbacks'
export {
  ParseErrorsProvider,
  useParseErrorForPath,
  useParseErrors,
  useReportParseError,
} from '../../core/form/studio/contexts/ParseErrors'
export {
  type EditReferenceLinkComponentProps,
  type ReferenceInputOptions,
  ReferenceInputOptionsProvider,
  type TemplateOption,
  useReferenceInputOptions,
} from '../../core/form/studio/contexts/ReferenceInputOptions'
export {
  defaultRenderAnnotation,
  defaultRenderBlock,
  defaultRenderField,
  defaultRenderInlineBlock,
  defaultRenderInput,
  defaultRenderItem,
  defaultRenderPreview,
} from '../../core/form/studio/defaults'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  useEnhancedObjectDialog,
} from '../../core/form/studio/tree-editing/context/enabled/useEnhancedObjectDialog'
export {type UploaderDef} from '../../core/form/studio/uploads/types'
export {type FormBuilderFilterFieldFn} from '../../core/form/types/_transitional'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  type FieldCommentsProps,
  type PrimitiveFieldProps,
} from '../../core/form/types/fieldProps'
export {useDocumentForm} from '../../core/form/useDocumentForm'
export {
  type MutationPatch,
  toMutationPatches,
  fromMutationPatches,
} from '../../core/form/utils/mutationPatch'
export {decodePath, encodePath} from '../../core/form/utils/path'
export {
  type GlobalCopyPasteElementHandler,
  useGlobalCopyPasteElementHandler,
} from '../../core/hooks/useGlobalCopyPasteElementHandler'
export {useManageFavorite, type UseManageFavoriteProps} from '../../core/hooks/useManageFavorite'
export {useReviewChanges} from '../../core/hooks/useReviewChanges'
export {PerspectiveProvider} from '../../core/perspective/PerspectiveProvider'
export {
  type DocumentPreviewPresenceProps,
  DocumentPreviewPresence,
} from '../../core/presence/DocumentPreviewPresence'
export {
  FieldPresence,
  FieldPresenceInner,
  type FieldPresenceInnerProps,
  type FieldPresenceProps,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  FieldPresenceWithOverlay,
} from '../../core/presence/FieldPresence'
export {
  type PresenceOverlayProps,
  PresenceOverlay,
} from '../../core/presence/overlay/PresenceOverlay'
export {PresenceScope, type PresenceScopeProps} from '../../core/presence/PresenceScope'
export {Chip} from '../../core/releases/components/Chip'
export {VersionChip} from '../../core/releases/components/documentHeader/VersionChip'
export {
  getVersionInlineBadge,
  VersionInlineBadge,
} from '../../core/releases/components/VersionInlineBadge'
// oxlint-disable-next-line eslint/no-restricted-imports, no-deprecated -- deprecated scheduled-publishing API stays public until it is removed
export {EditScheduleForm} from '../../core/scheduled-publishing/components/editScheduleForm/EditScheduleForm'
export {usePausedScheduledDraft} from '../../core/singleDocRelease/hooks/usePausedScheduledDraft'
export {IsLastPaneProvider} from '../../core/tasks/context/isLastPane/IsLastPaneProvider'
export {useDocumentPreviewValues} from '../../core/tasks/hooks/useDocumentPreviewValues'
export {Pane} from '../../structure/components/pane/Pane'
export {PaneContent} from '../../structure/components/pane/PaneContent'
export {usePaneOptions} from '../../structure/panes/document/usePaneOptions'
export {ORDER_BY_IDS_PARAM_FIELD} from '../../structure/panes/documentList/orderByIdsParam'
export {
  StructureToolProvider,
  type StructureToolProviderProps,
} from '../../structure/StructureToolProvider'
export {useStructureTool} from '../../structure/useStructureTool'
export {MemberItemError} from '../../core/form/members/array/MemberItemError'
export {VirtualizerScrollInstanceProvider} from '../../core/form/inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'
export {createPatchChannel} from '../../core/form/patch/PatchChannel'
export {useAnnotationColor, useDiffAnnotationColor} from '../../core/field/diff/annotations/hooks'
// oxlint-disable-next-line no-deprecated -- deprecated API stays available on the internals entry until it is removed
export {DocumentStatus} from '../../core/components/documentStatus/DocumentStatus'
// oxlint-disable-next-line no-deprecated -- deprecated API stays available on the internals entry until it is removed
export {DocumentStatusIndicator} from '../../core/components/documentStatusIndicator/DocumentStatusIndicator'
export {useCommentsMode as useCommentsModeLegacy} from '../../core/comments/hooks/useCommentsMode'
export {StatusButton, type StatusButtonProps} from '../../core/components/StatusButton'
