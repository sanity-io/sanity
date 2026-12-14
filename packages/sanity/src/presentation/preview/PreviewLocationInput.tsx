import {ResetIcon} from '@sanity/icons/Reset'
import * as stylex from '@stylexjs/stylex'
import {
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import {useTranslation} from 'sanity/i18n'

import {StudioInput} from '../../core/components/inputs/StudioInput'
import {useActiveWorkspace} from '../../core/studio/activeWorkspaceMatcher/useActiveWorkspace'
import {Button} from '../../ui-components/button/Button'
import {presentationLocaleNamespace} from '../i18n'
import {type PreviewUrlRef} from '../machines/preview-url'
import {useAllowPatterns} from '../useAllowPatterns'
import {useTargetOrigin} from '../useTargetOrigin'

const styles = stylex.create({
  root: {
    position: 'relative',
    zIndex: 1,
  },
  suffix: {
    alignItems: 'center',
    display: 'flex',
  },
})

export function PreviewLocationInput(props: {
  fontSize?: number
  onChange: (value: string) => void
  previewUrlRef: PreviewUrlRef
  padding?: number
  prefix?: ReactNode
  suffix?: ReactNode
  value: string
}): React.JSX.Element {
  const {fontSize = 1, onChange, padding = 3, prefix, suffix, value, previewUrlRef} = props
  const allowOrigins = useAllowPatterns(previewUrlRef)
  const targetOrigin = useTargetOrigin(previewUrlRef)

  const {t} = useTranslation(presentationLocaleNamespace)
  const {basePath = '/'} = useActiveWorkspace()?.activeWorkspace || {}

  const inputRef = useRef<HTMLInputElement | null>(null)
  const [sessionValue, setSessionValue] = useState<string | undefined>(undefined)
  const [customValidity, setCustomValidity] = useState<string | undefined>(undefined)

  const handleChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setSessionValue(event.currentTarget.value)
  }, [])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        if (sessionValue === undefined) {
          return
        }

        let absoluteValue = sessionValue
        try {
          absoluteValue = new URL(sessionValue, targetOrigin).toString()
        } catch {
          // ignore
        }

        if (Array.isArray(allowOrigins)) {
          if (!allowOrigins.some((pattern) => pattern.test(absoluteValue))) {
            setCustomValidity(
              t('preview-location-input.error', {
                origin: targetOrigin,
                context: 'origin-not-allowed',
              }),
            )
            event.currentTarget.reportValidity()
            return
          }
          // `origin` is an empty string '' if the Studio is embedded, and that's when we need to protect against recursion
        } else if (
          !targetOrigin &&
          (absoluteValue.startsWith(`${basePath}/`) || absoluteValue === basePath)
        ) {
          setCustomValidity(
            t('preview-location-input.error', {basePath, context: 'same-base-path'}),
          )
          return
        }

        const nextValue = absoluteValue === targetOrigin ? `${targetOrigin}/` : absoluteValue

        setCustomValidity(undefined)
        setSessionValue(undefined)

        onChange(nextValue)

        inputRef.current?.blur()
      }

      if (event.key === 'Escape') {
        setCustomValidity(undefined)
        setSessionValue(undefined)
      }
    },
    [allowOrigins, basePath, onChange, sessionValue, t, targetOrigin],
  )

  const handleBlur = useCallback(() => {
    setCustomValidity(undefined)
    setSessionValue(undefined)
  }, [])

  const handleClear = useCallback(() => {
    setCustomValidity(undefined)
    let nextValue = value
    try {
      nextValue = new URL(value, targetOrigin).toString()
    } catch {
      // ignore
    }
    setSessionValue(nextValue)
    inputRef.current?.focus()
  }, [targetOrigin, value])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
    setCustomValidity(undefined)
    setSessionValue(undefined)
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [targetOrigin, value])

  const suffixContent = (
    <span {...stylex.props(styles.suffix)}>
      {customValidity ? (
        <Button
          icon={ResetIcon}
          mode="bleed"
          onClick={handleClear}
          tooltipProps={null}
          // The input is blurred by this press, and a blur drops the validity message
          onMouseDown={preventBlur}
        />
      ) : null}
      {suffix}
    </span>
  )

  return (
    <span {...stylex.props(styles.root)}>
      <StudioInput
        customValidity={customValidity}
        fontSize={fontSize}
        onBlur={handleBlur}
        onChange={handleChange}
        onKeyDownCapture={handleKeyDown}
        padding={padding}
        prefix={prefix}
        radius={2}
        ref={inputRef}
        suffix={suffix || customValidity ? suffixContent : undefined}
        value={sessionValue === undefined ? new URL(value, targetOrigin).toString() : sessionValue}
      />
    </span>
  )
}

function preventBlur(event: MouseEvent<HTMLElement>) {
  event.preventDefault()
}
