import {type ValidationMarker} from '@sanity/types'
import {Card} from '@sanity/ui'
import {useEffect, useId, useState} from 'react'
import {Text, VStack} from 'ui5'

import {Dialog} from '../../../ui-components/dialog/Dialog'
import {LoadingBlock} from '../../components/loadingBlock/LoadingBlock'
import {LegacyLayerProvider} from '../../components/transitional/LegacyLayerProvider'
import {type FormDocumentValue} from '../../form/types/formDocumentValue'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useWorkspace} from '../../studio/workspace'
import {webmcpLocaleNamespace} from '../i18n'
import {compileInputFields} from '../input/compileInputFields'
import {type InputIssue, resolveDefaults, validateInput} from '../input/validateInput'
import {type Capability, type CapabilityOutcome, type WebMcpRuntime} from '../types'
import {collectInput, isFieldSetTo} from './collectInput'
import {InputForm} from './InputForm'

/** @internal */
export interface InputDialogProps {
  runtime: WebMcpRuntime
  capability: Capability
  /** Gets valid input. The dialog stays open when the outcome is `blocked`. */
  onSubmit: (input: Record<string, unknown>) => Promise<CapabilityOutcome>
  onClose: () => void
}

interface Refusal {
  /** The value that was refused. A field that has changed since loses its message. */
  value: FormDocumentValue
  issues: InputIssue[]
}

/**
 * Asks a person for the input of a capability, with the fields and rules that agents get too.
 *
 * @internal
 */
export const InputDialog = ({runtime, capability, onSubmit, onClose}: InputDialogProps) => {
  const {title, input: fields, surfaces} = capability
  const {t} = useTranslation(webmcpLocaleNamespace)
  const id = useId()
  const {currentUser} = useWorkspace()
  const [compiled] = useState(() => compileInputFields(fields))
  const [value, setValue] = useState<FormDocumentValue | null>(null)
  const [refusal, setRefusal] = useState<Refusal | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const loadDefaults = async () => {
      const {type} = compiled
      if (!type) return
      const {workspace} = runtime.getStudioState()
      const {defaults} = await resolveDefaults({}, compiled, workspace, controller.signal)
      // The effect runs again when a hidden pane is shown, and must not undo what was filled in
      setValue((current) => current ?? {_id: type.name, _type: type.name, ...defaults})
    }
    loadDefaults().catch((error) => {
      if (!controller.signal.aborted) console.error(error)
    })
    return () => controller.abort()
  }, [compiled, runtime])

  const isVisible = (name: string) =>
    fields.some(
      (field) =>
        field.name === name &&
        value &&
        !isFieldSetTo('hidden', field, {values: value, currentUser}),
    )
  const issues = (refusal?.issues ?? []).filter(
    ({field}) => !field || value?.[field] === refusal?.value[field],
  )
  const markers = issues
    .filter(({field}) => isVisible(field))
    .map(({field, message}): ValidationMarker => ({level: 'error', message, path: [field]}))
  const messages = [
    ...(markers.length > 0 ? [t('input.invalid-fields')] : []),
    ...issues
      .filter(({field}) => !isVisible(field))
      .map(({field, message}) => (field ? `${field}: ${message}` : message)),
  ]

  const submit = async (submitted: FormDocumentValue): Promise<InputIssue[]> => {
    const input = collectInput(fields, {values: submitted, currentUser})
    const validation = await validateInput(runtime, fields, input)
    if (!validation.isValid) return validation.issues
    const outcome = await onSubmit(input)
    if (outcome.status !== 'blocked' || outcome.code === 'USER_DECLINED') return []
    return [{field: '', message: outcome.message}]
  }

  const handleSubmit = async () => {
    if (!value || isBusy) return
    setIsBusy(true)
    setRefusal({value, issues: await submit(value)})
    setIsBusy(false)
  }

  // A call in progress cannot be taken back, and the confirmation dialog closes on Escape too
  const handleClose = () => {
    if (!isBusy) onClose()
  }

  const tone = (surfaces?.documentAction && surfaces.documentAction.tone) || 'primary'

  return (
    <LegacyLayerProvider zOffset="fullscreen">
      <Dialog
        __unstable_autoFocus={false}
        data-testid="webmcp-input"
        footer={{
          cancelButton: {disabled: isBusy},
          confirmButton: {
            disabled: !value,
            loading: isBusy,
            onClick: handleSubmit,
            text: title,
            tone,
          },
        }}
        header={title}
        id={id}
        onClose={handleClose}
        width={1}
      >
        {value && compiled.type ? (
          <VStack gap={5}>
            {messages.length > 0 && (
              <Card padding={3} radius={2} role="alert" tone="critical">
                <VStack gap={3}>
                  {messages.map((message) => (
                    <Text key={message} size={1}>
                      {message}
                    </Text>
                  ))}
                </VStack>
              </Card>
            )}
            <InputForm
              onChange={setValue}
              readOnly={isBusy}
              schemaType={compiled.type}
              validation={markers}
              value={value}
            />
          </VStack>
        ) : (
          <LoadingBlock showText />
        )}
      </Dialog>
    </LegacyLayerProvider>
  )
}
