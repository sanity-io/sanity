import {type Path} from '@sanity/types'

import {type BaseStructureToolPaneProps} from '../types'

/** @internal */
export type DocumentPaneProviderProps = {
  children?: React.ReactNode
  onFocusPath?: (path: Path) => void
  onSetMaximizedPane?: () => void
  maximized?: boolean
} & BaseStructureToolPaneProps<'document'>
