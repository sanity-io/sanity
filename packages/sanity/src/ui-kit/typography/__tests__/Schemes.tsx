import '@repo/eval-sanity-theme/css/fonts.css'

import {type CSSProperties, type ReactNode} from 'react'

import {frame, scheme} from './Schemes.css'

/**
 * Renders its children on the light and the dark scheme side by side, with the variables the kit
 * gets from `KitProvider` and `Card`.
 */
export function Schemes({children}: {children: ReactNode}) {
  return (
    <div className={frame}>
      {(['light', 'dark'] as const).map((name) => (
        <div
          className={scheme}
          data-scheme={name}
          data-testid={`scheme-${name}`}
          key={name}
          style={{colorScheme: name} as CSSProperties}
        >
          {children}
        </div>
      ))}
    </div>
  )
}
