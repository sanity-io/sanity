import {type LogoProps} from 'sanity'

export function StudioLogo(props: LogoProps & {testId: string}) {
  const {testId} = props

  return <div data-testid={testId}>{props.renderDefault(props)}</div>
}
