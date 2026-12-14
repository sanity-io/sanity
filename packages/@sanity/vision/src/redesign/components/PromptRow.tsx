import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {VStack} from '@astryxdesign/core/VStack'
import {CloseIcon} from '@sanity/icons/Close'
import {SparklesIcon} from '@sanity/icons/Sparkles'
import {type KeyboardEvent} from 'react'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'
import {VisionInput} from '../../ui/inputs'
import {layoutStyles} from '../../ui/layout'
import * as styles from './redesign.module.css'

export interface PromptRowProps {
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onClose: () => void
  /** While generating, the field and the button wait */
  pending: boolean
  /** `-request` and `-submit` are added for the field and the button */
  testIdPrefix: string
  /** The button's text; Generate unless given */
  submitText?: string
}

/** A description to generate from, with the button that generates: Enter submits, Escape closes */
export function PromptRow(props: PromptRowProps) {
  const {
    label,
    placeholder,
    value,
    onChange,
    onSubmit,
    onClose,
    pending,
    testIdPrefix,
    submitText,
  } = props
  const {t} = useTranslation(visionLocaleNamespace)
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'Enter' && !pending) {
      event.preventDefault()
      onSubmit()
    }
  }
  return (
    <HStack align="center" gap={2}>
      <VStack xstyle={[layoutStyles.minWidth0, layoutStyles.grow]}>
        <VisionInput
          aria-label={label}
          autoComplete="off"
          autoFocus
          data-1p-ignore
          data-bwignore
          data-form-type="other"
          data-lpignore="true"
          data-testid={`${testIdPrefix}-request`}
          disabled={pending}
          fontSize={1}
          icon={SparklesIcon}
          onChange={(event) => onChange(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
          padding={2}
          placeholder={placeholder}
          value={value}
        />
      </VStack>
      <Button
        label={submitText ?? t('vision.generate.submit')}
        variant="primary"
        size="sm"
        data-testid={`${testIdPrefix}-submit`}
        isDisabled={!value.trim() || pending}
        isLoading={pending}
        onClick={onSubmit}
      />
      <IconButton
        label={t('vision.generate.close')}
        variant="ghost"
        icon={<Icon icon={CloseIcon} />}
        size="sm"
        onClick={onClose}
      />
    </HStack>
  )
}
