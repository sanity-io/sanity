/**
 * Known violations, as `symbol -> referenced type`, with members as `Owner.member`. Each one needs a chain of promotions or an API
 * decision to fix, so it stays here until that decision is made, except the entries after the blank
 * line, which are intended. Remove an entry once it is fixed:
 * the check fails on entries it no longer finds.
 */
export const ALLOWED = new Set([
  // `Config` is built from `SingleWorkspace` and `WorkspaceOptions`, both `@beta`
  'renderStudio -> Config',
  // `WorkspaceOptions.tasks`: `DefaultPluginsWorkspaceOptions` references the `@internal`
  // `ReleaseActionsResolver` and the `@beta` `MediaLibraryConfig`
  'WorkspaceOptions.tasks -> DefaultPluginsWorkspaceOptions',
  // `Workspace.comments`, same as above
  'Workspace.comments -> DefaultPluginsWorkspaceOptions',
  // `Source.tasks` reads its type from the `@beta` `WorkspaceOptions`
  'Workspace.tasks -> WorkspaceOptions',
  // `PortableTextInputProps.onPaste` is deprecated, and `OnPasteFn` needs the `@beta` `PasteData`
  'PortableTextInputProps.onPaste -> OnPasteFn',
  // `DocumentActionDescription` references the `@beta` dialog props and `DocumentActionGroup`
  'isSanityDefinedAction -> DocumentActionDescription',
  // `OAuthAuthConfig` stays `@beta` until OAuth goes stable, as its required `experimental_oauth` is `@beta`
  'AuthConfig -> OAuthAuthConfig',

  // The return type of `getStudioCliTooling` (`sanity/cli`) is read only by the CLI, and names the
  // `@internal` exports of `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`
  // on purpose
  'getStudioCliTooling.compileSchema -> createSchemaForCli',
  'getStudioCliTooling.createDefaultIcon -> createDefaultIcon',
  'getStudioCliTooling.generateStudioManifest -> generateStudioManifest',
  'getStudioCliTooling.resolveWorkspaces -> resolveConfig',

  // `Diff` and `ObjectDiff` are `@internal` types on the internals `/lazy` entry by decision (4 Dec),
  // referenced by these `@alpha` types on `sanity`
  'DiffProps -> Diff',
  'DiffProps.schemaType -> ObjectDiff',
  'EventsStore.diff -> ObjectDiff',

  // v6 tag kept: v7 keeps these `@internal` types on their v6 entry with the tag they have on v6
  // (2 Dec ruling, `packages/@repo/test-dts-exports/export-rules/typeOnly.ts`)
  'AuthStore.handleCallbackUrl -> HandleCallbackResult',
  'DiffProps.schemaType -> ArrayDiff',
  'DiffProps.schemaType -> BooleanDiff',
  'DiffProps.schemaType -> NumberDiff',
  'DiffProps.schemaType -> StringDiff',
  'DocumentPaneNode -> BaseResolvedPaneNode',
  'FormInput -> FormInputAbsolutePathArg',
  'FormInput -> FormInputRelativePathArg',
  'isDraftVersion -> VersionInfoDocumentStub',
  'isPublishedVersion -> VersionInfoDocumentStub',
  'isReleaseVersion -> VersionInfoDocumentStub',
  'isVariantVersion -> VersionInfoDocumentStub',
  'OperationError.idPair -> IdPair',
  'OperationSuccess.idPair -> IdPair',
  'readVersionType -> VersionInfoDocumentStub',
  'StructureToolContextValue.rootPaneNode -> UnresolvedPaneNode',
  'StudioManifest.workspaces -> StudioWorkspaceManifest',
])
