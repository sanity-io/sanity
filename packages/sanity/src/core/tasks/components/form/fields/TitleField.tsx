import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ChangeEvent, useCallback, useEffect, useRef} from 'react'

import {set, unset} from '../../../../form/patch/patch'
import {type PatchEvent} from '../../../../form/patch/PatchEvent'
import {type FormPatch} from '../../../../form/patch/types'
import {type StringFieldProps} from '../../../../form/types/fieldProps'

const styles = stylex.create({
  root: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    paddingTop: primitives['--sanity-space-3'],
  },
  input: {
    resize: 'none',
    overflow: 'hidden',
    appearance: 'none',
    background: 'none',
    borderWidth: 0,
    padding: 0,
    borderRadius: 0,
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    fontFamily: primitives['--sanity-font-family-sans'],
    fontWeight: 600,
    fontSize: primitives['--sanity-font-text-3-font-size'],
    lineHeight: primitives['--sanity-font-text-3-line-height'],
    margin: 0,
    position: 'relative',
    zIndex: 1,
    display: 'block',
    transitionProperty: {'default': 'height', ':-webkit-autofill': 'background-color'},
    transitionDuration: {'default': '500ms', ':-webkit-autofill': '5000s'},
    transitionDelay: {'default': null, ':-webkit-autofill': '86400s'},
    // Disables Chrome's autofill styles
    WebkitTextFillColor: {
      'default': null,
      ':-webkit-autofill': `${semantic['--sanity-color-input-default-enabled-fg']} !important`,
    },
    color: {
      'default': semantic['--sanity-color-input-default-enabled-fg'],
      '::placeholder': semantic['--sanity-color-input-default-enabled-placeholder'],
    },
  },
})

export function Title(props: {
  value: string | undefined
  path?: Path
  onChange: (patch: FormPatch | PatchEvent | FormPatch[]) => void
  placeholder?: string
}) {
  const {value, onChange, placeholder, path} = props
  const ref = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    // Set the height of the title to make it auto grow.
    if (!ref.current) return
    ref.current.style.height = 'auto'
    ref.current.style.height = `${ref.current.scrollHeight}px`
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [value])

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      const inputValue = event.currentTarget.value
      if (!inputValue) onChange(unset(path))
      return onChange(set(inputValue.replace(/\n/g, ''), path))
    },
    [onChange, path],
  )

  return (
    <div {...stylex.props(styles.root)}>
      <textarea
        {...stylex.props(styles.input)}
        ref={ref}
        autoFocus={!value}
        value={value}
        placeholder={placeholder}
        onChange={handleChange}
        rows={1}
      />
    </div>
  )
}

export function TitleField(props: StringFieldProps) {
  const {value, inputProps} = props
  const {onChange, schemaType} = inputProps

  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  return <Title value={value} onChange={onChange} placeholder={schemaType.placeholder} />
}
