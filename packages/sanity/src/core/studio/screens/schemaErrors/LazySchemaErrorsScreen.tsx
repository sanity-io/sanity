import {type ComponentProps} from 'react'

import {createLazyComponent} from '../../../components/lazy/createLazyComponent'
import {type SchemaErrorsScreen as SchemaErrorsScreenImplementation} from './SchemaErrorsScreen'

/**
 * The screen for a schema with errors. It renders only when a studio's schema is invalid, and
 * brings the Astryx breadcrumbs and the rest of the screen with it, so it loads on first render
 * instead of being part of what every studio downloads before its login screen.
 */
export const SchemaErrorsScreen = createLazyComponent<
  ComponentProps<typeof SchemaErrorsScreenImplementation>
>(() => import('./SchemaErrorsScreen.lazy'), {fallback: null})
