import {Card} from '@astryxdesign/core/Card'
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {CloseIcon} from '@sanity/icons/Close'
import {EyeOpenIcon} from '@sanity/icons/EyeOpen'
import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'
import {pathToString, type ObjectInputProps, type Path, type RenderInputCallback} from 'sanity'
import {FormInput} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

const styles = stylex.create({
  input: {flexBasis: '0%', flexGrow: 1},
})

export function FormInputExample(props: ObjectInputProps) {
  const [path, setPath] = useState<Path>([])

  const [includeField, setIncludeField] = useState(false)
  const [includeItem, setIncludeItem] = useState(false)

  const renderDefaultForm = path.length === 0

  const renderInput: RenderInputCallback = (inputProps) => {
    // wraps each input with a button that allows rendering only the selected input
    const selected = inputProps.path === path
    return (
      <HStack gap={2}>
        <div {...stylex.props(styles.input)}>{props.renderInput(inputProps)}</div>
        <IconButton
          variant="ghost"
          size="sm"
          label={selected ? 'Show the whole form' : 'Show only this input'}
          onClick={() => setPath(selected ? [] : inputProps.path)}
          icon={<Icon icon={selected ? CloseIcon : EyeOpenIcon} />}
        />
      </HStack>
    )
  }

  if (renderDefaultForm) {
    return (
      <VStack gap={2}>
        <VStack padding={3}>
          <Card padding={5} elevation="med">
            {props.renderDefault({...props, renderInput})}
          </Card>
        </VStack>
      </VStack>
    )
  }
  return (
    <VStack gap={2}>
      <Card padding={3}>
        <VStack gap={5}>
          <VStack gap={5}>
            <HStack gap={2}>
              <Text weight="semibold" as="div">
                Input at <code>{pathToString(path)}</code>
              </Text>
            </HStack>
            <HStack gap={5}>
              <CheckboxInput
                label="Include field"
                value={includeField}
                onChange={() => setIncludeField((v) => !v)}
              />
              <CheckboxInput
                label="Include item"
                value={includeItem}
                onChange={() => setIncludeItem((v) => !v)}
              />
            </HStack>
          </VStack>
          <Card padding={3} elevation="med">
            <FormInput
              {...props}
              renderInput={renderInput}
              absolutePath={path}
              includeField={includeField}
              includeItem={includeItem}
            />
          </Card>
        </VStack>
      </Card>
    </VStack>
  )
}
