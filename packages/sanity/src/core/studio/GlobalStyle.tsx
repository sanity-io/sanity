import {type ComponentType, useLayoutEffect} from 'react'

import {useColorSchemeValue} from './colorScheme'
import {documentScheme, globalStyle} from './GlobalStyle.css'

const GLOBAL_STYLE_CLASSES = globalStyle.split(' ')

/**
 * The document-wide styles of the studio: scrollbars, the resize handle, text selection and the
 * page background. They live on a class of the `<html>` element, as Panda CSS has no global rules.
 *
 * The page takes the scheme the studio shows, which a workspace can force against the preference
 * of the user, so `<html>` carries `data-scheme` as the `KitProvider` does for the studio.
 */
export const GlobalStyle: ComponentType = () => {
  const scheme = useColorSchemeValue()

  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.add(...GLOBAL_STYLE_CLASSES)
    return () => root.classList.remove(...GLOBAL_STYLE_CLASSES)
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    const classes = documentScheme[scheme].split(' ')
    const previous = root.getAttribute('data-scheme')
    root.setAttribute('data-scheme', scheme)
    root.classList.add(...classes)
    return () => {
      root.classList.remove(...classes)
      if (previous === null) root.removeAttribute('data-scheme')
      else root.setAttribute('data-scheme', previous)
    }
  }, [scheme])

  return null
}
