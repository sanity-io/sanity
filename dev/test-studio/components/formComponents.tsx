import {
  type BlockAnnotationProps,
  type BlockProps,
  definePlugin,
  type FieldProps,
  type InputProps,
  type ItemProps,
  type PreviewProps,
} from 'sanity'
import {Box} from '@sanity/ui'

import {toneProps} from '../ui/tones'

export function Input(props: InputProps) {
  return (
    <Box data-testid="input-config-component" padding={2} border {...toneProps('primary')}>
      {props.renderDefault(props)}
    </Box>
  )
}

export function Field(props: FieldProps) {
  return (
    <Box data-testid="field-config-component" padding={2} border tone="caution">
      {props.renderDefault(props)}
    </Box>
  )
}

export function Item(props: ItemProps) {
  return (
    <Box data-testid="item-config-component" padding={2} border tone="positive">
      {props.renderDefault(props)}
    </Box>
  )
}

export function Block(props: BlockProps) {
  return (
    <Box data-testid="block-config-component" padding={2} border tone="positive">
      {props.renderDefault(props)}
    </Box>
  )
}

export function InlineBlock(props: BlockProps) {
  return (
    <Box
      data-testid="inline-block-config-component"
      padding={2}
      border
      tone="positive"
      display="inline-block"
    >
      {props.renderDefault(props)}
    </Box>
  )
}

export function Annotation(props: BlockAnnotationProps) {
  return (
    <Box
      data-testid="annotation-config-component"
      padding={2}
      border
      tone="positive"
      display="inline-block"
    >
      {props.renderDefault(props)}
    </Box>
  )
}

export function Preview(props: PreviewProps) {
  return (
    <Box data-testid="preview-config-component" padding={2} border tone="critical">
      {props.renderDefault(props)}
    </Box>
  )
}

export function CustomBadge() {
  return {
    label: 'Hello world',
    title: 'Hello I am a custom document badge',
  }
}

export const formComponentsPlugin = definePlugin({
  name: 'form-components-plugin',
  form: {
    components: {
      input: (props) => {
        return (
          <Box data-testid="input-plugin-component" padding={2} border {...toneProps('primary')}>
            {props.renderDefault(props)}
          </Box>
        )
      },
      field: (props) => {
        return (
          <Box data-testid="field-plugin-component" padding={2} border tone="caution">
            {props.renderDefault(props)}
          </Box>
        )
      },
      item: (props) => {
        return (
          <Box data-testid="item-plugin-component" padding={2} border tone="positive">
            {props.renderDefault(props)}
          </Box>
        )
      },
      annotation: (props) => {
        return (
          <Box
            as="span"
            data-testid="annotation-plugin-component"
            padding={2}
            tone="critical"
            style={{display: 'inline'}}
          >
            {props.renderDefault(props)}
          </Box>
        )
      },
      block: (props) => {
        return (
          <Box data-testid="block-plugin-component" padding={2} tone="positive">
            {props.renderDefault(props)}
          </Box>
        )
      },
      inlineBlock: (props) => {
        return (
          <Box data-testid="inline-block-plugin-component" padding={2} tone="positive">
            {props.renderDefault(props)}
          </Box>
        )
      },
      preview: (props) => {
        return (
          <Box data-testid="preview-plugin-component" padding={2} border tone="critical">
            {props.renderDefault(props)}
          </Box>
        )
      },
    },
  },
})
