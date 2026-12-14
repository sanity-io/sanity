import {Card} from '@astryxdesign/core/Card'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'
import {
  type BlockAnnotationProps,
  type BlockProps,
  definePlugin,
  type FieldProps,
  type InputProps,
  type ItemProps,
  type PreviewProps,
} from 'sanity'

type Tone = 'primary' | 'caution' | 'positive' | 'critical'

const CARD_VARIANTS = {
  primary: 'blue',
  caution: 'yellow',
  positive: 'green',
  critical: 'red',
} as const

const styles = stylex.create({
  inline: {
    display: 'inline-block',
  },
  primary: {
    backgroundColor: semantic['--sanity-color-surface-primary-bg'],
    color: semantic['--sanity-color-surface-primary-fg'],
  },
  caution: {
    backgroundColor: semantic['--sanity-color-surface-caution-bg'],
    color: semantic['--sanity-color-surface-caution-fg'],
  },
  positive: {
    backgroundColor: semantic['--sanity-color-surface-positive-bg'],
    color: semantic['--sanity-color-surface-positive-fg'],
  },
  critical: {
    backgroundColor: semantic['--sanity-color-surface-critical-bg'],
    color: semantic['--sanity-color-surface-critical-fg'],
  },
  padded: {
    padding: primitives['--sanity-space-2'],
  },
})

/** A tone-coloured wrapper that marks which component slot rendered its children. */
function Tinted(props: {children: ReactNode; testId: string; tone: Tone}) {
  return (
    <Card data-testid={props.testId} padding={2} variant={CARD_VARIANTS[props.tone]}>
      {props.children}
    </Card>
  )
}

/** The inline counterpart of `Tinted`, for slots that render inside text. */
function InlineTinted(props: {children: ReactNode; testId: string; tone: Tone}) {
  return (
    <span
      data-testid={props.testId}
      {...stylex.props(styles.inline, styles.padded, styles[props.tone])}
    >
      {props.children}
    </span>
  )
}

export function Input(props: InputProps) {
  return (
    <Tinted testId="input-config-component" tone="primary">
      {props.renderDefault(props)}
    </Tinted>
  )
}

export function Field(props: FieldProps) {
  return (
    <Tinted testId="field-config-component" tone="caution">
      {props.renderDefault(props)}
    </Tinted>
  )
}

export function Item(props: ItemProps) {
  return (
    <Tinted testId="item-config-component" tone="positive">
      {props.renderDefault(props)}
    </Tinted>
  )
}

export function Block(props: BlockProps) {
  return (
    <Tinted testId="block-config-component" tone="positive">
      {props.renderDefault(props)}
    </Tinted>
  )
}

export function InlineBlock(props: BlockProps) {
  return (
    <InlineTinted testId="inline-block-config-component" tone="positive">
      {props.renderDefault(props)}
    </InlineTinted>
  )
}

export function Annotation(props: BlockAnnotationProps) {
  return (
    <InlineTinted testId="annotation-config-component" tone="positive">
      {props.renderDefault(props)}
    </InlineTinted>
  )
}

export function Preview(props: PreviewProps) {
  return (
    <Tinted testId="preview-config-component" tone="critical">
      {props.renderDefault(props)}
    </Tinted>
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
          <Tinted testId="input-plugin-component" tone="primary">
            {props.renderDefault(props)}
          </Tinted>
        )
      },
      field: (props) => {
        return (
          <Tinted testId="field-plugin-component" tone="caution">
            {props.renderDefault(props)}
          </Tinted>
        )
      },
      item: (props) => {
        return (
          <Tinted testId="item-plugin-component" tone="positive">
            {props.renderDefault(props)}
          </Tinted>
        )
      },
      annotation: (props) => {
        return (
          <InlineTinted testId="annotation-plugin-component" tone="critical">
            {props.renderDefault(props)}
          </InlineTinted>
        )
      },
      block: (props) => {
        return (
          <Tinted testId="block-plugin-component" tone="positive">
            {props.renderDefault(props)}
          </Tinted>
        )
      },
      inlineBlock: (props) => {
        return (
          <Tinted testId="inline-block-plugin-component" tone="positive">
            {props.renderDefault(props)}
          </Tinted>
        )
      },
      preview: (props) => {
        return (
          <Tinted testId="preview-plugin-component" tone="critical">
            {props.renderDefault(props)}
          </Tinted>
        )
      },
    },
  },
})
