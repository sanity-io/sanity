import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx, Text, type TextProps} from '../../../../kit'

// The `img` and `svg` of the media are the caller's elements, so their styles ride on the media
// span's own properties as descendant conditions. A property in several conditions lists the
// span's value as its `default`, because a later style replaces the whole property.
const styles = stylex.create({
  root: {
    display: 'inline-flex',
    alignItems: 'center',
    verticalAlign: 'top',
    height: 'calc(1em - 1px)',
    maxWidth: '100%',
  },
  media: {
    position: {
      'default': 'relative',
      ':is(*) img': 'absolute',
      ':is(*) img + span': 'absolute',
    },
    display: {'default': 'inline-block', ':is(*) svg': 'block'},
    width: {'default': 'calc(1em - 1px)', ':is(*) img': '100%'},
    height: {'default': 'calc(1em - 1px)', ':is(*) img': '100%'},
    minWidth: 'calc(1em - 1px)',
    top: {'default': null, ':is(*) img': 0, ':is(*) img + span': 0},
    left: {'default': null, ':is(*) img': 0, ':is(*) img + span': 0},
    right: {'default': null, ':is(*) img + span': 0},
    bottom: {'default': null, ':is(*) img + span': 0},
    objectFit: {'default': null, ':is(*) img': 'cover'},
    borderRadius: {
      'default': null,
      ':is(*) img': primitives['--sanity-radius-1'],
      ':is(*) img + span': primitives['--sanity-radius-1'],
    },
    boxShadow: {'default': null, ':is(*) img + span': 'inset 0 0 0 1px var(--card-fg-color)'},
    opacity: {'default': null, ':is(*) img + span': 0.2},
    fontSize: {
      'default': null,
      ':is(*) svg': 'calc(14 / 16 * 1em)',
      ':is(*) svg[data-sanity-icon]': 'calc(18 / 16 * 1em)',
    },
    marginTop: {
      'default': null,
      ':is(*) svg': 1,
      ':is(*) svg[data-sanity-icon]': 'calc(1px + (2 / 18 * -1em))',
    },
    marginBottom: {
      'default': null,
      ':is(*) svg': 1,
      ':is(*) svg[data-sanity-icon]': 'calc(1px + (2 / 18 * -1em))',
    },
  },
  text: {
    // Text size 1 relative to the surrounding text, as the line is an inline run of it
    fontSize: 'calc(13 / 16 * 1em)',
    fontWeight: primitives['--sanity-font-text-weight-medium'],
    boxSizing: 'border-box',
    display: 'inline-block',
    verticalAlign: 'top',
    lineHeight: 19 / 13,
    paddingLeft: '0.5em',
    paddingRight: 'calc(0.5em - 2px)',
    minWidth: 0,
    color: 'var(--card-fg-color)',
  },
})

export function RootSpan(props: ComponentProps<'span'>) {
  const {className, style, ...rest} = props
  return <span {...rest} {...sx(styles.root, className, style)} />
}

export function MediaSpan(props: ComponentProps<'span'>) {
  const {className, style, ...rest} = props
  return <span {...rest} {...sx(styles.media, className, style)} />
}

export function TextSpan(props: TextProps<'span'>) {
  return <Text {...props} as="span" xstyle={styles.text} />
}
