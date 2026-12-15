import {type ComponentProps} from 'react'

import {createPreloadableLazyComponent} from '../../core/components/lazy/createLazyComponent'
import {type Dialog} from './Dialog'

/**
 * The `Dialog` of `ui-components`, loaded on first render, for the screens that the `sanity`
 * entry (and so the login screen) imports statically: the Base UI dialog behind it is not part of
 * the graph a studio downloads before sign-in. Code that is only loaded after sign-in imports
 * `Dialog`. `LazyDialog.preload()` starts the load ahead of the first render, from code that only
 * runs after sign-in.
 *
 * @internal
 */
export const LazyDialog = createPreloadableLazyComponent<ComponentProps<typeof Dialog>>(
  () => import('./Dialog.lazy'),
  {fallback: null},
)
