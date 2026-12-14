import '@repo/eval-sanity-theme/css/fonts.css'

import {type Decorator} from '@storybook/react-vite'
import {clsx} from 'clsx'
import {type ComponentProps, type ReactNode, useLayoutEffect} from 'react'

import {paddingDefs, shapeDefs} from '../../props'
import {tab} from '../../tabs/Tab.css'
import {tabTone} from '../../tabs/tabTone.css'
import {propsClassName} from '../utils'
import {storyCanvas, storyRow} from './storyHelpers.css'

/**
 * Stories render before the kit has its provider, so this does what the provider's `data-scheme`
 * does: it puts the scheme on the document, where the popups (which render into `document.body`)
 * find it too.
 */
function SchemeCanvas(props: {children: ReactNode; scheme: 'light' | 'dark'}) {
  const {children, scheme} = props
  useLayoutEffect(() => {
    const root = document.documentElement
    const previous = root.dataset.scheme
    root.dataset.scheme = scheme
    root.style.colorScheme = scheme
    return () => {
      if (previous === undefined) delete root.dataset.scheme
      else root.dataset.scheme = previous
      root.style.colorScheme = ''
    }
  }, [scheme])

  return (
    <div className={storyCanvas} data-scheme={scheme}>
      {children}
    </div>
  )
}

/** A decorator that renders the story on the canvas of a color scheme */
export function withScheme(scheme: 'light' | 'dark'): Decorator {
  return (Story) => (
    <SchemeCanvas scheme={scheme}>
      <Story />
    </SchemeCanvas>
  )
}

/** A row of things, for stories that show a few states side by side */
export function Row(props: {children: ReactNode}) {
  return <div className={storyRow}>{props.children}</div>
}

/** The button a menu button opens from, in place of the kit's `Button` */
export function StoryButton(props: ComponentProps<'button'> & {selected?: boolean}) {
  const {className, selected, ...rest} = props
  return (
    <button
      type="button"
      {...rest}
      className={clsx(
        tab,
        tabTone.default,
        propsClassName({padding: 3}, paddingDefs),
        propsClassName({radius: 2}, shapeDefs),
        className,
      )}
      data-selected={selected ? '' : undefined}
    />
  )
}
