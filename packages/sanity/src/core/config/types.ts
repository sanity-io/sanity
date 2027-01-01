import {type BifurClient} from '@sanity/bifur-client'
import {type ClientConfig as SanityClientConfig, type SanityClient} from '@sanity/client'
import {
  type AssetSource,
  type BaseSchemaType,
  type CurrentUser,
  type FieldDefinition,
  type FieldGroupDefinition,
  type FieldsetDefinition,
  type ObjectSchemaType,
  type SanityDocumentLike,
  type Schema,
  type SchemaTypeDefinition,
  type SchemaValidationValue,
  type SearchStrategy,
} from '@sanity/types'
import {type ButtonTone} from '@sanity/ui'
// oxlint-disable-next-line @sanity/i18n/no-i18next-import -- figure out how to have the linter be fine with importing types-only
import {type i18n} from 'i18next'
import {type ComponentType, type ErrorInfo, type ReactNode} from 'react'
import {type Observable} from 'rxjs'
import {type Router, type RouterState} from 'sanity/router'

import {
  type FormBuilderCustomMarkersComponent,
  type FormBuilderMarkersComponent,
} from '../form/types/_transitional'
import {type LocalePluginOptions, type LocaleSource} from '../i18n/types'
import {type AuthStore} from '../store/auth/types'
import {type SearchFilterDefinition} from '../studio/components/navbar/search/definitions/filters'
import {type SearchOperatorDefinition} from '../studio/components/navbar/search/definitions/operators'
import {
  type InitialValueTemplateItem,
  type ResolvedTemplate,
  type Template,
  type TemplateItem,
} from '../templates/types'
import {type StudioTheme} from '../theme'
import {type AuthConfig} from './auth/types'
import {type DocumentActionComponent} from './document/actions'
import {type DocumentBadgeComponent} from './document/badges'
import {
  type DocumentFieldAction,
  type DocumentFieldActionsResolver,
  type DocumentFieldActionsResolverContext,
} from './document/fieldActions/types'
import {type DocumentInspector} from './document/inspector'
import {type FormComponents} from './form/types'
import {type ReleaseActionComponent, type ReleaseActionsContext} from './releases/actions'
import {type ReleaseDetailComponent} from './releases/detail'
import {type ReleasePropertiesContext, type ReleasePropertyComponent} from './releases/properties'
import {type StudioComponents, type StudioComponentsPluginOptions} from './studio/types'

/**
 * @hidden
 * @beta
 */
export interface ActionComponent<ActionProps, ActionDescription> {
  (props: ActionProps): ActionDescription | null
}

/**
 * @hidden
 * @beta
 */
export interface BaseActionDescription {
  disabled?: boolean
  icon?: ReactNode | ComponentType
  label: string
  onHandle?: () => void
  title?: ReactNode
  tone?: ButtonTone
  shortcut?: string | null
  dialog?: unknown
}

/**
 * @hidden
 * @beta
 */
export interface GroupableActionDescription<GroupType = unknown> extends BaseActionDescription {
  group?: GroupType[]
}

/**
 * @hidden
 * @beta
 */
export type AssetSourceResolver = ComposableOption<AssetSource[], ConfigContext>

/**
 * @public
 */
export interface SanityFormConfig {
  /**
   * these have not been migrated over
   *
   *
   * @hidden
   * @beta
   */
  unstable?: {
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    CustomMarkers?: FormBuilderCustomMarkersComponent
    Markers?: FormBuilderMarkersComponent
  }

  /**
   * Components for the form.
   * @hidden
   * @beta
   */
  components?: FormComponents

  /**
   * Array-related functionality.
   * @hidden
   * @beta
   */
  arrays?: {
    /**
     * Renders long arrays with a limited number of items, collapsing the rest behind a
     * "show all items" toggle so that a single long array doesn't push the rest of the
     * document form out of view.
     */
    collapseItems?: {
      /** @defaultValue `true` */
      enabled?: boolean
      /** @defaultValue `4` */
      limit?: number
    }
  }

  file?: {
    /**
     * @hidden
     * @beta
     */
    assetSources?: AssetSource[] | AssetSourceResolver
    // TODO: this option needs more thought on composition and availability
    directUploads?: boolean
  }
  /**
   * @hidden
   * @beta
   */
  image?: {
    assetSources?: AssetSource[] | AssetSourceResolver
    // TODO: this option needs more thought on composition and availability
    directUploads?: boolean
  }
}

/**
 * A tool can be thought of as a top-level "view" or "app".
 * They are available through the global menu bar, and has a URL route associated with them.
 *
 * In essence, a tool is a React component that is rendered when the tool is active,
 * along with a title, name (URL segment) and icon.
 *
 * Tools can handle {@link structure.Intent | intents} such as "edit" or "create" by defining a
 * function for the `canHandleIntent` property, as well as the `getIntentState` property,
 * which defines what an intent will be mapped to in terms of the tool's URL state.
 *
 * @public
 */
export interface Tool<Options = any> {
  /**
   * The React component that renders the tool.
   */
  component: ComponentType<{tool: Tool<Options>}>

  /**
   * React component for the icon representing the tool.
   */
  icon?: ComponentType

  /**
   * The name of the tool, used as part of the URL.
   */
  name: string

  /**
   * Options are passed through from the configuration to the component defined by the `component`
   */
  options?: Options

  /**
   * The router for the tool. See {@link router.Router}
   */
  router?: Router

  /**
   * Title of the tool - used for the navigation menu item, along with the icon.
   */
  title: string

  /**
   * Determines whether the tool will control the `document.title`.
   */
  controlsDocumentTitle?: boolean

  /**
   * Gets the state for the given intent.
   *
   * @param intent - The intent to get the state for.
   * @param params - The parameters for the intent.
   * @param routerState - The current router state. See {@link router.RouterState}
   * @param payload - The payload for the intent.
   * @returns The state for the intent.
   */
  getIntentState?: (
    intent: string,
    params: Record<string, string>,
    routerState: RouterState | undefined,
    payload: unknown,
  ) => unknown

  /**
   * Determines whether the tool can handle the given intent.
   *
   * Can either return a boolean, or an object where the keys represent the parameters that
   * can/can not be handled. This will be used to determine whether or not a tool is the best
   * suited to handle an intent. Note that an object of only `false` values (or an empty object)
   * is treated as `true`, so you want to explicitly return `false` if you know the intent cannot
   * fulfill the intent request.
   *
   * @param intent - The intent to check.
   * @param params - The parameters for the intent.
   * @param payload - The payload for the intent.
   * @returns Boolean: whether it can handle the intent. Object: Values representing what specific parameters can be handled.
   */
  canHandleIntent?: (
    intent: string,
    params: Record<string, unknown>,
    payload: unknown,
  ) => boolean | {[key: string]: boolean}

  /**
   * Internal application type identifier used to classify system tools.
   *
   * @internal
   */
  __internalApplicationType?: string
}

/** @public */
export type ComposableOption<TValue, TContext> = (prev: TValue, context: TContext) => TValue

/**
 * @hidden
 * @beta
 */
export type AsyncComposableOption<TValue, TContext> = (
  prev: TValue,
  context: TContext,
) => Promise<TValue>

/** @public */
export interface ConfigContext {
  /**
   * The ID of the project.
   */
  projectId: string
  /**
   * The name of the dataset.
   */
  dataset: string
  /**
   * The schema for this workspace.
   */
  schema: Schema
  /**
   * The current user or `null` if not authenticated.
   */
  currentUser: CurrentUser | null
  /**
   * A function that returns a Sanity client with the {@link WorkspaceClientOptions | specified options}.
   */
  getClient: (options: WorkspaceClientOptions) => SanityClient
  /**
   * Localization resources
   */
  i18n: LocaleSource
}

/** @public */
export type TemplateResolver = ComposableOption<Template[], ConfigContext>

/**
 * @hidden
 * @beta
 */
export interface SchemaPluginOptions {
  name?: string
  types?:
    | SchemaTypeDefinition[]
    | ComposableOption<
        SchemaTypeDefinition[],
        Omit<ConfigContext, 'schema' | 'currentUser' | 'getClient' | 'client' | 'i18n'>
      >
  templates?: Template[] | TemplateResolver
}

/**
 * @hidden
 * @beta
 */
export type NewDocumentOptionsResolver = ComposableOption<TemplateItem[], NewDocumentOptionsContext>

/**
 * @hidden
 * @beta
 */
export interface NewDocumentOptionsContext extends ConfigContext {
  creationContext: NewDocumentCreationContext
}

/**
 * @hidden
 * @beta
 */
export type NewDocumentCreationContext =
  | {type: 'global'; documentId?: undefined; schemaType?: undefined}
  | {type: 'document'; documentId: string; schemaType: string}
  | {type: 'structure'; documentId?: undefined; schemaType: string}

/**
 * Defines a singleton: a document with a fixed id that can be created exactly
 * once.
 *
 * @remarks
 * `title` and `icon` are used as the default list item title and icon by the
 * singleton Structure Tool builder functions.
 *
 * `initialValue` provides the value of the singleton's generated initial value
 * template.
 *
 * Each falls back to the schema type's own configuration if omitted.
 *
 * @public
 */
export interface SingletonDefinition extends Pick<
  BaseSchemaType,
  'title' | 'icon' | 'initialValue'
> {
  /**
   * The singleton _definition_ id: the stable identity by which structure
   * code references the singleton. If omitted, it inherits the definition's
   * `documentId`. Establishing a discrete id for the definition decouples
   * the singleton's identity from its schema type and document id:
   *
   * - Multiple singletons can share a schema type if necessary.
   * - Structure code (often shared across workspaces) can reference a
   *   singleton by a value that stays constant while each workspace maps it
   *   to a different document id (e.g. per-dataset or per-environment ids).
   * - Developers can change `documentId` or `schemaType` over time while
   *   preserving the semantic identity of the singleton.
   *
   * Must be unique across singleton definitions.
   */
  id: string

  /**
   * The singleton _document_ id.
   *
   * Must be unique across singleton definitions.
   */
  documentId: string

  /**
   * The name of the document schema type used by the singleton.
   */
  schemaType: string

  /**
   * Whether editors can still create ordinary (non-singleton) documents of
   * `schemaType`. Defaults to `false`.
   *
   * By default, registering a singleton over a schema type removes that
   * type's plain "create new" initial value template and hides the type from
   * the Structure Tool's default document type lists. Editors can then no
   * longer create ordinary documents of that type.
   *
   * Set `allowNonSingletonDocuments: true` when the schema type is also used
   * for ordinary documents. The type then keeps its default initial value
   * template, so it stays in "create new document" menus, and keeps its
   * default document type list item, which lists every document of the type,
   * singletons included.
   *
   * If several singletons share a schema type, setting this on any one of
   * them is enough. The singleton `id` (which defaults to `documentId`) must
   * not equal the schema type name, because the type's own template and list
   * item use that id.
   *
   * @example
   * ```ts
   * document: {
   *   singletons: [
   *     // Fixed "Spring" and "Summer" campaigns; editors can still create
   *     // ordinary campaigns from the "create new document" menus.
   *     {documentId: 'spring', schemaType: 'campaign', allowNonSingletonDocuments: true},
   *     {documentId: 'summer', schemaType: 'campaign', allowNonSingletonDocuments: true},
   *   ],
   * }
   * ```
   */
  allowNonSingletonDocuments?: boolean
}

/**
 * A singleton definition as provided by the developer.
 *
 * @public
 */
export type UnresolvedSingletonDefinition =
  | (Omit<SingletonDefinition, 'id'> & {
      /**
       * The singleton definition id. Optional: inherits the definition's
       * `documentId` if omitted. Set it explicitly to be verbose, to guard
       * against future collisions, or to address a singleton universally when
       * different workspaces or environments map it to different document
       * ids.
       */
      id?: string
    })
  | string

/**
 * Function for composing singletons.
 *
 * This function receives resolved singleton definitions
 * ({@link SingletonDefinition}) and may return unresolved definitions
 * ({@link UnresolvedSingletonDefinition}); Studio resolves the returned
 * definitions before the next resolver sees them.
 *
 * @public
 */
export type SingletonsResolver = (
  prev: SingletonDefinition[],
  context: ConfigContext,
) => UnresolvedSingletonDefinition[]

/**
 * @hidden
 * @beta
 */
export interface DocumentPluginOptions {
  badges?: DocumentBadgeComponent[] | DocumentBadgesResolver
  actions?: DocumentActionComponent[] | DocumentActionsResolver

  /**
   * Components for the document.
   * @internal
   */
  components?: DocumentComponents

  /** @internal */
  unstable_fieldActions?: DocumentFieldAction[] | DocumentFieldActionsResolver
  /** @hidden @beta */
  inspectors?: DocumentInspector[] | DocumentInspectorsResolver
  /**
   * @hidden
   * @beta
   */
  productionUrl?: AsyncComposableOption<string | undefined, ResolveProductionUrlContext>
  /**
   * @hidden
   * @beta
   */
  unstable_languageFilter?: DocumentLanguageFilterResolver
  /**
   * @hidden
   * @beta
   */
  newDocumentOptions?: NewDocumentOptionsResolver

  /**
   * The singleton configuration, surfaced at the `document.singletons`
   * configuration path.
   *
   * Registering a singleton over a schema type removes that type's plain
   * "create new" initial value template and hides the type from the
   * Structure Tool's default document type lists, so editors can no longer
   * create ordinary documents of that type. If the schema type is also used
   * for ordinary documents (for example, fixed "Spring" and "Summer"
   * campaigns alongside regular campaigns), set
   * `allowNonSingletonDocuments: true` on the singleton definition to keep
   * ordinary documents creatable. See
   * {@link SingletonDefinition.allowNonSingletonDocuments}.
   *
   * If a singleton's `id`, `documentId`, and `schemaType` properties are
   * identical, it can simply be provided as a single string. Studio will
   * expand it to a full {@link SingletonDefinition} at runtime.
   *
   * Alternatively, a resolver function may be provided.
   *
   * @example
   * ```ts
   * document: {
   *   singletons: [
   *     // `settings` is only used for this one document.
   *     'settings',
   *     // Editors can still create ordinary `campaign` documents.
   *     {documentId: 'spring', schemaType: 'campaign', allowNonSingletonDocuments: true},
   *   ],
   * }
   * ```
   *
   * @public
   */
  singletons?: UnresolvedSingletonDefinition[] | SingletonsResolver

  /**
   * Configures comments on documents.
   *
   * @public
   */
  comments?: {
    /**
     * Turns comments on or off for documents. Pass a boolean to apply to every document, or a
     * function that receives a {@link DocumentCommentsEnabledContext} and returns whether comments
     * are enabled for that document. Comments are enabled by default.
     *
     * @example
     * ```ts
     * document: {
     *   comments: {
     *     enabled: ({documentType}) => documentType !== 'settings',
     *   },
     * }
     * ```
     */
    enabled: boolean | ((context: DocumentCommentsEnabledContext) => boolean)
  }

  /**
   * Configuration for the "Ask to edit" button that appears when a user
   * lacks edit permissions on a document.
   *
   * @hidden
   * @beta
   */
  askToEdit?: {
    /**
     * Whether the "Ask to edit" button is enabled. Defaults to `true`.
     *
     * Can be a boolean or a function that receives a context object and returns a boolean.
     * When set to `false`, the "Ask to edit" button will be hidden but the
     * document will still be read-only for users without edit permissions.
     */
    enabled: boolean | ((context: DocumentAskToEditEnabledContext) => boolean)
  }

  drafts?: {
    /**
     * Whether the workspace provides the draft model for interacting with documents.
     *
     * When switched off, documents may only be edited:
     *
     *  - Inside a release.
     *  - Outside a release if they support live-edit.
     */
    enabled?: boolean
  }
}

/**
 *
 * @hidden
 * @beta
 */
export interface DocumentLanguageFilterContext extends ConfigContext {
  documentId?: string
  schemaType: string

  /**
   * The singleton definition id, if the document is configured as a singleton.
   */
  singleton?: string
}

/**
 *
 * @hidden
 * @beta
 */
export type DocumentLanguageFilterComponent = ComponentType<{
  schemaType: ObjectSchemaType
}>

/**
 *
 * @hidden
 * @beta
 */
export type DocumentLanguageFilterResolver = ComposableOption<
  DocumentLanguageFilterComponent[],
  DocumentLanguageFilterContext
>

/**
 * @hidden
 * @beta
 */
export type DocumentActionsResolver = ComposableOption<
  DocumentActionComponent[],
  DocumentActionsContext
>

/**
 * @hidden
 * @beta
 */
export type DocumentBadgesResolver = ComposableOption<
  DocumentBadgeComponent[],
  DocumentBadgesContext
>

/**
 * @hidden
 * @public
 */
export type ReleaseActionsResolver = ComposableOption<
  ReleaseActionComponent[],
  ReleaseActionsContext
>

/**
 * @beta
 */
export type ReleasePropertiesResolver = ComposableOption<
  ReleasePropertyComponent[],
  ReleasePropertiesContext
>

/** @hidden @beta */
export type DocumentInspectorsResolver = ComposableOption<
  DocumentInspector[],
  DocumentInspectorContext
>

/**
 * @public
 * Config for the apps that are available in the studio.
 */
export type AppsOptions = {
  canvas?: {
    enabled: boolean
    /**
     * To allow the "Link to canvas" action on localhost, or in studios not listed under Studios in https://www.sanity.io/manage
     * provide a fallback origin as a string.
     *
     * The string must be the exactly equal `name` as shown for the Studio in manage, and the studio must have create-manifest.json available.
     *
     * If the provided fallback Studio does not expose create-manifest.json "Link to canvas" will fail when using the fallback.
     *
     * Example: `wonderful.sanity.studio`
     *
     * Keep in mind that when fallback origin is used, Canvas will use the schema types and dataset in the *deployed* Studio,
     * not from localhost.
     *
     * To see data synced from Canvas in your localhost Studio, you must ensure that the deployed fallback studio uses the same
     * workspace and schemas as your local configuration.
     *
     */
    fallbackStudioOrigin?: string
  }
}
/** @beta */
export interface PluginOptions {
  name: string
  plugins?: PluginOptions[]
  schema?: SchemaPluginOptions
  // TODO:
  // components?: ComponentPluginOptions
  document?: DocumentPluginOptions
  tools?: Tool[] | ComposableOption<Tool[], ConfigContext>
  form?: SanityFormConfig

  studio?: {
    /**
     * Components for the studio.
     * @hidden
     * @beta
     */
    components?: StudioComponentsPluginOptions
  }

  /** @beta @hidden */
  i18n?: LocalePluginOptions
  search?: {
    unstable_partialIndexing?: {
      enabled: boolean
    }

    /**
     * Control the strategy used for searching documents. This should generally only be used if you
     * wish to try experimental search strategies.
     *
     * Can be one of:
     *
     * * - `"groq2024"`: (default) Perform full text searching using the GROQ Query API and its
     *   new `text::matchQuery` function.
     * - `"groqLegacy"` (legacy): Use client-side tokenization and schema introspection to search
     *   using the GROQ Query API.
     */
    strategy?: SearchStrategy
  }

  /** Configuration for Scheduled drafts */
  scheduledDrafts?: DefaultPluginsWorkspaceOptions['scheduledDrafts']

  /** Configuration for Content Releases */
  releases?: DefaultPluginsWorkspaceOptions['releases']

  /** Configuration for studio beta features.
   * @internal
   */
  beta?: BetaFeatures

  /** Configuration for error handling.
   * @beta
   */
  onUncaughtError?: (error: Error, errorInfo: ErrorInfo) => void
  /**
   * @hidden
   * @internal
   */
  announcements?: {
    enabled: boolean
  }

  /**
   * Keep recently used tools mounted with React's `<Activity>` while another tool is active.
   *
   * On by default. The three most recently used tools stay mounted: inactive ones are hidden with
   * an `<Activity mode="hidden">` boundary instead of being unmounted, so their state survives the
   * round trip, and switching back to one of them restores the URL it was last at instead of
   * resetting it to the tool's start page. Going from Presentation to Structure and back, for
   * example, keeps the preview iframe loaded and the document you were editing open.
   *
   * Opening a fourth tool unmounts the one you have not used for the longest time. Hidden tools
   * have their effects paused, as with any hidden `<Activity>` boundary.
   *
   * Set `enabled` to `false` to unmount a tool as soon as you leave it, and mount it again from
   * scratch when you come back. A value set on the root config wins over one set by a plugin.
   *
   * Hidden `<Activity>` boundaries tear down effects and re-create them on reveal, which custom
   * studio code and plugins may not expect. If this causes problems in your tools, components or
   * plugins, set `enabled` to `false`, or see the React documentation's troubleshooting guide for
   * `<Activity>`: https://react.dev/reference/react/Activity#troubleshooting
   */
  reactActivityMode?: {
    /**
     * Whether recently used tools stay mounted while another tool is active.
     *
     * @defaultValue `true`
     */
    enabled?: boolean
  }

  /**
   * Config for the Sanity Media Library asset source integration.
   * @beta
   */
  mediaLibrary?: DefaultPluginsWorkspaceOptions['mediaLibrary']

  /**
   * Config for asset sources provided by federated `asset_source` views
   * brokered from the hosting workbench.
   * @beta
   */
  federatedAssetSources?: FederatedAssetSourcesConfig

  /**
   * Advanced version control provides features such as inline content diffs in Studio to make
   * resolving conflicts across document versions easier.
   *
   * @beta
   */
  advancedVersionControl?: {
    /**
     * Control whether advanced version control functionality is enabled.
     *
     * Advanced version control provides features such as inline content diffs in Studio to make
     * resolving conflicts across document versions easier.
     *
     * @beta
     */
    enabled?: boolean | ComposableOption<boolean, ConfigContext>
  }
}

/** @internal */
export type ConfigPropertyReducer<TValue, TContext> = (
  prev: TValue,
  config: PluginOptions,
  context: TContext,
) => TValue

/** @internal */
export type AsyncConfigPropertyReducer<TValue, TContext> = (
  prev: TValue,
  config: PluginOptions,
  context: TContext,
) => TValue | Promise<TValue>

/**
 * @hidden
 * @beta
 */
export type Plugin<TOptions = void> = (options: TOptions) => PluginOptions

/**
 * Context passed to workspace `hidden` callbacks.
 *
 * @public
 */
export interface WorkspaceHiddenContext {
  /** The authenticated user, or `null` if unavailable. */
  currentUser: CurrentUser | null
}

/**
 * A boolean or callback that returns `true` to hide the workspace from the UI.
 *
 * @public
 */
export type WorkspaceHiddenProperty = boolean | ((context: WorkspaceHiddenContext) => boolean)

/**
 * @hidden
 * @beta
 */
export interface WorkspaceOptions extends PluginOptions {
  title?: string

  /**
   * Project ID for this workspace
   */
  projectId: string

  /**
   * Dataset name for this workspace
   */
  dataset: string

  /**
   * API hostname used for requests. Generally used for custom CNAMEs, allowing businesses to use
   * their own domain for API requests. Must include protocol:
   * eg `https://sanityapi.mycompany.com`
   *
   * Note that (currently) the project ID will be prepended to the passed URL, so the above
   * example would end up as: `https://<projectId>.sanityapi.mycompany.com`
   */
  apiHost?: string

  /**
   * Authentication options for this workspace.
   */
  auth?: AuthConfig | AuthStore

  /**
   * @hidden
   * @beta
   */
  unstable_clientFactory?: (options: SanityClientConfig) => SanityClient

  basePath: string
  subtitle?: string

  /**
   * Hides this workspace from the studio UI. Client-side only -
   * enforce access control server-side via Sanity's RBAC system.
   *
   * Callbacks are evaluated after auth state resolves and re-evaluated when it changes.
   * Before auth resolves, callback-hidden workspaces are treated as visible for
   * navigation purposes - users will see a loading screen until auth resolves.
   *
   * When `currentUser` is `null` (user not yet authenticated in this workspace),
   * returning `true` will prevent them from seeing and authenticating against the
   * workspace. Start callbacks with `if (currentUser === null) return false` unless
   * you intentionally want to hide the workspace from unauthenticated users.
   *
   * @example Hide a workspace from non-admin users
   * ```ts
   * hidden: ({currentUser}) => {
   *   if (currentUser === null) return false
   *   return !currentUser.roles.some((role) => role.name === 'administrator')
   * }
   * ```
   *
   * @public
   */
  hidden?: WorkspaceHiddenProperty
  /**
   * The workspace logo
   *
   * @deprecated Custom logo components are no longer supported.
   * Users are encouraged to provide custom components for individual workspace icons instead.
   */
  logo?: ComponentType
  icon?: ComponentType

  /**
   * @hidden
   * @beta
   */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  theme?: StudioTheme

  /**
   * Set `legacy: true` to keep using the legacy comments, stored in the comments addon dataset,
   * instead of the Comments API.
   * @public
   */
  comments?: {
    legacy?: boolean
  }
  /**
   * Enables or disables tasks in this workspace. Enabled by default.
   *
   * @public
   */
  tasks?: DefaultPluginsWorkspaceOptions['tasks']
  /**
   * @internal
   */
  releases?: DefaultPluginsWorkspaceOptions['releases']
  /**
   * @internal
   */
  mediaLibrary?: DefaultPluginsWorkspaceOptions['mediaLibrary']
  /**
   * Config for asset sources provided by federated `asset_source` views
   * brokered from the hosting workbench.
   * @beta
   */
  federatedAssetSources?: FederatedAssetSourcesConfig
  apps?: AppsOptions

  scheduledDrafts?: DefaultPluginsWorkspaceOptions['scheduledDrafts']

  /**
   * @deprecated Removed in v7: legacy scheduled publishing is no longer part of Studio. Install
   * `@sanity/scheduled-publishing` and add `scheduledPublishing()` to `plugins` instead. Studio
   * ignores this option.
   */
  scheduledPublishing?: never
}

/**
 * @hidden
 * @beta
 */
export interface ResolveProductionUrlContext extends ConfigContext {
  document: SanityDocumentLike
}

/**
 * @hidden
 * @beta
 */

export type DocumentActionsVersionType =
  | 'published'
  | 'draft'
  | 'revision'
  | 'version'
  | 'scheduled-draft'

/**
 * @hidden
 * @beta
 */
export interface DocumentActionsContext extends ConfigContext {
  documentId?: string
  schemaType: string

  /** releaseId of the open document, it's undefined if it's published or the draft */
  releaseId: string | undefined
  /** the type of the currently active document. */
  versionType: DocumentActionsVersionType

  /**
   * The singleton definition id, if the document is configured as a singleton.
   *
   * The context already includes `documentId` and `schemaType` properties, so
   * the full {@link SingletonDefinition} is not provided.
   */
  singleton?: string
}

/**
 * @hidden
 * @beta
 */
export interface DocumentBadgesContext extends ConfigContext {
  documentId?: string
  schemaType: string

  /**
   * The singleton definition id, if the document is configured as a singleton.
   */
  singleton?: string
}

/** @hidden @beta */
export interface DocumentInspectorContext extends ConfigContext {
  documentId?: string
  documentType: string

  /**
   * The singleton definition id, if the document is configured as a singleton.
   */
  singleton?: string

  /**
   * The workspace's resolved beta feature configuration.
   *
   * @internal
   */
  beta?: BetaFeatures
}

/**
 * The document that `document.comments.enabled` is resolved for.
 *
 * @public
 */
export interface DocumentCommentsEnabledContext {
  /**
   * The ID of the document, when it has one.
   */
  documentId?: string
  /**
   * The name of the document's schema type.
   */
  documentType: string

  /**
   * The singleton definition id, if the document is configured as a singleton.
   */
  singleton?: string
}

/** @hidden @beta */
export interface DocumentAskToEditEnabledContext {
  documentId?: string
  documentType: string

  /**
   * The singleton definition id, if the document is configured as a singleton.
   */
  singleton?: string
}

/**
 * @hidden
 * @beta
 */
export type PartialContext<TContext extends ConfigContext> = Pick<
  TContext,
  Exclude<keyof TContext, keyof ConfigContext>
>

/** @hidden @alpha*/
export interface DocumentLayoutProps {
  /**
   * The ID of the document. This is a read-only property and changing it will have no effect.
   */
  documentId: string
  /**
   * The type of the document. This is a read-only property and changing it will have no effect.
   */
  documentType: string
  renderDefault: (props: DocumentLayoutProps) => React.JSX.Element
}

interface DocumentComponents {
  /** @internal */
  unstable_layout?: ComponentType<DocumentLayoutProps>
}

/** @public */
export interface WorkspaceClientOptions {
  /**
   * API version to use. See {@link https://www.sanity.io/docs/api-versioning | api-versioning}
   */
  apiVersion: string
}

/** @hidden @alpha */
export interface WorkspaceSummary extends DefaultPluginsWorkspaceOptions {
  type: 'workspace-summary'
  name: string
  title: string
  /**
   * User supplied component if provided, otherwise falls back to
   * an automatically generated default icon.
   */
  icon: ReactNode
  /** Returns true if a custom icon has been provided in studio config */
  customIcon: boolean
  subtitle?: string
  basePath: string
  /** @see WorkspaceHiddenProperty */
  hidden?: WorkspaceHiddenProperty
  auth: AuthStore
  projectId: string
  dataset: string
  /**
   * API hostname used for requests. Used to determine if the workspace
   * points to staging or production environment.
   * @internal
   */
  apiHost?: string
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  theme: StudioTheme
  /**
   * The locale source. Initialized and memoized on first access.
   *
   * @remarks Object spread, enumeration, and serialization access this enumerable getter.
   */
  i18n: LocaleSource
  /**
   * The workspace's i18next instance, for the screens that render before the workspace
   * resolves. Initialized and memoized on first access.
   *
   * @internal
   */
  i18next: i18n
  /**
   * Emits the resolved workspace each time its auth state changes.
   *
   * @internal
   */
  workspace$: Observable<Workspace>
}

/**
 * Definition for Workspace
 *
 * @public
 */
export interface Workspace {
  type: 'workspace'
  /** The name of the workspace. */
  name: string
  /** The title of the workspace. */
  title: string
  /** The ID of the project. */
  projectId: string
  /** The name of the dataset. */
  dataset: string
  /** The schema of the workspace. */
  schema: Schema
  /** The templates of the workspace. */
  templates: ResolvedTemplate[]
  /** The tools of the workspace. */
  tools: Tool[]
  /** The current user of the workspace. */
  currentUser: CurrentUser | null
  /** Whether the user is authenticated. */
  authenticated: boolean

  /** @internal */
  auth: AuthStore

  /**
   * Returns a client instance.
   * @param clientOptions - Options to pass to the client. See {@link WorkspaceClientOptions}
   */
  getClient: (clientOptions: WorkspaceClientOptions) => SanityClient

  /**
   * Document-related functionality.
   * @hidden
   * @beta
   */
  document: {
    /**
     * Returns an array of actions for the document.
     * @hidden
     * @beta
     */
    actions: (props: PartialContext<DocumentActionsContext>) => DocumentActionComponent[]

    /**
     * Returns an array of badges for the document.
     * @hidden
     * @beta
     */
    badges: (props: PartialContext<DocumentBadgesContext>) => DocumentBadgeComponent[]

    /**
     * Components for the document.
     * @internal
     */
    components?: DocumentComponents

    drafts: {
      /**
       * Whether the workspace provides the draft model for interacting with documents.
       *
       * When switched off, documents may only be edited:
       *
       *  - Inside a release.
       *  - Outside a release if they support live-edit.
       */
      enabled: boolean
    }

    /** @internal */
    unstable_fieldActions: (
      props: PartialContext<DocumentFieldActionsResolverContext>,
    ) => DocumentFieldAction[]

    /**
     * Resolves the production URL for the document.
     * @hidden
     * @beta
     */
    resolveProductionUrl: (
      context: PartialContext<ResolveProductionUrlContext>,
    ) => Promise<string | undefined>

    /**
     * Resolves the new document options.
     * @hidden
     * @beta
     */
    resolveNewDocumentOptions: (context: NewDocumentCreationContext) => InitialValueTemplateItem[]

    /**
     * The resolved singleton definitions.
     *
     * @public
     */
    singletons: SingletonDefinition[]

    /** @alpha */
    unstable_languageFilter: (
      props: PartialContext<DocumentLanguageFilterContext>,
    ) => DocumentLanguageFilterComponent[]

    /**
     * @hidden
     * @beta
     */
    inspectors: (props: PartialContext<DocumentInspectorContext>) => DocumentInspector[]

    /** @internal */
    comments: {
      enabled: (props: DocumentCommentsEnabledContext) => boolean
    }

    /** @hidden @beta */
    askToEdit: {
      enabled: (props: DocumentAskToEditEnabledContext) => boolean
    }
  }

  /**
   * Form-related functionality.
   * @hidden
   * @beta
   */
  form: {
    /**
     * Array-related functionality.
     * @hidden
     * @beta
     */
    arrays: {
      /** Collapsing of long arrays in the form. */
      collapseItems: {
        /** Whether long arrays are collapsed. */
        enabled: boolean

        /** The number of items rendered before the remaining items are collapsed. */
        limit: number

        /** The same, for arrays using the grid layout. Follows `limit` when one is configured. */
        gridLimit: number
      }
    }

    /**
     * File-related functionality.
     * @hidden
     * @beta
     */
    file: {
      /** The asset sources. */
      assetSources: AssetSource[]

      /** Whether direct uploads are enabled. */
      directUploads: boolean
    }

    /**
     * Image-related functionality.
     * @hidden
     * @beta
     */
    image: {
      /** The asset sources. */
      assetSources: AssetSource[]

      /** Whether direct uploads are enabled. */
      directUploads: boolean
    }

    /**
     * Components for the form.
     * @hidden
     * @beta
     */
    components?: FormComponents

    /**
     * these have not been migrated over and are not merged by the form builder
     *
     * @hidden
     * @beta
     */
    unstable?: {
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      CustomMarkers?: FormBuilderCustomMarkersComponent
      Markers?: FormBuilderMarkersComponent
    }
  }

  /**
   * @hidden
   * @beta
   */
  studio?: {
    /**
     * Components for the studio.
     * @hidden
     * @beta
     */
    components?: StudioComponents
  }

  /** @alpha */
  search: {
    filters: SearchFilterDefinition[]
    operators: SearchOperatorDefinition[]
    unstable_partialIndexing?: {
      enabled: boolean
    }
    strategy?: SearchStrategy
  }

  /** @internal */
  i18n: LocaleSource

  /** @internal */
  __internal: {
    /** @internal */
    bifur: BifurClient
    /** @internal */
    staticInitialValueTemplateItems: InitialValueTemplateItem[]
    /** @internal */
    options: WorkspaceOptions
    /**
     * _VERY_ internal, likely to change at any point.
     * @internal
     */
    i18next: i18n

    /**
     * The schema descriptor ID.
     *
     * This can be `undefined` in the case where uploading the schema has been disabled.
     *
     * @internal
     */
    schemaDescriptorId: Promise<string | undefined>
  }
  /**
   * Whether tasks are enabled for this workspace.
   *
   * @public
   */
  tasks?: WorkspaceOptions['tasks']

  scheduledDrafts?: {
    enabled: boolean
  }
  /** @beta */
  releases?: {
    enabled?: boolean
    /**
     * Limit the number of releases that can be created by this workspace.
     */
    limit?: number
    /**
     * Returns an array of actions for the release.
     */
    actions?: (props: PartialContext<ReleaseActionsContext>) => ReleaseActionComponent[]
    /**
     * Resolves the `releases.properties` of the workspace and its plugins, starting from Studio's
     * default rows. Undefined when neither configures any.
     */
    properties?: (
      props: PartialContext<ReleasePropertiesContext>,
      defaultProperties: ReleasePropertyComponent[],
    ) => ReleasePropertyComponent[]
    /**
     * The `releases.detail` of the workspace and its plugins. The workspace overrides plugins, and
     * a later plugin overrides an earlier one.
     */
    detail?: ReleaseDetailComponent
    /**
     * The `releases.metadata` of the workspace and its plugins, merged. The releases plugin adds
     * it to the `sanity.releaseMetadata` schema type, without fields named like a core field.
     * Empty when no workspace or plugin configured any.
     */
    metadata?: ReleaseMetadataConfig
  }

  /** Configuration for studio features.
   * @internal
   */
  beta?: BetaFeatures
  /**
   * Resolved `reactActivityMode` config.
   *
   * Recently used tools stay mounted while another tool is active. `enabled` is `false` only when
   * the root config or a plugin opted out.
   */
  reactActivityMode: {
    /**
     * Whether recently used tools stay mounted while another tool is active.
     *
     * @defaultValue `true`
     */
    enabled: boolean
  }
  /** Configuration for error handling.
   * @beta
   */
  onUncaughtError?: (error: Error, errorInfo: ErrorInfo) => void
  /**
   * @hidden
   * @internal
   */
  announcements?: {
    enabled: boolean
  }
  /**
   * Config for the Sanity Media Library asset source integration.
   * @beta
   */
  mediaLibrary?: WorkspaceOptions['mediaLibrary']

  /**
   * Advanced version control provides features such as inline content diffs in Studio to make
   * resolving conflicts across document versions easier.
   *
   * @beta
   */
  advancedVersionControl: {
    /**
     * Control whether advanced version control functionality is enabled.
     *
     * Advanced version control helps editors identify and resolve divergences
     * between document versions.
     *
     * @beta
     */
    enabled: boolean
  }
  /**
   * The API hostname *explicitly configured* on the workspace (custom CNAMEs,
   * non-default environments). Undefined when the config sets none — note the
   * effective host may still differ from the production default in that case
   * (e.g. staging inferred via `isStaging`); environment defaults are applied
   * where clients are created, not here. Carried over from the workspace
   * summary at runtime; typed here so consumers don't have to re-derive it
   * from a client.
   * @internal
   */
  apiHost?: string
  /**
   * URL base path to use, for instance `/myWorkspace`
   * Note that this will be prepended with any _studio_ base path, eg `/studio/myWorkspace`,
   * and is a client-side routing feature. If you're looking to serve your studio from a subpath,
   * you're probably looking for the `basePath` property in `sanity.cli.ts`/`sanity.cli.js`.
   */
  basePath: string
  /** Subtitle to show under the name of the workspace */
  subtitle?: string
  /** React component to use as icon for this workspace */
  icon: ReactNode
  comments: DefaultPluginsWorkspaceOptions['comments']
  apps?: AppsOptions
}

/**
 * If a single workspace is used, not specifying a name or basePath is acceptable
 *
 *
 * @hidden
 * @beta
 */
export type SingleWorkspace = Omit<WorkspaceOptions, 'name' | 'basePath'> & {
  name?: string
  basePath?: string
}

/**
 * @hidden
 * @beta
 */
export type Config = SingleWorkspace | WorkspaceOptions[]

/**
 * @hidden
 * @beta
 */
export interface MissingConfigFile {
  missingConfigFile: true
}

/** @internal */
export interface PreparedConfig {
  type: 'prepared-config'
  workspaces: WorkspaceSummary[]
}

export type {AuthConfig} from './auth/types'

/** @beta */
export type DefaultPluginsWorkspaceOptions = {
  comments: {legacy: boolean}
  tasks: {enabled: boolean}
  scheduledDrafts: {enabled: boolean}
  variants: {
    enabled: boolean
    /** @alpha */
    metadata?: VariantMetadataConfig
  }
  releases: {
    enabled?: boolean
    /**
     * Limit the number of releases that can be created by this workspace.
     */
    limit?: number
    /**
     * Actions for releases.
     */
    actions?: ReleaseActionComponent[] | ReleaseActionsResolver
    /**
     * Rows Studio shows after the built-in rows in the properties of the release page while
     * `beta.variants` is enabled. An array adds rows. A function gets Studio's rows as `prev`, one
     * per field in `releases.metadata`, and returns the rows to show.
     *
     * Studio calls each row as a hook, and the row returns a description, or `null` to hide it.
     * Define rows at module scope: a row created inside the function is a new hook each time the
     * release or its documents change, and loses its state.
     *
     * If the documents of the release fail to load, Studio shows its own rows only, including any the
     * function removes, with an error below them.
     *
     * @beta
     */
    properties?: ReleasePropertyComponent[] | ReleasePropertiesResolver
    /**
     * A component Studio renders under the release description on the release page while
     * `beta.variants` is enabled. It receives the release, with its metadata, and the documents in
     * the release. If the documents fail to load, Studio shows an error in its place. The workspace
     * overrides plugins, and a later plugin overrides an earlier one.
     *
     * @beta
     */
    detail?: ReleaseDetailComponent
    /**
     * Fields stored on release metadata, with the fieldsets, groups and validation that
     * organize them. They are added to the `sanity.releaseMetadata` schema type, and Studio
     * renders them on create and in the edit-release dialog while `beta.variants` is enabled.
     *
     * @beta
     */
    metadata?: ReleaseMetadataConfig
  }
  mediaLibrary?: MediaLibraryConfig
}

/**
 * The part of the `sanity.releaseMetadata` object type a workspace or plugin configures. The
 * core fields (`title`, `description`, `releaseType`, `intendedPublishAt` and `cardinality`)
 * always come first and can't be redeclared: a field with one of those names is dropped with a
 * warning.
 *
 * Plugins and the root config are merged in order: a later field, fieldset or group with the
 * same name replaces the earlier one, with a warning, and every config's validation applies.
 *
 * @example
 * ```ts
 * defineConfig({
 *   releases: {
 *     metadata: {
 *       fieldsets: [{name: 'review', title: 'Review'}],
 *       fields: [defineField({name: 'legalReview', type: 'string', fieldset: 'review'})],
 *     },
 *   },
 * })
 * ```
 *
 * @beta
 */
export interface ReleaseMetadataConfig {
  fields?: FieldDefinition[]
  fieldsets?: FieldsetDefinition[]
  groups?: FieldGroupDefinition[]
  validation?: SchemaValidationValue
}

/**
 * Config for the Sanity Media Library asset source integration.
 * @beta
 */
export interface MediaLibraryConfig {
  /**
   * Whether the Media Library is enabled.
   */
  enabled?: boolean
  /**
   * The ID of the Media Library that is connected to the Studio.
   * If not provided, the Media Library will be automatically detected.
   */
  libraryId?: string
  /**
   * Internal configuration for the Media Library.
   * @internal
   * @hidden
   */
  __internal?: {
    /**
     * Override the Media Library frontend host URL.
     * Used for internal testing against local or custom environments.
     * @example 'http://localhost:3001'
     * @internal
     * @hidden
     */
    frontendHost?: string
    /**
     * Use the module-federated Media Library asset source view instead of the
     * iframe-based select dialog, when the Studio runs inside the workbench
     * and the organization's Media Library app exposes an `asset_source`
     * view. Defaults to `true` — an enabled Media Library picks up the
     * federated view automatically; set `false` to force the iframe dialog.
     * When discovery or loading fails, the iframe dialog is used regardless
     * of this setting.
     * @internal
     * @hidden
     */
    federatedAssetSource?: boolean
  }
}

/**
 * Identity of a federated `asset_source` view brokered from the hosting
 * workbench — an organization application (SDK app) exposing a view built
 * with `defineAssetSourceView`.
 *
 * @beta
 */
export interface FederatedAssetSourceViewInfo {
  /** The publishing application's id. */
  applicationId: string
  /** Stable, immutable application identity (`ApplicationBase.name`). */
  applicationName: string
  /** Human-readable application title. */
  applicationTitle: string
  /** The view's name, unique within its application. */
  name: string
  /** Human-readable view title. */
  title: string
}

/**
 * Config for asset sources provided by federated `asset_source` views:
 * organization applications published through the hosting workbench (SDK
 * apps exposing views built with `defineAssetSourceView`). Each brokered
 * view becomes its own Studio asset source on image and file fields.
 *
 * Only effective when the Studio runs inside the workbench shell — outside
 * it no views are brokered and the config is inert. The Media Library's own
 * view is not governed by this config: it replaces the built-in Media
 * Library source's dialog and is gated by
 * `mediaLibrary.__internal.federatedAssetSource`.
 *
 * @beta
 */
export interface FederatedAssetSourcesConfig {
  /**
   * Whether brokered `asset_source` views become Studio asset sources.
   * Defaults to `false`.
   */
  enabled?: boolean
  /**
   * Choose which brokered views become asset sources (defaults to all when
   * omitted). This is a Studio-wide gate — to scope a source to individual
   * fields instead, use `options.sources` on the schema field (the predicate
   * form matches federated sources without knowing their application id,
   * e.g. `(source) => source.name.endsWith(':dropbox')`).
   */
  filter?: (view: FederatedAssetSourceViewInfo) => boolean
  /**
   * Choose which brokered views accept Studio field uploads (defaults to
   * none when omitted). A view opted in here receives the dropped/picked
   * files on a headless upload mount and owns the transport to its service;
   * views without an upload transport should not be opted in — they would
   * appear as upload destinations only to fail the files. This predicate
   * stands in until view declarations can carry an upload capability flag.
   */
  uploads?: (view: FederatedAssetSourceViewInfo) => boolean
}

/**
 * A selectable value for a known variant condition key.
 *
 * @internal
 */
export interface VariantConditionValue {
  value: string
  title?: string
  description?: string
}

/**
 * A known variant condition key and the values it may take.
 *
 * @internal
 */
export interface VariantConditionMap {
  /** Persisted condition key. */
  name: string
  /** Picker heading; falls back to {@link VariantConditionMap.name}. */
  title?: string
  description?: string
  /** Allowed values. String entries and `{value, title}` objects may be mixed in one list. */
  values: (string | VariantConditionValue)[]
}

/**
 * Context passed to a `beta.variants.types` resolver.
 *
 * @internal
 */
export type VariantTypeContext = Pick<ConfigContext, 'projectId' | 'dataset' | 'getClient'>

/**
 * Context passed to a per-type `conditions` resolver. `type` is the variant type key
 * (`variant`, `language`, …) whose conditions are being loaded.
 *
 * @internal
 */
export type VariantConditionsContext = VariantTypeContext & {type: string}

/**
 * Static or resolved list of known variant conditions for one variant type.
 *
 * @internal
 */
export type VariantConditions =
  | VariantConditionMap[]
  | ((context: VariantConditionsContext) => VariantConditionMap[] | Promise<VariantConditionMap[]>)

/**
 * One orthogonal variant dimension. Condition keys declared here must not appear on another type.
 *
 * @internal
 */
export interface VariantTypeConfig {
  /** Navbar label. The built-in `variant` type falls back to "Variant". Other types fall back to the type key. */
  label?: string
  description?: string
  /**
   * Known condition keys for this type. Omit for free-text keys and values.
   * A function receives {@link VariantConditionsContext}.
   */
  conditions?: VariantConditions
}

/**
 * The part of the `sanity.variantMetadata` object type a workspace or plugin configures. The
 * core fields (`title`, `description` and `type`) always come first and can't be redeclared: a
 * field with one of those names is dropped with a warning.
 *
 * Plugins and the root config are merged in order: a later field, fieldset or group with the
 * same name replaces the earlier one, with a warning, and every config's validation applies.
 *
 * @example
 * ```ts
 * defineConfig({
 *   beta: {
 *     variants: {
 *       enabled: true,
 *       metadata: {
 *         fields: [defineField({name: 'owner', type: 'string'})],
 *       },
 *     },
 *   },
 * })
 * ```
 *
 * @hidden
 * @alpha
 */
export interface VariantMetadataConfig {
  fields?: FieldDefinition[]
  fieldsets?: FieldsetDefinition[]
  groups?: FieldGroupDefinition[]
  validation?: SchemaValidationValue
}

/**
 * Variant types supplied in config.
 *
 * The object form only types `variant`. Other keys are rejected until `assertOnlyVariantType`
 * is removed.
 *
 * @internal
 */
export type VariantTypesConfig =
  | {variant?: VariantTypeConfig}
  | ((
      context: VariantTypeContext,
    ) => Record<string, VariantTypeConfig> | Promise<Record<string, VariantTypeConfig>>)

/**
 * @internal
 * Configuration for studio beta features.
 * */
export interface BetaFeatures {
  /**
   * Config for the history events API.
   *
   * Document history always uses the events API. `releases` enables it for the release activity
   * feed.
   */
  eventsAPI?: {
    releases?: boolean
  }
  /**
   * Config for variants beta features in Studio.
   */
  variants?: {
    enabled?: boolean
    /**
     * Variant types and the condition keys each type owns.
     *
     * Omit to use a single freeform `variant` type. Only the `variant` key is accepted.
     *
     * A function may return a promise and is called when a variant surface first needs the
     * types, not at studio boot. It receives {@link VariantTypeContext}.
     *
     * @example
     * ```ts
     * types: {
     *   variant: {
     *     label: 'Variant',
     *     conditions: async ({getClient, type}) => {
     *       const client = getClient({apiVersion: '2024-01-01'})
     *       return await client.fetch(CONDITIONS_QUERY, {type})
     *     },
     *   },
     * }
     * ```
     */
    types?: VariantTypesConfig
    /**
     * Fields stored on variant metadata, with the fieldsets, groups and validation that
     * organize them. They are added to the `sanity.variantMetadata` schema type.
     *
     * Once resolved, the `beta.variants.metadata` of the workspace and its plugins, merged.
     */
    metadata?: VariantMetadataConfig
  }
  /**
   * Control whether the preview of the new document group inventory is
   * switched on.
   *
   * This is the new UI for managing and navigating versions and variants of
   * documents. It replaces the version chips that currently appear at the top
   * of the document editor.
   *
   * It is switched on automatically when `beta.variants.enabled` is true.
   */
  documentGroupInventory?: {
    enabled?: boolean
  }
  /**
   * Close the Studio's real-time listener connections while its browser tab is in the background,
   * and open them again when the tab is shown.
   *
   * Browsers limit how many connections a site can keep open at once, and every Studio tab
   * counts against the same limit. With many Studio tabs open, listeners in the tab you are
   * working in can fail to connect. With this switched on, a tab that has been hidden for 30
   * seconds gives its listener connections up, and a tab opened in the background does not
   * connect until it is first shown. When the tab is shown again, the Studio reconnects and
   * refreshes whatever changed in the meantime. A document with changes that have not been
   * saved yet keeps every listener connected until the changes are saved.
   *
   * This feature is not ready for production yet. Only enable it to test in development and
   * staging environments.
   */
  releaseBackgroundListeners?: {
    enabled?: boolean
  }
  /**
   * Show which app a change was made through in the document History list and the document
   * status bar. Changes made through an OAuth app, such as an agent or the MCP server, get a
   * badge on the person's avatar and the app's name ("via Content Agent") beside it.
   *
   * This feature is not ready for production yet. Only enable it to test in development and
   * staging environments.
   */
  actorAttribution?: {
    enabled?: boolean
  }
}
