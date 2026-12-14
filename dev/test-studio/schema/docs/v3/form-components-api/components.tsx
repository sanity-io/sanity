import {Button} from '@astryxdesign/core/Button'
import {Grid} from '@astryxdesign/core/Grid'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {hues} from '@sanity/color'
import {useCallback} from 'react'
import {
  type ArrayInputFunctionsProps,
  type ArrayOfPrimitivesInputProps,
  type ArraySchemaType,
  type FieldProps,
  type InputProps,
  type ItemProps,
  type PreviewProps,
  ArrayOfPrimitivesFunctions,
} from 'sanity'

const COMPONENT_COLORS = {
  input: hues.blue[400].hex,
  field: hues.yellow[400].hex,
  preview: hues.red[400].hex,
  item: hues.green[400].hex,
}

export function FormInput(props: InputProps) {
  return (
    <VStack gap={8} padding={3}>
      <VStack gap={5}>
        <VStack gap={5}>
          <Heading level={2}>Form components API test</Heading>
          <Text type="supporting" as="div">
            The borders are configured in the schema, and the backgrounds are configured in the
            config and in a plugin.
          </Text>
        </VStack>

        <HStack align="center" gap={5}>
          {Object.entries(COMPONENT_COLORS).map(([key, value]) => (
            <HStack key={key} align="center" gap={2}>
              <div style={{width: '1em', height: '1em', background: value, borderRadius: '50%'}} />
              <Text type="supporting" weight="semibold" as="div">
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </Text>
            </HStack>
          ))}
        </HStack>
      </VStack>

      <CustomInput {...props} testId="" />
    </VStack>
  )
}

export function CustomField(props: FieldProps & {testId: string}) {
  return (
    <VStack
      data-testid={props.testId}
      padding={2}
      style={{border: `4px solid ${COMPONENT_COLORS.field}`}}
    >
      {props.renderDefault(props)}
    </VStack>
  )
}

export function CustomInput(props: InputProps & {testId: string}) {
  return (
    <VStack
      data-testid={props.testId}
      padding={2}
      style={{border: `4px solid ${COMPONENT_COLORS.input}`}}
    >
      {props.renderDefault(props)}
    </VStack>
  )
}

export function CustomItem(props: ItemProps & {testId: string}) {
  return (
    <VStack
      data-testid={props.testId}
      padding={2}
      style={{border: `4px solid ${COMPONENT_COLORS.item}`}}
    >
      {props.renderDefault(props)}
    </VStack>
  )
}

export function CustomPreview(props: PreviewProps & {testId: string}) {
  return (
    <VStack
      data-testid={props.testId}
      padding={2}
      style={{border: `4px solid ${COMPONENT_COLORS.preview}`}}
    >
      {props.renderDefault(props)}
    </VStack>
  )
}

function ArrayActions(props: ArrayInputFunctionsProps<string | number | boolean, ArraySchemaType>) {
  const handleAdd = useCallback(() => {
    props.onItemAppend('Hello!')
  }, [props])

  return (
    <Grid columns={1} gap={2} data-testid="input-schema-array-primitives-custom-functions">
      <Button label="Custom array function" onClick={handleAdd} />

      <ArrayOfPrimitivesFunctions {...props} />
    </Grid>
  )
}

export function ArrayWithCustomActions(props: ArrayOfPrimitivesInputProps) {
  return props.renderDefault({...props, arrayFunctions: ArrayActions})
}
