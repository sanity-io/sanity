import {decorator} from './Decorator.css'

export function Decorator({mark, children}: {mark: string; children: React.JSX.Element}) {
  return (
    <span className={decorator} data-decoration={mark}>
      {children}
    </span>
  )
}
