import {Card, Stack} from '@sanity/ui'
import {Code} from '@sanity/ui/code'
import {type CSSProperties} from 'react'

import {type Conditions} from './query'

const TOKEN_SELECT_STYLE: CSSProperties = {
  font: 'inherit',
  color: 'inherit',
  lineHeight: 'inherit',
  background: 'transparent',
  border: '1px solid var(--card-border-color)',
  borderRadius: 3,
  margin: 0,
  padding: '0 18px 0 4px',
  appearance: 'none',
  cursor: 'pointer',
}

const TOKEN_CARET_STYLE: CSSProperties = {
  position: 'absolute',
  right: 5,
  pointerEvents: 'none',
  opacity: 0.6,
}

/** A select that reads as a value in the code: `'returning'`, or `choose…` while unset. */
function TokenSelect(props: {
  label: string
  value: string
  values: string[]
  onChange: (value: string) => void
}) {
  const {label, value, values, onChange} = props
  return (
    <span style={{position: 'relative', display: 'inline-flex', alignItems: 'center'}}>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        style={value ? TOKEN_SELECT_STYLE : {...TOKEN_SELECT_STYLE, borderStyle: 'dashed'}}
      >
        <option value="">choose…</option>
        {values.map((option) => (
          <option key={option} value={option}>
            &apos;{option}&apos;
          </option>
        ))}
      </select>
      <span aria-hidden style={TOKEN_CARET_STYLE}>
        ▾
      </span>
    </span>
  )
}

/**
 * The `client.fetch` call with the `variant` option, where every condition value is picked in
 * place. A condition that is sent is highlighted; one that is not reads as a commented-out line.
 */
export function VariantFetchCode(props: {
  options: [key: string, values: string[]][]
  conditions: Conditions
  onChange: (conditions: Conditions) => void
}) {
  const {options, conditions, onChange} = props

  const setCondition = (key: string, value: string) => {
    const next = {...conditions, [key]: value}
    onChange(Object.fromEntries(Object.entries(next).filter(([, v]) => v)))
  }

  return (
    <Card padding={3} radius={2} border tone="transparent">
      <Stack gap={2}>
        <Code size={1}>{'const data = await client.fetch(query, {}, {'}</Code>
        <Code size={1}>{'  variant: {'}</Code>
        {options.map(([key, values]) => {
          const value = conditions[key] ?? ''
          const select = (
            <TokenSelect
              label={`${key} condition`}
              value={value}
              values={values}
              onChange={(next) => setCondition(key, next)}
            />
          )
          return value ? (
            <Card key={key} tone="positive" padding={1} radius={1} style={{margin: -4}}>
              <Code size={1}>
                {`    ${key}: `}
                {select},
              </Code>
            </Card>
          ) : (
            <Code key={key} size={1}>
              <span style={{opacity: 0.55}}>{`    // ${key}: `}</span>
              {select}
            </Code>
          )
        })}
        <Code size={1}>{'  },'}</Code>
        <Code size={1}>{'})'}</Code>
      </Stack>
    </Card>
  )
}
