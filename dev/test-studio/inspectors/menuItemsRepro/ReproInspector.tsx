import {CloseIcon} from '@sanity/icons/Close'
import {Button, Card} from '@sanity/ui'
import {type DocumentInspectorProps} from 'sanity'
import {Flex, Text} from 'ui5'

export function createReproInspectorComponent(title: string) {
  return function ReproInspector(props: DocumentInspectorProps) {
    return (
      <Card height="fill" padding={4}>
        <Flex alignItems="center" gap={2}>
          <Text size={1} as="div">
            This is the {title}.
          </Text>
          <Button
            aria-label={`Close ${title}`}
            icon={CloseIcon}
            mode="bleed"
            onClick={props.onClose}
          />
        </Flex>
      </Card>
    )
  }
}
