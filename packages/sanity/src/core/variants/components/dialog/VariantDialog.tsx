import {HStack} from '@astryxdesign/core/HStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {at, set} from '@sanity/mutate'
import {applyPatches} from '@sanity/mutate/_unstable_apply'
import * as stylex from '@stylexjs/stylex'
import {type FormEvent, useCallback, useMemo, useState} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {StudioCard, useStudioToast} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../../i18n'
import {useAllVariants} from '../../store/useAllVariants'
import {type EditableSystemVariant} from '../../types'
import {getIsVariantInvalid} from '../../util/getIsVariantInvalid'
import {getVariantUniquenessValidation} from '../../util/uniquenessValidation'
import {VariantForm, type VariantFormChangeHandler} from './VariantForm'

const styles = stylex.create({
  form: {
    paddingBottom: primitives['--sanity-space-4'],
  },
  actions: {
    paddingTop: primitives['--sanity-space-5'],
  },
})

interface VariantDialogProps {
  confirmDataTestId: string
  confirmText: string
  errorTitle: string
  header: string
  id: string
  initialValue: EditableSystemVariant
  onCancel: () => void
  lockType?: boolean
  onSubmit: (variant: EditableSystemVariant) => Promise<void>
  renderCancelButton?: boolean
}

export function VariantDialog(props: VariantDialogProps): React.JSX.Element {
  const {
    confirmDataTestId,
    confirmText,
    errorTitle,
    header,
    id,
    initialValue,
    onCancel,
    lockType = false,
    onSubmit,
    renderCancelButton = false,
  } = props
  const toast = useStudioToast()
  const {t} = useTranslation(variantsLocaleNamespace)
  const [variant, setVariant] = useState(initialValue)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showValidation, setShowValidation] = useState(false)
  const [conditionsInvalid, setConditionsInvalid] = useState(true)
  const [priorityInvalid, setPriorityInvalid] = useState(false)
  const {data: allVariants} = useAllVariants()
  const {duplicateTitleOf, duplicateConditionsOf} = useMemo(
    () => getVariantUniquenessValidation(variant, allVariants),
    [allVariants, variant],
  )
  const invalid =
    getIsVariantInvalid(variant) ||
    conditionsInvalid ||
    priorityInvalid ||
    Boolean(duplicateTitleOf) ||
    Boolean(duplicateConditionsOf)

  const handleVariantChange = useCallback<VariantFormChangeHandler>((path, nextValue) => {
    setVariant(
      (currentVariant) =>
        applyPatches([at(path, set(nextValue))], currentVariant) as EditableSystemVariant,
    )
  }, [])

  const handleSubmit = useCallback(
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()

      if (invalid) {
        setShowValidation(true)
        return
      }

      setIsSubmitting(true)

      try {
        await onSubmit(variant)
        setIsSubmitting(false)
      } catch (error) {
        setIsSubmitting(false)
        console.error(error)
        toast.push({
          closable: true,
          status: 'error',
          title: errorTitle,
        })
      }
    },
    [errorTitle, invalid, onSubmit, toast, variant],
  )

  return (
    <Dialog
      __unstable_autoFocus={false}
      header={header}
      id={id}
      onClickOutside={isSubmitting ? undefined : onCancel}
      onClose={isSubmitting ? undefined : onCancel}
      padding={false}
      width={1}
    >
      <StudioCard borderTop padding={4}>
        <form onSubmit={handleSubmit}>
          <div {...stylex.props(styles.form)}>
            <VariantForm
              duplicateConditionsOf={duplicateConditionsOf}
              duplicateTitleOf={duplicateTitleOf}
              lockType={lockType}
              onChange={handleVariantChange}
              onConditionValidityChange={setConditionsInvalid}
              onPriorityValidityChange={setPriorityInvalid}
              showValidation={showValidation}
              value={variant}
            />
          </div>
          <HStack gap={2} justify="end" xstyle={styles.actions}>
            {renderCancelButton && (
              <Button
                disabled={isSubmitting}
                mode="ghost"
                onClick={onCancel}
                text={t('dialog.edit.action.cancel')}
                type="button"
              />
            )}
            <Button
              data-testid={confirmDataTestId}
              disabled={isSubmitting}
              loading={isSubmitting}
              size="large"
              text={confirmText}
              type="submit"
            />
          </HStack>
        </form>
      </StudioCard>
    </Dialog>
  )
}
