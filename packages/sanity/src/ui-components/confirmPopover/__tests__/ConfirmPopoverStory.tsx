import {HStack} from '@astryxdesign/core/HStack'
import {useState} from 'react'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {Surface} from '../../__tests__/storyLayout'
import {Button} from '../../button/Button'
import {ConfirmPopover, type ConfirmPopoverProps} from '../ConfirmPopover'

const SCHEMA_TYPES: [] = []

function ConfirmPopoverExample(props: {
  buttonText: string
  buttonTone: 'critical' | 'caution'
  message: string
  tone: ConfirmPopoverProps['tone']
}) {
  const [referenceElement, setReferenceElement] = useState<HTMLElement | null>(null)

  return (
    <Surface padding={5} style={{minHeight: 240, minWidth: 380}}>
      <Button ref={setReferenceElement} text={props.buttonText} tone={props.buttonTone} />
      <ConfirmPopover
        message={props.message}
        onCancel={() => undefined}
        onConfirm={() => undefined}
        open
        placement="bottom"
        referenceElement={referenceElement}
        tone={props.tone}
      />
    </Surface>
  )
}

/**
 * Open confirm popovers in critical and caution tones, so a change to the layout (top layer
 * placement, min width) or to the confirm treatment shows in a snapshot.
 * `TestWrapper` supplies studio i18n for the cancel/confirm labels.
 */
export function ConfirmPopoverStory() {
  return (
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <HStack gap={10} padding={5} wrap="wrap">
        <ConfirmPopoverExample
          buttonText="Delete"
          buttonTone="critical"
          message="Are you sure you want to delete this document?"
          tone="critical"
        />
        <ConfirmPopoverExample
          buttonText="Unpublish"
          buttonTone="caution"
          message="Unpublish this document? It will no longer be available to the public."
          tone="caution"
        />
      </HStack>
    </TestWrapper>
  )
}
