/**
 * Type-only exports of a public entry on v6 that v7 removes by decision, by group with the reason
 * (`typeOnly.ts` has the rule and its other exceptions). Every name listed must be one that v6
 * exports as a type from that entry and v7 does not: an entry that no longer matches fails v7's
 * check.
 */
interface TypeOnlyRemovals {
  reason: string
  /** Names by v6 entry. */
  entries: Readonly<Record<string, readonly string[]>>
}

export const TYPE_ONLY_REMOVALS: readonly TypeOnlyRemovals[] = [
  {
    reason:
      'v7 removes every comments export and every comments type from the public entries (2 Dec ruling, SAPP-5063).',
    entries: {
      sanity: [
        'CommentBaseCreatePayload',
        'CommentBaseCreatePayloadLegacy',
        'CommentContext',
        'CommentContextLegacy',
        'CommentCreatePayload',
        'CommentCreatePayloadLegacy',
        'CommentDocument',
        'CommentDocumentLegacy',
        'CommentFieldCreatePayload',
        'CommentFieldCreatePayloadLegacy',
        'CommentInputHandle',
        'CommentInputProps',
        'CommentIntentGetter',
        'CommentListBreadcrumbs',
        'CommentListBreadcrumbsLegacy',
        'CommentMessage',
        'CommentMessageLegacy',
        'CommentOperations',
        'CommentOperationsLegacy',
        'CommentPath',
        'CommentPathLegacy',
        'CommentPostPayload',
        'CommentPostPayloadLegacy',
        'CommentReactionItem',
        'CommentReactionItemLegacy',
        'CommentReactionOption',
        'CommentReactionOptionLegacy',
        'CommentReactionShortNames',
        'CommentReactionShortNamesLegacy',
        'CommentStatus',
        'CommentStatusLegacy',
        'CommentTaskCreatePayload',
        'CommentTaskCreatePayloadLegacy',
        'CommentTextSelection',
        'CommentTextSelectionLegacy',
        'CommentThreadItem',
        'CommentThreadItemLegacy',
        'CommentUpdateOperationOptions',
        'CommentUpdateOperationOptionsLegacy',
        'CommentUpdatePayload',
        'CommentUpdatePayloadLegacy',
        'CommentsIntentProviderProps',
        'CommentsListBreadcrumbItem',
        'CommentsListBreadcrumbItemLegacy',
        'CommentsSelectedPath',
        'CommentsTextSelectionItem',
        'CommentsTextSelectionItemLegacy',
        'CommentsType',
        'CommentsTypeLegacy',
        'CommentsUIMode',
        'CommentsUIModeLegacy',
        'Loadable',
        'LoadableLegacy',
      ],
    },
  },
  {
    reason:
      "v7 removes the function form of the Presentation tool's `previewUrl` option, which this type described (2 Dec ruling).",
    entries: {'sanity/presentation': ['PreviewUrlResolver']},
  },
  {
    reason:
      'v6 exports these from both `sanity` and `sanity/i18n`; v7 keeps them on `sanity/i18n` only (2 Dec ruling). `LocaleDefinition` stays on both, as the published locale packages need it on `sanity` (SAPP-5191).',
    entries: {
      sanity: [
        'ImplicitLocaleResourceBundle',
        'Locale',
        'LocaleConfigContext',
        'LocaleNestedResource',
        'LocalePluginOptions',
        'LocaleResourceBundle',
        'LocaleResourceKey',
        'LocaleResourceRecord',
        'LocaleSource',
        'LocaleWeekInfo',
        'LocalesBundlesOption',
        'LocalesOption',
        'StaticLocaleResourceBundle',
        'TFunction',
        'TranslateComponentMap',
        'TranslationProps',
        'UseTranslationOptions',
        'UseTranslationResponse',
      ],
    },
  },
  {
    reason:
      'v6 exports its own copy of these from `sanity/structure` and from `sanity/router`; v7 keeps the `sanity/router` ones (2 Dec ruling).',
    entries: {
      'sanity/structure': ['BaseIntentParams', 'IntentJsonParams'],
    },
  },
  {
    reason:
      'v7 removes `sanity/desk`; no other exception covers these two of its names (2 Dec ruling).',
    entries: {
      'sanity/desk': ['BaseResolvedPaneNode', 'Serializable'],
    },
  },
  {
    reason:
      'Structure pane types: only `@internal` declarations reference them, and nothing outside sanity-io imports them (2 Dec ruling).',
    entries: {
      'sanity/structure': [
        'CustomComponentPaneNode',
        'DocumentListPaneNode',
        'DocumentPaneProviderProps',
        'ListPaneNode',
        'PaneListItem',
        'PaneListItemDivider',
        'PaneMenuItem',
        'PaneMenuItemGroup',
        'PaneNode',
        'PaneNodeResolver',
        'RouterPaneSiblingContext',
        'SerializablePaneNode',
        'StructureBuilderOptions',
        'UnresolvedPaneNode',
      ],
    },
  },
  {
    reason: '`@hidden` types that nothing imports, approved for removal by review (2 Dec ruling).',
    entries: {
      'sanity': [
        'Chunk',
        'ChunkType',
        'FormBuilderInputComponentMap',
        'InvalidationChannelEvent',
        'MissingConfigFile',
        'ObserveDocumentAvailabilityFn',
        'ResolvedUploader',
        'RovingFocusNavigationType',
        'RovingFocusProps',
      ],
      'sanity/structure': ['DocumentFieldMenuActionNode', 'UseDocumentTitle'],
    },
  },
  {
    reason:
      'Options of `createAuthStore`, which v7 removes; the same options go on the workspace `auth` config (2 Dec ruling).',
    entries: {
      sanity: ['AuthStoreOptions', 'CreateAuthStoreOptions'],
    },
  },
]
