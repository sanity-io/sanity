import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'

import {normalizeReproPath} from './reproPath'

/**
 * The "where in the test studio does it reproduce" input. Whatever was typed
 * or pasted collapses to the normalized path on blur, so a pasted test-studio
 * URL visibly becomes just its path before it is saved.
 */
export function ReproPathInput(props: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  const {value, onChange, placeholder = '/test/structure/author;abc'} = props
  return (
    <TextInput
      size="sm"
      placeholder={placeholder}
      // The visible label is a sibling in both call sites, not a <label>
      label="Test studio path"
      isLabelHidden
      value={value}
      onChange={onChange}
      onBlur={() => {
        const normalized = normalizeReproPath(value) ?? ''
        if (normalized !== value) onChange(normalized)
      }}
    />
  )
}

/** The input with its label and hint, for dialogs. */
export function ReproPathField(props: {
  value: string
  onChange: (value: string) => void
  /** What the path is appended to, lowercase, e.g. "every preview build the bisect proposes". */
  appliesTo: string
}) {
  const {value, onChange, appliesTo} = props
  return (
    <VStack gap={3}>
      <Text type="label" weight="medium" as="div">
        Test studio path{' '}
        <Text as="span" type="supporting" color="secondary">
          (optional)
        </Text>
      </Text>
      <ReproPathInput value={value} onChange={onChange} />
      <Text size="xsm" color="secondary" as="div">
        Where the issue reproduces — {appliesTo} opens there. Paste a test-studio URL and only its
        path is kept.
      </Text>
    </VStack>
  )
}
