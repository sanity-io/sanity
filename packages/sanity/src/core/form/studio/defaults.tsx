import {type RenderFieldCallback, type RenderInputCallback} from '../types/renderCallback'
import {defaultResolveFieldComponent} from './inputResolver/fieldResolver'
import {defaultResolveInputComponent} from './inputResolver/inputResolver'

/** @internal */
export const defaultRenderField: RenderFieldCallback = (props) => {
  const Field = defaultResolveFieldComponent(props.schemaType)
  return <Field {...props} />
}

/** @internal */
export const defaultRenderInput: RenderInputCallback = (props) => {
  const Input = defaultResolveInputComponent(props.schemaType)
  return <Input {...props} />
}
