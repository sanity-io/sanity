'use client'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {EditIcon} from '@sanity/icons/Edit'
import {useState} from 'react'
import {type InputProps} from 'sanity'

export function ModalObjectInput(props: InputProps) {
  const {value, renderDefault, schemaType, readOnly} = props
  const [open, setOpen] = useState(false)

  const _title = (typeof schemaType?.title === 'string' ? schemaType.title : undefined) ?? 'Edit'

  const hasValue = value !== undefined && value !== null

  return (
    <VStack gap={3}>
      <Card padding={3} elevation="low">
        <VStack gap={3}>
          {hasValue && (
            <Text type="supporting" color="secondary" as="div">
              Configured
            </Text>
          )}
          <Button
            icon={<Icon icon={EditIcon} />}
            variant="secondary"
            onClick={() => setOpen(true)}
            label={hasValue ? 'Edit' : 'Configure'}
            isDisabled={readOnly}
          />
        </VStack>
      </Card>

      {open && (
        <Dialog
          isOpen
          id="modal-object-input"
          onOpenChange={setOpen}
          width="var(--sanity-container-4)"
          padding={0}
        >
          <DialogHeader title={_title} onOpenChange={setOpen} />
          <VStack padding={5}>{renderDefault(props)}</VStack>
        </Dialog>
      )}
    </VStack>
  )
}
