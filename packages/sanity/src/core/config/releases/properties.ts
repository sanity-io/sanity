import {type ComponentType} from 'react'

import {type DocumentInRelease} from '../../releases/tool/detail/types'
import {type ConfigContext} from '../types'
import {type ReleaseDetailProps} from './detail'

/**
 * @beta
 */
export interface ReleasePropertyProps {
  release: ReleaseDetailProps['release']
  documents: DocumentInRelease[]
}

/**
 * One row in the properties of the release page.
 *
 * @beta
 */
export interface ReleasePropertyDescription {
  label: string
  /** One line of text. A value that does not fit is truncated, and the tooltip shows all of it. */
  value: string
  /** A `@sanity/icons` component, sized like the built-in property glyphs. */
  icon?: ComponentType
  /** Colours the value. */
  tone?: 'positive' | 'caution' | 'critical'
  /** Makes the value a link. */
  href?: string
  /** Defaults to the full value. */
  tooltip?: string
}

/**
 * Studio calls this as a hook, so it can use hooks. Return `null` to hide the row.
 *
 * @beta
 */
export interface ReleasePropertyComponent {
  (props: ReleasePropertyProps): ReleasePropertyDescription | null
  /** The name of the metadata field a default row shows. Unset on other rows. */
  field?: string
  displayName?: string
}

/**
 * @beta
 */
export type ReleasePropertiesContext = ConfigContext & ReleasePropertyProps
