import {clsx} from 'clsx'

import {decorations, decorator} from './Decorator.css'

function isDecoration(mark: string): mark is keyof typeof decorations {
  return Object.hasOwn(decorations, mark)
}

export function Decorator({mark, children}: {mark: string; children: React.JSX.Element}) {
  return (
    <span className={clsx(decorator, isDecoration(mark) && decorations[mark])}>{children}</span>
  )
}
