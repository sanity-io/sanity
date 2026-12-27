import {
  defaultResolveAnnotationComponent,
  defaultResolveBlockComponent,
  defaultResolveInlineBlockComponent,
} from '../../src/core/form/studio/inputResolver/blockResolver'
import {defaultResolveItemComponent} from '../../src/core/form/studio/inputResolver/itemResolver'
import {
  type RenderAnnotationCallback,
  type RenderBlockCallback,
  type RenderItemCallback,
  type RenderPreviewCallback,
} from '../../src/core/form/types/renderCallback'
import {Preview} from '../../src/core/preview/components/Preview'

export const defaultRenderAnnotation: RenderAnnotationCallback = (props) => {
  const Annotation = defaultResolveAnnotationComponent(props.schemaType)
  return <Annotation {...props} />
}

export const defaultRenderBlock: RenderBlockCallback = (props) => {
  const Block = defaultResolveBlockComponent(props.schemaType)
  return <Block {...props} />
}

export const defaultRenderInlineBlock: RenderBlockCallback = (props) => {
  const InlineBlock = defaultResolveInlineBlockComponent(props.schemaType)
  return <InlineBlock {...props} />
}

export const defaultRenderItem: RenderItemCallback = (props) => {
  const Item = defaultResolveItemComponent(props.schemaType)
  return <Item {...props} />
}

export const defaultRenderPreview: RenderPreviewCallback = (props) => {
  return <Preview {...props} />
}
