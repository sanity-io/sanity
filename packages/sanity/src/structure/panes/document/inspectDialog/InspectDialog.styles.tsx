import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {JSON_INSPECTOR_CSS} from './jsonInspectorStyles'

const styles = stylex.create({
  wrapper: {
    '--json-inspector-font-family': primitives['--sanity-font-family-mono'],
    '--json-inspector-font-size': primitives['--sanity-font-code-1-font-size'],
    '--json-inspector-line-height': primitives['--sanity-font-code-1-line-height'],
    '--json-inspector-indent': primitives['--sanity-space-4'],
    '--json-inspector-root-padding': primitives['--sanity-space-3'],
    '--json-inspector-value-gap': `calc(${primitives['--sanity-space-4']} / 2)`,
    '--json-inspector-property-color': semantic['--sanity-color-syntax-property'],
    '--json-inspector-constant-color': semantic['--sanity-color-syntax-constant'],
    '--json-inspector-string-color': semantic['--sanity-color-syntax-string'],
    '--json-inspector-boolean-color': semantic['--sanity-color-syntax-boolean'],
    '--json-inspector-number-color': semantic['--sanity-color-syntax-number'],
  },
})

/**
 * Hosts the third-party JSON inspector. Its class names are styled by `JSON_INSPECTOR_CSS`, from
 * the custom properties set here. The rules go in one hoisted `<style>` element, as StyleX can only
 * style the elements that apply its own classes.
 */
export function JSONInspectorWrapper(props: {children: ReactNode}) {
  return (
    <div data-ui="JSONInspectorWrapper" {...stylex.props(styles.wrapper)}>
      <style href="sanity-json-inspector" precedence="medium">
        {JSON_INSPECTOR_CSS}
      </style>
      {props.children}
    </div>
  )
}
