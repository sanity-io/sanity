import {type ComponentType, useLayoutEffect} from 'react'

import {globalStyle} from './GlobalStyle.css'

const GLOBAL_STYLE_CLASSES = globalStyle.split(' ')

/**
 * The document-wide styles of the studio: scrollbars, the resize handle, text selection and the
 * page background. They live on a class of the `<html>` element, as Panda CSS has no global rules.
 */
export const GlobalStyle: ComponentType = () => {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.add(...GLOBAL_STYLE_CLASSES)
    return () => root.classList.remove(...GLOBAL_STYLE_CLASSES)
  }, [])

  return null
}
