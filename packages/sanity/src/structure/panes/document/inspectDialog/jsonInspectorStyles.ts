/**
 * The class names of `@rexxars/react-json-inspector`, which StyleX can't reach: it only styles the
 * elements that apply its classes. Every value comes from the custom properties that
 * `JSONInspectorWrapper` sets from the theme.
 */
export const JSON_INSPECTOR_CSS = `
[data-ui='JSONInspectorWrapper'] .json-inspector,
[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__selection {
  font-family: var(--json-inspector-font-family);
  font-size: var(--json-inspector-font-size);
  line-height: var(--json-inspector-line-height);
  color: var(--card-code-fg-color);
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__leaf {
  padding-left: var(--json-inspector-indent);
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__leaf.json-inspector__leaf_root {
  padding-top: var(--json-inspector-root-padding);
  padding-left: 0;
}

[data-ui='JSONInspectorWrapper']
  .json-inspector
  > .json-inspector__leaf_root
  > .json-inspector__line
  > .json-inspector__key {
  display: none;
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__line {
  display: block;
  position: relative;
  cursor: default;
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__line::after {
  content: '';
  position: absolute;
  top: 0;
  left: -200px;
  right: -50px;
  bottom: 0;
  z-index: -1;
  pointer-events: none;
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__line:hover::after {
  background: var(--card-code-bg-color);
}

[data-ui='JSONInspectorWrapper']
  .json-inspector
  .json-inspector__leaf_composite
  > .json-inspector__line {
  cursor: pointer;
}

[data-ui='JSONInspectorWrapper']
  .json-inspector
  .json-inspector__leaf_composite
  > .json-inspector__line::before {
  content: '▸ ';
  font-size: var(--json-inspector-font-size);
  line-height: var(--json-inspector-line-height);
}

[data-ui='JSONInspectorWrapper']
  .json-inspector
  .json-inspector__leaf_expanded.json-inspector__leaf_composite
  > .json-inspector__line::before {
  content: '▾ ';
  font-size: var(--json-inspector-font-size);
  line-height: var(--json-inspector-line-height);
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__radio,
[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__flatpath {
  display: none;
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__value {
  margin-left: var(--json-inspector-value-gap);
}

[data-ui='JSONInspectorWrapper']
  .json-inspector
  > .json-inspector__leaf_root
  > .json-inspector__line
  > .json-inspector__key
  + .json-inspector__value {
  margin: 0;
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__key {
  color: var(--json-inspector-property-color);
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__value_helper,
[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__value_null {
  color: var(--json-inspector-constant-color);
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__not-found {
  padding-top: var(--json-inspector-root-padding);
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__value_string {
  color: var(--json-inspector-string-color);
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__value_boolean {
  color: var(--json-inspector-boolean-color);
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__value_number {
  color: var(--json-inspector-number-color);
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__show-original {
  display: inline-block;
  padding: 0 6px;
  cursor: pointer;
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__show-original:hover {
  color: inherit;
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__show-original::before {
  content: '↔';
}

[data-ui='JSONInspectorWrapper'] .json-inspector .json-inspector__show-original:hover::after {
  content: ' expand';
}
`
