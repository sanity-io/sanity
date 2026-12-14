import {CheckboxInput} from '@astryxdesign/core/CheckboxInput'
import {useCallback, useState} from 'react'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useTaskOperations} from '../../hooks/useTaskOperations'
import {tasksLocaleNamespace} from '../../i18n'

interface TasksStatusProps {
  documentId: string
  status?: string
}

export function TasksStatus(props: TasksStatusProps) {
  const operations = useTaskOperations()
  const {documentId, status} = props
  const {t} = useTranslation(tasksLocaleNamespace)

  const [checkboxValue, setCheckboxValue] = useState(status === 'closed')
  const [isLoading, setIsLoading] = useState(false)

  const handleCheckboxChange = useCallback(
    async (isChecked: boolean) => {
      setCheckboxValue(isChecked)
      setIsLoading(true)

      try {
        if (isChecked) {
          await operations.edit(documentId, {status: 'closed'})
        } else if (!isChecked) {
          await operations.edit(documentId, {status: 'open'})
        }
      } catch (error) {
        console.error('An error occurred while updating the task status', error)
      }
      setIsLoading(false)
    },
    [documentId, operations],
  )

  return (
    <CheckboxInput
      isLabelHidden
      size="sm"
      isLoading={isLoading}
      label={t('form.input.status.button.tooltip')}
      onChange={handleCheckboxChange}
      value={checkboxValue}
    />
  )
}
