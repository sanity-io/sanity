import {createContext} from 'react'

import type {DiffViewContextValue} from '../../core/diffView/types/diffViewContext'

/**
 * The diff view ("Compare versions") of the document being rendered:
 *
 * - `undefined`, the default: no diff view is mounted above. The `sanity/diff-view` plugin's
 *   document layout mounts one here, and the openers render nothing.
 * - a value: the diff view is available. The openers render and call it, and a nested diff view
 *   layout passes through, so a second registration of the plugin adds nothing.
 * - `null`: the diff view is disabled. Neither the openers nor a diff view layout render. The
 *   diff view sets it around its own comparison panes, and a host disables the diff view for a
 *   document by rendering it inside `<DiffViewContext value={null}>`.
 *
 * @internal
 */
export const DiffViewContext = createContext<DiffViewContextValue | null | undefined>(undefined)
