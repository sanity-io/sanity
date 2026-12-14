import {CloseIcon} from '@sanity/icons/Close'
import {EyeOpenIcon} from '@sanity/icons/EyeOpen'
import {useState} from 'react'
import {pathToString, type ObjectInputProps, type Path, type RenderInputCallback} from 'sanity'
import {FormInput} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {Box, Checkbox, Flex, HStack, Text, VStack} from '@sanity/ui'

import {Button} from '../../ui/Button'

export function FormInputExample(props: ObjectInputProps) {
  const [path, setPath] = useState<Path>([])

  const [includeField, setIncludeField] = useState(false)
  const [includeItem, setIncludeItem] = useState(false)

  const renderDefaultForm = path.length === 0

  const renderInput: RenderInputCallback = (inputProps) => {
    // wraps each input with a button that allows rendering only the selected input
    const selected = inputProps.path === path
    return (
      <Flex>
        <Box flexBasis="0%" flexGrow={1}>
          {props.renderInput(inputProps)}
        </Box>
        <Flex marginLeft={2}>
          <Button
            mode="ghost"
            tone="primary"
            onClick={() => setPath(selected ? [] : inputProps.path)}
            icon={selected ? CloseIcon : EyeOpenIcon}
            aria-label={selected ? 'Show the whole form' : 'Show only this input'}
          />
        </Flex>
      </Flex>
    )
  }

  if (renderDefaultForm) {
    return (
      <VStack gap={2}>
        <Box tone="default" shadow={2} margin={3} padding={4} radius={2}>
          {props.renderDefault({...props, renderInput})}
        </Box>
      </VStack>
    )
  }
  return (
    <VStack gap={2}>
      <Box tone="default" padding={3} radius={2}>
        <VStack gap={4}>
          <VStack gap={4}>
            <Flex gap={2}>
              <Text weight="semibold" as="div" trim={true}>
                Input at <code>{pathToString(path)}</code>
              </Text>
            </Flex>
            <Flex gap={4}>
              <HStack gap={2}>
                <Checkbox checked={includeField} onChange={() => setIncludeField((v) => !v)} />{' '}
                <Text as="div" trim={true}>
                  Include field
                </Text>
              </HStack>
              <HStack gap={2}>
                <Checkbox checked={includeItem} onChange={() => setIncludeItem((v) => !v)} />{' '}
                <Text as="div" trim={true}>
                  Include item
                </Text>
              </HStack>
            </Flex>
          </VStack>
          <Box tone="default" shadow={2} padding={3} radius={2}>
            <FormInput
              {...props}
              renderInput={renderInput}
              absolutePath={path}
              includeField={includeField}
              includeItem={includeItem}
            />
          </Box>
        </VStack>
      </Box>
    </VStack>
  )
}
