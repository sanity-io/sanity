import {createContext} from 'react'

/**
 * Whether comments are enabled for the document being rendered, as the `CommentsEnabledProvider`
 * of whichever comments plugin is active resolves it from the workspace's
 * `document.comments.enabled` config (only one of the two plugins is registered at a time).
 * Synchronous; the plan check behind `CommentsModePromiseContext` only decides the mode.
 *
 * Unset (`undefined`) outside a provider, which `useCommentsEnabled` reads as disabled, so document
 * UI rendered without the provider shows no comments. An explicit `false` from an ancestor, such as
 * the diff view, also stops the comments document layout from mounting its providers.
 * @internal
 */
export const CommentsEnabledContext = createContext<boolean | undefined>(undefined)
