import {Checkbox, Flex, Box, Switch} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, useLayoutEffect, useMemo, useRef} from 'react'

import {composeRefs} from '../../../ui-components/hooks/composeRefs'
import {type CardTone, toneProps} from '../../../ui-components/tones/tones'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {FormFieldBaseHeader} from '../components/formField/FormFieldBaseHeader'
import {FormFieldHeaderText} from '../components/formField/FormFieldHeaderText'
import {FormFieldStatus} from '../components/formField/FormFieldStatus'
import {useFieldActions} from '../field/actions/useFieldActions'
import {type BooleanInputProps} from '../types/inputProps'
import {centerAlignedBox, mixedSwitch} from './BooleanInput.css'

/**
 * `@sanity/ui` 5's switch has no mixed state. A value that is not set draws the thumb in the
 * middle of the track, as `@sanity/ui` 4 did, and is `:indeterminate` for assistive technology.
 */
function MixedSwitch(props: ComponentProps<typeof Switch> & {indeterminate: boolean}) {
  const {className, indeterminate, ref, ...rest} = props
  const inputRef = useRef<HTMLInputElement | null>(null)
  const refs = useMemo(() => composeRefs<HTMLInputElement>(inputRef, ref), [ref])

  // After every render: the browser clears the mixed state when the input is clicked
  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  })

  return <Switch {...rest} className={clsx(indeterminate && mixedSwitch, className)} ref={refs} />
}

/**
 * @hidden
 * @beta
 */
export function BooleanInput(props: BooleanInputProps) {
  const {t} = useTranslation()
  const {
    focused,
    __internal_comments: comments,
    hovered,
    onMouseEnter,
    onMouseLeave,
    actions,
    __internal_slot: slot,
  } = useFieldActions()
  const {id, value, schemaType, readOnly, elementProps, validation, presence} = props
  const layout = schemaType.options?.layout || 'switch'

  const indeterminate = typeof value !== 'boolean'
  const checked = value || false

  const hasErrors = readOnly ? false : validation?.some((v) => v.level === 'error')
  const tone: CardTone | undefined = hasErrors ? 'critical' : readOnly ? 'transparent' : undefined

  const input = (
    <Box padding={3} style={{paddingTop: '0.85rem'}}>
      {layout === 'checkbox' ? (
        <Checkbox
          {...elementProps}
          checked={checked}
          disabled={readOnly}
          readOnly={readOnly}
          indeterminate={indeterminate}
        />
      ) : (
        <MixedSwitch
          {...elementProps}
          checked={checked}
          disabled={readOnly}
          indeterminate={indeterminate}
          readOnly={readOnly}
        />
      )}
    </Box>
  )

  return (
    <Box border data-testid="boolean-input" radius={2} {...toneProps(tone ?? 'default')}>
      <Flex style={props.elementProps.style}>
        {readOnly ? <Tooltip content={t('inputs.boolean.disabled')}>{input}</Tooltip> : input}
        <Box
          flexBasis="0%"
          flexGrow={1}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          paddingY={2}
        >
          <FormFieldBaseHeader
            __internal_comments={comments}
            __internal_slot={slot}
            actions={actions}
            fieldFocused={Boolean(focused)}
            fieldHovered={hovered}
            presence={presence}
            inputId={id}
            content={
              <FormFieldHeaderText
                deprecated={schemaType.deprecated}
                description={schemaType.description}
                inputId={id}
                validation={validation}
                title={schemaType.title}
                tone={hasErrors ? 'critical' : undefined}
              />
            }
          />
        </Box>
        <Box className={centerAlignedBox} paddingX={3} paddingY={1}>
          <FormFieldStatus maxAvatars={1} position="top">
            {/*<FieldPresence maxAvatars={1} presence={presence} />*/}
          </FormFieldStatus>
        </Box>
      </Flex>
    </Box>
  )
}
