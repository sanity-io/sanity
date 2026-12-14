import {type ReactNode} from 'react'

/**
 * Styles for the markup `@rexxars/react-json-inspector` renders. Its class names are fixed, and
 * StyleX has no descendant selectors, so these are plain rules scoped to the wrapper. React hoists
 * the `<style>` into the head once, however many inspectors mount.
 */
const JSON_INSPECTOR_CSS = `
[data-json-inspector-wrapper] .json-inspector,
[data-json-inspector-wrapper] .json-inspector .json-inspector__selection {
  font-family: var(--sanity-font-family-mono);
  font-size: var(--sanity-font-code-1-font-size);
  line-height: var(--sanity-font-code-1-line-height);
  color: var(--card-code-fg-color);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__leaf {
  padding-left: var(--sanity-space-4);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__leaf.json-inspector__leaf_root {
  padding-top: var(--sanity-space-3);
  padding-left: 0;
}

[data-json-inspector-wrapper] .json-inspector > .json-inspector__leaf_root > .json-inspector__line > .json-inspector__key {
  display: none;
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__line {
  display: block;
  position: relative;
  cursor: default;
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__line::after {
  content: '';
  position: absolute;
  top: 0;
  left: -200px;
  right: -50px;
  bottom: 0;
  z-index: -1;
  pointer-events: none;
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__line:hover::after {
  background: var(--card-code-bg-color);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__leaf_composite > .json-inspector__line {
  cursor: pointer;
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__leaf_composite > .json-inspector__line::before {
  content: '▸ ';
  margin-left: calc(0px - var(--sanity-space-4) + 3px);
  font-size: var(--sanity-font-code-1-font-size);
  line-height: var(--sanity-font-code-1-line-height);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__leaf_expanded.json-inspector__leaf_composite > .json-inspector__line::before {
  content: '▾ ';
  font-size: var(--sanity-font-code-1-font-size);
  line-height: var(--sanity-font-code-1-line-height);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__radio,
[data-json-inspector-wrapper] .json-inspector .json-inspector__flatpath {
  display: none;
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__value {
  margin-left: calc(var(--sanity-space-4) / 2);
}

[data-json-inspector-wrapper] .json-inspector > .json-inspector__leaf_root > .json-inspector__line > .json-inspector__key + .json-inspector__value {
  margin: 0;
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__key {
  color: var(--sanity-color-syntax-property);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__value_helper,
[data-json-inspector-wrapper] .json-inspector .json-inspector__value_null {
  color: var(--sanity-color-syntax-constant);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__not-found {
  padding-top: var(--sanity-space-3);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__value_string {
  color: var(--sanity-color-syntax-string);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__value_boolean {
  color: var(--sanity-color-syntax-boolean);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__value_number {
  color: var(--sanity-color-syntax-number);
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__show-original {
  display: inline-block;
  padding: 0 6px;
  cursor: pointer;
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__show-original:hover {
  color: inherit;
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__show-original::before {
  content: '↔';
}

[data-json-inspector-wrapper] .json-inspector .json-inspector__show-original:hover::after {
  content: ' expand';
}
`

export function JSONInspectorWrapper({children}: {children?: ReactNode}) {
  return (
    <div data-json-inspector-wrapper="">
      <style href="sanity-json-inspector" precedence="default">
        {JSON_INSPECTOR_CSS}
      </style>
      {children}
    </div>
  )
}
