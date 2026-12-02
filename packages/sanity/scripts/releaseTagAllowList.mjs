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
  'Source.tasks -> WorkspaceOptions',
  // `PortableTextInputProps.onPaste` is deprecated, and `OnPasteFn` needs the `@beta` `PasteData`
  'PortableTextInputProps.onPaste -> OnPasteFn',
  // `DocumentActionDescription` references the `@beta` dialog props and `DocumentActionGroup`
  'isSanityDefinedAction -> DocumentActionDescription',
  // `OAuthAuthConfig` stays `@beta` until OAuth goes stable, as its required `experimental_oauth` is `@beta`
  'AuthConfig -> OAuthAuthConfig',

  // `StudioCliTooling` (`sanity/cli`) is read only by the CLI, and names the `@internal` exports of
  // `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` on purpose
  'StudioCliTooling.compileSchema -> createSchemaForCli',
  'StudioCliTooling.createDefaultIcon -> createDefaultIcon',
  'StudioCliTooling.generateStudioManifest -> generateStudioManifest',
  'StudioCliTooling.generateStudioManifest -> StudioManifest',
  'StudioCliTooling.resolveWorkspaces -> resolveConfig',
  // `NavbarProps.__internal_actions` is internal by name, so it takes the `@internal` `NavbarAction`
  // from the base internals entry
  'NavbarProps.__internal_actions -> NavbarAction',
])
