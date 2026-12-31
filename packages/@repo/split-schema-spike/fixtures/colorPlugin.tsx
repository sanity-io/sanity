import {ColorWheelIcon} from '@sanity/icons/ColorWheel'
import {Card} from '@sanity/ui'
import {defineField, definePlugin, defineType, type ObjectInputProps} from 'sanity'

function ColorInput(props: ObjectInputProps) {
  const hex = (props.value as {hex?: string} | undefined)?.hex
  return (
    <Card padding={2} style={{background: hex}}>
      {props.renderDefault(props)}
    </Card>
  )
}

/** The type a color plugin registers, with its own input. The model has a stand-in for it. */
export const colorType = defineType({
  name: 'color',
  type: 'object',
  icon: ColorWheelIcon,
  components: {input: ColorInput},
  fields: [
    defineField({name: 'hex', type: 'string'}),
    defineField({name: 'alpha', type: 'number'}),
  ],
})

/** Stands in for a third-party color input plugin */
export const colorInput = definePlugin({
  name: 'color-input',
  schema: {types: [colorType]},
})
