import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Card, Flex} from '../../../../../kit'
import {sx} from '../../../../../kit/sx'

const styles = stylex.create({
  ratioBox: {
    position: 'relative',
    width: {'default': '100%', ':is(*) img': '100%'},
    minHeight: '3.75rem',
    maxHeight: 'min(calc(var(--image-height) * 1px), 30vh)',
    aspectRatio: 'var(--image-width) / var(--image-height)',
    height: {'default': null, ':is(*) img': '100%'},
    display: {'default': null, ':is(*) img': 'block'},
    objectFit: {'default': null, ':is(*) img': 'scale-down'},
    objectPosition: {'default': null, ':is(*) img': 'center'},
  },
  overlay: {
    display: 'flex',
    justifyContent: 'flex-end',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backdropFilter: 'blur(10px)',
    backgroundColor: 'color-mix(in srgb, transparent, var(--card-bg-color) 80%)',
  },
  flexOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  errorIconWrapper: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
  },
})

export function RatioBox(props: ComponentProps<typeof Card>) {
  const {xstyle, ...rest} = props
  return <Card {...rest} xstyle={[styles.ratioBox, xstyle]} />
}

export function Overlay(props: ComponentProps<typeof Card>) {
  const {xstyle, ...rest} = props
  return <Card {...rest} xstyle={[styles.overlay, xstyle]} />
}

export function FlexOverlay(props: ComponentProps<typeof Flex>) {
  const {xstyle, ...rest} = props
  return <Flex {...rest} xstyle={[styles.flexOverlay, xstyle]} />
}

export function ErrorIconWrapper(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx(styles.errorIconWrapper, className, style)} />
}
