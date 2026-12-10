import {createContext} from 'react'

/**
 * Whether comments are enabled for the document being rendered. `undefined` until something
 * decides: the `CommentsEnabledProvider` of whichever comments plugin is active resolves it from
 * the workspace's `document.comments.enabled` config (only one of the two plugins is registered at
 * a time), and any ancestor can set `false` to turn comments off for everything below it, such as
 * the read-only panes of the diff view. An explicit `false` wins over the config, and the comments
 * document layouts then mount no comments providers, so nothing loads for comments there.
 * Synchronous; the plan check behind `CommentsModePromiseContext` only decides the mode. Readers
 * that need a boolean use `useCommentsEnabled()`, which reads `undefined` as disabled, so document
 * UI rendered without the provider shows no comments.
 * @internal
 */
export const CommentsEnabledContext = createContext<boolean | undefined>(undefined)
