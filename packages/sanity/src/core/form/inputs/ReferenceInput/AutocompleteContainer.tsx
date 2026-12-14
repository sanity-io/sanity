import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, type Ref, useCallback, useState} from 'react'

import {useElementSize} from '../../../astryx'

const styles = stylex.create({
  root: {
    display: 'grid',
    gap: primitives['--sanity-space-1'],
  },
  narrow: {
    gridTemplateColumns: 'minmax(0px, 1fr)',
  },
  wide: {
    gridTemplateColumns: '1fr min-content',
  },
})

export function AutocompleteContainer(props: {children: ReactNode; ref?: Ref<HTMLDivElement>}) {
  const {children, ref: forwardedRef} = props
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)

  const handleNewRef = useCallback(
    (element: HTMLDivElement) => {
      // there's a bit of "double bookkeeping" here. since useElementSize needs to re-run whenever the ref updates,
      // and thus we need to keep it in the state
      setForwardedRef(forwardedRef, element)
      setRootElement(element)
    },
    [forwardedRef],
  )

  const inputWrapperSize = useElementSize(rootElement)
  const narrow = (inputWrapperSize?.border.width || 480) < 480

  return (
    <div ref={handleNewRef} {...stylex.props(styles.root, narrow ? styles.narrow : styles.wide)}>
      {children}
    </div>
  )
}

function setForwardedRef<T>(ref: Ref<T> | undefined, instance: T) {
  if (typeof ref === 'function') {
    ref(instance)
  } else if (ref) {
    ref.current = instance
  }
}
