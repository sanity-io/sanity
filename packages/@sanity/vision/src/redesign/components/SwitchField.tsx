import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {type MouseEvent, type ReactNode, useRef} from 'react'

import {layoutStyles} from '../../ui/layout'
import {VisionSwitch} from '../../ui/VisionSwitch'
import {VisionText} from '../../ui/VisionText'
import {HelpPopover} from './HelpPopover'

export interface SwitchFieldProps {
  checked: boolean
  onChange: (checked: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** The long explanation, in a help popover beside the title */
  info?: string | readonly string[]
  /** Names the help button for assistive technology */
  infoLabel?: string
  /** Linked from the help popover as "Read docs" */
  infoDocsUrl?: string
  testId?: string
  disabled?: boolean
  /** More lines under the description */
  children?: ReactNode
}

/**
 * A switch with its title and description beside it, the switch level with the title. Without a
 * description the switch, title and help button share one centre line, so a row of them lines up
 * with the inputs beside it.
 */
export function SwitchField(props: SwitchFieldProps) {
  const {checked, onChange, title, description, info, infoLabel, infoDocsUrl} = props
  const {testId, disabled, children} = props
  const singleLine = !description && !children
  // A click on the title or description toggles the switch, as v4's `<label>` row did. They are no
  // `<label>`s: the switch is already named, and label text would join its accessible name
  const inputRef = useRef<HTMLInputElement>(null)
  const handleTextClick = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as Element).closest('button, a')) return
    // As a label would: the switch takes the focus, so the next key goes to it
    inputRef.current?.focus()
    inputRef.current?.click()
  }
  return (
    <HStack gap={2}>
      {/* A flex container drops the line box an inline switch would sit on, which would leave
          room for descenders under it and push it off the centre line */}
      <HStack xstyle={layoutStyles.noShrink}>
        <VisionSwitch
          isDisabled={disabled}
          isLabelHidden
          label={typeof title === 'string' ? title : (infoLabel ?? '')}
          onChange={onChange}
          inputRef={inputRef}
          testId={testId}
          value={checked}
        />
      </HStack>
      <VStack gap={2}>
        <HStack align="center" gap={1}>
          <VisionText size={1} weight="medium" as="div" onClick={handleTextClick}>
            {title}
          </VisionText>
          {info && (
            // The help button fills its container, so unwrapped it would take half the row and
            // wrap the title
            <HStack xstyle={layoutStyles.noShrink}>
              <HelpPopover
                content={info}
                docsUrl={infoDocsUrl}
                label={infoLabel ?? (typeof title === 'string' ? title : '')}
                testId={testId ? `${testId}-info` : undefined}
              />
            </HStack>
          )}
        </HStack>
        {description && (
          <VisionText muted size={1} as="div" onClick={handleTextClick}>
            {description}
          </VisionText>
        )}
        {children}
      </VStack>
    </HStack>
  )
}
