import * as stylex from '@stylexjs/stylex'
import {memo, useEffect, useMemo, useState} from 'react'
import {useObservable} from 'react-rx'
import {isObservable, type Observable, of} from 'rxjs'
import {map} from 'rxjs/operators'
import {useTranslation} from 'sanity/i18n'

import {Delay} from '../../../core/components/Delay'
import {LoadingBlock} from '../../../core/components/loadingBlock/LoadingBlock'
import {type CardTone, Flex} from '../../../kit'
import {Pane} from '../../components/pane/Pane'
import {PaneContent} from '../../components/pane/PaneContent'
import {structureLocaleNamespace} from '../../i18n'
import {getWaitMessages, type WaitMessage} from './getWaitMessages'

interface LoadingPaneProps {
  delay?: number
  flex?: number
  message?: string | ((p: string[]) => string | Observable<WaitMessage>)
  minWidth?: number
  paneKey: string
  path?: string
  selected?: boolean
  title?: string
  tone?: CardTone
}

const DELAY = false
const DEFAULT_MESSAGE_KEY = 'panes.resolving.default-message'

const styles = stylex.create({
  content: {
    opacity: 0,
    transitionProperty: 'opacity',
    transitionDuration: '200ms',
  },
  contentMounted: {
    opacity: 1,
  },
})

function raf2(callback: () => void): () => void {
  let secondFrame = 0
  const firstFrame = requestAnimationFrame(() => {
    secondFrame = requestAnimationFrame(callback)
  })

  return () => {
    cancelAnimationFrame(firstFrame)
    cancelAnimationFrame(secondFrame)
  }
}

/**
 * @internal
 */
export const LoadingPane = memo((props: LoadingPaneProps) => {
  const {
    delay = 300,
    flex,
    message: messageProp = getWaitMessages,
    minWidth,
    paneKey,
    path,
    selected,
    title,
    tone,
  } = props

  const {t} = useTranslation(structureLocaleNamespace)

  const resolvedMessage = useMemo(() => {
    if (typeof messageProp === 'function') {
      return messageProp(path ? path.split(';') : [])
    }

    return messageProp
  }, [messageProp, path])

  const defaultMessage =
    typeof resolvedMessage === 'string' ? resolvedMessage : t(DEFAULT_MESSAGE_KEY)

  const message$ = useMemo(() => {
    if (typeof resolvedMessage === 'string') {
      return of(resolvedMessage)
    }

    // Require a real RxJS Observable (`pipe`), not a bare Subscribable.
    if (!isObservable(resolvedMessage)) {
      return of(defaultMessage)
    }

    return resolvedMessage.pipe(
      map((message) => ('messageKey' in message ? t(message.messageKey) : message.message)),
    )
  }, [resolvedMessage, t, defaultMessage])

  const currentMessage = useObservable(message$, defaultMessage)

  const [contentElement, setContentElement] = useState<HTMLDivElement | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    if (!contentElement) return undefined
    return raf2(() => setMounted(true))
  }, [contentElement])

  const content = (
    <Flex
      alignItems="center"
      data-mounted={mounted ? '' : undefined}
      flexDirection="column"
      height="100%"
      justifyContent="center"
      ref={setContentElement}
      xstyle={[styles.content, mounted && styles.contentMounted]}
    >
      <LoadingBlock showText title={title || currentMessage} />
    </Flex>
  )

  return (
    <Pane flex={flex} id={paneKey} minWidth={minWidth} selected={selected} tone={tone}>
      <PaneContent>{DELAY ? <Delay ms={delay}>{content}</Delay> : content}</PaneContent>
    </Pane>
  )
})
