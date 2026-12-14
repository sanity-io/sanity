'use client'
import {EditIcon} from '@sanity/icons/Edit'
import {useState} from 'react'
import {type InputProps} from 'sanity'
import {Box, Text, VStack} from '@sanity/ui'

import {Button} from '../../../ui/Button'
import {Dialog} from '../../../ui/Dialog'
import {toneProps} from '../../../ui/tones'

export function ModalObjectInput(props: InputProps) {
  const {value, renderDefault, schemaType, readOnly} = props
  const [open, setOpen] = useState(false)

  const _title = (typeof schemaType?.title === 'string' ? schemaType.title : undefined) ?? 'Edit'

  const hasValue = value !== undefined && value !== null

  return (
    <VStack gap={3}>
      <Box padding={3} radius={2} shadow={1} {...toneProps('transparent')}>
        <VStack gap={3}>
          <Box>
            {hasValue && (
              <Text size={1} muted as="div" trim={true}>
                Configured
              </Text>
            )}
          </Box>
          <Button
            icon={EditIcon}
            mode="ghost"
            onClick={() => setOpen(true)}
            text={hasValue ? 'Edit' : 'Configure'}
            disabled={readOnly}
          />
        </VStack>
      </Box>

      {open && (
        <Dialog id={'modal-object-input'} header={_title} onClose={() => setOpen(false)} width={4}>
          {renderDefault(props)}
        </Dialog>
      )}
    </VStack>
  )
}
