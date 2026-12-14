import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../astryx'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {FormFieldBaseHeader} from '../components/formField/FormFieldBaseHeader'
import {FormFieldHeaderText} from '../components/formField/FormFieldHeaderText'
import {FormFieldStatus} from '../components/formField/FormFieldStatus'
import {useFieldActions} from '../field/actions/useFieldActions'
import {type BooleanInputProps} from '../types/inputProps'
import {NativeCheckbox, NativeSwitch} from './common/nativeControls'

const styles = stylex.create({
  row: {
    display: 'flex',
  },
  control: {
    padding: primitives['--sanity-space-3'],
    paddingTop: '0.85rem',
  },
  header: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
    paddingBlock: primitives['--sanity-space-2'],
  },
  centerAlignedBox: {
    alignSelf: 'center',
    paddingBlock: primitives['--sanity-space-1'],
    paddingInline: primitives['--sanity-space-3'],
  },
  controlInput: {
    margin: '-4px',
  },
})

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

  const LayoutSpecificInput = layout === 'checkbox' ? NativeCheckbox : NativeSwitch

  const hasErrors = readOnly ? false : validation?.some((v) => v.level === 'error')
  const tone: 'critical' | 'transparent' | undefined = hasErrors
    ? 'critical'
    : readOnly
      ? 'transparent'
      : undefined

  const input = (
    <div {...stylex.props(styles.control)}>
      <LayoutSpecificInput
        {...elementProps}
        checked={checked}
        readOnly={readOnly}
        indeterminate={indeterminate}
        style={undefined}
        className={stylex.props(styles.controlInput).className}
      />
    </div>
  )

  return (
    <StudioCard border data-testid="boolean-input" radius={2} tone={tone}>
      <div {...stylex.props(styles.row)} style={props.elementProps.style}>
        {readOnly ? <Tooltip content={t('inputs.boolean.disabled')}>{input}</Tooltip> : input}
        <div
          {...stylex.props(styles.header)}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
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
        </div>
        <div {...stylex.props(styles.centerAlignedBox)}>
          <FormFieldStatus maxAvatars={1} position="top">
            {/*<FieldPresence maxAvatars={1} presence={presence} />*/}
          </FormFieldStatus>
        </div>
      </div>
    </StudioCard>
  )
}
