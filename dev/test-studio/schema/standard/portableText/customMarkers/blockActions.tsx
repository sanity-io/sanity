import {Button} from '@astryxdesign/core/Button'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {Popover} from '@astryxdesign/core/Popover'
import {Text} from '@astryxdesign/core/Text'
import {TextArea} from '@astryxdesign/core/TextArea'
import {VStack} from '@astryxdesign/core/VStack'
import {type PortableTextBlock} from '@portabletext/editor'
import {CommentIcon} from '@sanity/icons/Comment'
import {useCallback, useState} from 'react'
import {type RenderBlockActionsCallback} from 'sanity'

// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export const renderBlockActions: RenderBlockActionsCallback = (props) => {
  const {block, set} = props

  return <CommentButton set={set} value={block} />
}

function CommentButton(props: {set: (block: PortableTextBlock) => void; value: PortableTextBlock}) {
  const {set, value} = props
  const [open, setOpen] = useState(false)
  const [comment, setComment] = useState('')

  const handleSubmit = useCallback(() => {
    // @ts-expect-error -- pre-existing, fix later
    const comments = (value.comments || []).concat(comment)

    setOpen(false)
    setComment('')
    set({...value, comments})
  }, [comment, set, value])

  const handleClick = useCallback(() => setOpen(true), [])

  const content = open && (
    <VStack gap={2}>
      <Text type="supporting" weight="semibold" as="div">
        Comment
      </Text>
      <TextArea label="Comment" isLabelHidden onChange={setComment} value={comment} />
      <Button size="sm" onClick={handleSubmit} label="Post comment" variant="primary" />
    </VStack>
  )

  return (
    <Popover label="Comment" content={content} isOpen={open} onOpenChange={setOpen}>
      <IconButton
        icon={<Icon icon={CommentIcon} />}
        variant="ghost"
        size="sm"
        onClick={handleClick}
        label="Comment"
      />
    </Popover>
  )
}
