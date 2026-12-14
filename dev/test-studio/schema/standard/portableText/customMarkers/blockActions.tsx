import {type PortableTextBlock} from '@portabletext/editor'
import {CommentIcon} from '@sanity/icons/Comment'
import {type ChangeEvent, useCallback, useRef, useState} from 'react'
import {type RenderBlockActionsCallback} from 'sanity'
import {IconButton, Popover, Text, TextArea, VStack} from '@sanity/ui'

import {Button} from '../../../../ui/Button'

// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export const renderBlockActions: RenderBlockActionsCallback = (props) => {
  const {block, set} = props

  return <CommentButton set={set} value={block} />
}

function CommentButton(props: {set: (block: PortableTextBlock) => void; value: PortableTextBlock}) {
  const {set, value} = props
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const [comment, setComment] = useState('')

  const handleCommentChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setComment(event.currentTarget.value)
  }, [])

  const handleSubmit = useCallback(() => {
    // @ts-expect-error -- pre-existing, fix later
    const comments = (value.comments || []).concat(comment)

    popoverRef.current?.hidePopover()
    setComment('')
    set({...value, comments})
  }, [comment, set, value])

  return (
    <Popover>
      <Popover.Trigger>
        <IconButton aria-label="Comment on block" icon={CommentIcon} level="tertiary" />
      </Popover.Trigger>
      <Popover.Content portal ref={popoverRef}>
        <VStack gap={2}>
          <Text size={1} weight="semibold" as="div" trim={true}>
            Comment
          </Text>
          <TextArea onChange={handleCommentChange} value={comment} />
          <Button onClick={handleSubmit} text="Post comment" tone="primary" />
        </VStack>
      </Popover.Content>
    </Popover>
  )
}
