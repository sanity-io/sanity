import {type ComponentType} from 'react'

import {useMiddlewareComponents} from '../../core/config/components/useMiddlewareComponents'
import {pickDocumentLayoutComponent} from '../../core/config/document/pickDocumentLayoutComponent'
import {type DocumentLayoutProps} from '../../core/config/types'
import {DocumentEditorLayout} from './DocumentEditorLayout'

/**
 * A hook that returns the document layout composed
 * by the Components API (`document.components.layout`).
 */
export function useDocumentEditorLayoutComponent(): ComponentType<
  Omit<DocumentLayoutProps, 'renderDefault'>
> {
  return useMiddlewareComponents({
    pick: pickDocumentLayoutComponent,
    defaultComponent: DocumentEditorLayout,
  })
}
