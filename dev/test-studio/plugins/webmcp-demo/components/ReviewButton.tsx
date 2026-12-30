import {Button, Flex, Text} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import {useCapability} from 'sanity'

import {ARTICLE_TYPE} from '../articleType'
import {requestReview} from '../capabilities/requestReview'

interface ReviewButtonProps {
  /** The id in the form, which also selects the draft or release version. */
  documentId: string
}

/** Runs `request_review` from a custom component, with the same checks as the action and the tool. */
export const ReviewButton = ({documentId}: ReviewButtonProps) => {
  const {push: pushToast} = useToast()
  const {availability, isRunning, run} = useCapability(requestReview, {
    documentId,
    documentType: ARTICLE_TYPE,
  })

  const handleClick = async () => {
    const outcome = await run({reviewer: 'editor-in-chief'})
    if (outcome.status === 'completed') return
    pushToast({status: 'error', title: 'Could not request a review', description: outcome.message})
  }

  return (
    <Flex align="center" gap={3}>
      <Button
        data-testid="webmcp-demo-review-button"
        disabled={!availability.available || isRunning}
        mode="ghost"
        onClick={handleClick}
        text="Send to the editor-in-chief"
      />
      {availability.available ? null : (
        <Text muted size={1}>
          {availability.message}
        </Text>
      )}
    </Flex>
  )
}
