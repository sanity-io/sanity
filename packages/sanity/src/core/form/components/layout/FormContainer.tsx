import {clsx} from 'clsx'
import {type ComponentProps, type ComponentType} from 'react'

import {useFormGutterEnabled} from '../../hooks/useFormGutterEnabled'
import {formContainer} from './FormContainer.css'

/**
 * @internal
 */
export const FormContainer: ComponentType<ComponentProps<'div'>> = (props) => {
  const {className, ...rest} = props
  const gutterEnabled = useFormGutterEnabled()
  return (
    <div
      {...rest}
      className={clsx(formContainer, className)}
      data-gutter={gutterEnabled ? 'true' : undefined}
    />
  )
}
