import {type ElementType} from 'react'

import {type PaddingProps} from '../../../../../ui-kit'

export const TEXT_DECORATOR_TAGS: Record<string, ElementType> = {
  'em': 'em',
  'strike-through': 's',
  'underline': 'u',
  'strong': 'strong',
  'code': 'code',
}

export const TEXT_STYLE_PADDING: Record<string, PaddingProps> = {
  h1: {
    paddingTop: 5,
    paddingBottom: 4,
  },
  h2: {
    paddingTop: 4,
    paddingBottom: 4,
  },
  h3: {
    paddingTop: 4,
    paddingBottom: 3,
  },
  h4: {
    paddingTop: 4,
    paddingBottom: 3,
  },
  h5: {
    paddingTop: 4,
    paddingBottom: 3,
  },
  h6: {
    paddingTop: 4,
    paddingBottom: 2,
  },
  normal: {
    paddingTop: 2,
    paddingBottom: 3,
  },
  blockquote: {
    paddingTop: 2,
    paddingBottom: 3,
  },
}
