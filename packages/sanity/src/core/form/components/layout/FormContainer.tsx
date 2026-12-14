import {clsx} from 'clsx'
import {type ComponentProps, type ComponentType} from 'react'

import {useFormGutterEnabled} from '../../hooks/useFormGutterEnabled'
import {formContainer} from './formGutter.css'

/**
 * @internal
 */
export const FormContainer: ComponentType<ComponentProps<'div'>> = ({className, ...props}) => {
  const gutterEnabled = useFormGutterEnabled()
  return (
    <div
      {...props}
      className={clsx(formContainer, className)}
      data-gutter={gutterEnabled ? 'true' : undefined}
    />
  )
}
