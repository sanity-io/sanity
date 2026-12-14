import {type ComponentProps} from 'react'

import {createLazyComponent} from '../../core/components/lazy/createLazyComponent'
import {type Dialog} from './Dialog'

/**
 * The `Dialog` of `ui-components`, loaded on first render, for the screens that the `sanity`
 * entry (and so the login screen) imports statically: the Base UI dialog behind it is not part of
 * the graph a studio downloads before sign-in. Code that is only loaded after sign-in imports
 * `Dialog`.
 *
 * @internal
 */
export const LazyDialog = createLazyComponent<ComponentProps<typeof Dialog>>(
  () => import('./Dialog.lazy'),
  {fallback: null},
)
