import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {EditIcon} from '@sanity/icons/Edit'
import {type FocusEvent, type ReactNode, useId, useState} from 'react'
import {InlineCode, useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../../i18n'
import {layoutStyles} from '../../../ui/layout'
import {VisionText} from '../../../ui/VisionText'
import {isPlainObject, objectFields, previewObject, setObjectKey} from '../../util/objectParams'
import {type InferredParam} from '../../util/paramInference'
import {VisionDialog} from '../VisionDialog'

export interface ObjectParamInputProps {
  id: string
  /** The param's name as written in the query, like `$range` or `$range.limits` */
  label: string
  param: InferredParam
  value: unknown
  disabled: boolean
  onChange: (value: unknown) => void
  onFocus?: (event: FocusEvent<HTMLElement>) => void
  onBlur?: (event: FocusEvent<HTMLElement>) => void
  /** Renders a key's field with the same inputs a param has, nested objects included */
  renderField: (
    field: InferredParam,
    value: unknown,
    isSet: boolean,
    onChange: (value: unknown) => void,
  ) => ReactNode
}

/**
 * An object param: a one-line preview of its keys in the grid, which opens a dialog with a field
 * per key, like object fields that Studio edits in a modal
 */
export function ObjectParamInput(props: ObjectParamInputProps) {
  const {id, label, param, value, disabled, onChange, onFocus, onBlur, renderField} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const [open, setOpen] = useState(false)
  const dialogId = useId()
  const fields = objectFields(param, value)
  const preview = previewObject(fields, value)
  const object = isPlainObject(value) ? value : {}

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        width="100%"
        xstyle={layoutStyles.justifyStart}
        aria-haspopup="dialog"
        label={t('vision.params-form.object.edit', {name: label})}
        data-testid={`vision-params-form-${param.name}-object`}
        isDisabled={disabled}
        id={id}
        onBlur={onBlur}
        onClick={() => setOpen(true)}
        onFocus={onFocus}
      >
        <HStack align="center" gap={2}>
          <VStack xstyle={[layoutStyles.minWidth0, layoutStyles.grow]}>
            <VisionText
              data-testid={`vision-params-form-${param.name}-object-preview`}
              muted={!preview}
              size={1}
              truncate={1}
              as="div"
            >
              {preview || t('vision.params-form.not-set')}
            </VisionText>
          </VStack>
          <VisionText muted size={1} as="div">
            <EditIcon />
          </VisionText>
        </HStack>
      </Button>
      {open && (
        <VisionDialog
          data-testid={`vision-params-form-${param.name}-dialog`}
          header={
            <VisionText size={1} weight="medium" as="div">
              <InlineCode>{label}</InlineCode>
            </VisionText>
          }
          id={dialogId}
          onClose={() => setOpen(false)}
          width={1}
        >
          <VStack gap={5} padding={5}>
            {fields.length === 0 ? (
              <VisionText muted size={1} as="div">
                {t('vision.params-form.object.empty')}
              </VisionText>
            ) : (
              fields.map((field) => (
                <VStack key={field.name}>
                  {renderField(
                    field,
                    object[field.name],
                    Object.hasOwn(object, field.name),
                    (next) => onChange(setObjectKey(value, field.name, next)),
                  )}
                </VStack>
              ))
            )}
          </VStack>
        </VisionDialog>
      )}
    </>
  )
}
