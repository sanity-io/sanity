import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {Checkbox, Flex, Spinner} from '../../../../kit'
import {useTaskOperations} from '../../hooks/useTaskOperations'

const styles = stylex.create({
  // The size of the checkbox, so the row doesn't shift while the status updates
  spinnerBox: {
    height: 17,
    width: 17,
  },
})

interface TasksStatusProps {
  documentId: string
  status?: string
  /** Names the checkbox */
  title?: string
}

export function TasksStatus(props: TasksStatusProps) {
  const operations = useTaskOperations()
  const {documentId, status, title} = props

  const [checkboxValue, setCheckboxValue] = useState(status === 'closed')
  const [isLoading, setIsLoading] = useState(false)

  const handleCheckboxChange = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const isChecked = event.target.checked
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
    <Flex>
      {isLoading ? (
        <div {...stylex.props(styles.spinnerBox)}>
          <Spinner size={0} />
        </div>
      ) : (
        <Checkbox
          aria-label={title}
          onChange={handleCheckboxChange}
          checked={checkboxValue}
          disabled={isLoading}
        />
      )}
    </Flex>
  )
}
