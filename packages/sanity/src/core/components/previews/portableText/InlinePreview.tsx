import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {PREVIEW_SIZES} from '../constants'
import {renderPreviewMedia, renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'

/**
 * @hidden
 * @beta
 */
export type InlinePreviewProps = Omit<PreviewProps<'inline'>, 'renderDefault'>

const DEFAULT_MEDIA_DIMENSIONS: PreviewMediaDimensions = {
  ...PREVIEW_SIZES.inline.media,
  fit: 'crop',
  aspect: 1,
  dpr: getDevicePixelRatio(),
}

const styles = stylex.create({
  root: {
    alignItems: 'center',
    display: 'inline-flex',
    height: 'calc(1em - 1px)',
    maxWidth: '100%',
    verticalAlign: 'top',
  },
  media: {
    display: 'inline-block',
    height: 'calc(1em - 1px)',
    minWidth: 'calc(1em - 1px)',
    position: 'relative',
    width: 'calc(1em - 1px)',
  },
  // The inline preview sits in running text, so it sizes itself in em from the text around it
  text: {
    boxSizing: 'border-box',
    color: 'var(--card-fg-color)',
    display: 'inline-block',
    fontSize: 'calc(13 / 16 * 1em)',
    fontWeight: 500,
    lineHeight: 19 / 13,
    minWidth: 0,
    paddingLeft: '0.5em',
    paddingRight: 'calc(0.5em - 2px)',
    verticalAlign: 'top',
  },
})

// The media is whatever the previewed value supplies, so its rules target the elements inside the
// media box. React hoists the stylesheet into the head once.
const INLINE_MEDIA_CSS = `
[data-inline-preview-media] img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--sanity-radius-1);
}
[data-inline-preview-media] img + span {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  box-shadow: inset 0 0 0 1px var(--card-fg-color);
  opacity: 0.2;
  border-radius: var(--sanity-radius-1);
}
[data-inline-preview-media] svg {
  display: block;
  font-size: calc(14 / 16 * 1em);
  margin: 1px 0;
}
[data-inline-preview-media] svg[data-sanity-icon] {
  font-size: calc(18 / 16 * 1em);
  margin: calc(1px + (2 / 18 * -1em)) 0;
}
`

/**
 * @hidden
 * @beta
 */
export function InlinePreview(props: InlinePreviewProps) {
  const {
    title,
    fallbackTitle = 'Untitled',
    media,
    mediaDimensions = DEFAULT_MEDIA_DIMENSIONS,
  } = props

  return (
    <span data-testid="inline-preview" {...stylex.props(styles.root)}>
      {media && (
        <span
          data-inline-preview-media=""
          data-testid="inline-preview-media"
          {...stylex.props(styles.media)}
        >
          <style href="sanity-inline-preview-media" precedence="default">
            {INLINE_MEDIA_CSS}
          </style>
          {renderPreviewMedia(media, 'inline', mediaDimensions)}
          <span />
        </span>
      )}

      <Text
        as="span"
        color="inherit"
        data-testid="inline-preview-title"
        hasTruncateTooltip={false}
        maxLines={1}
        xstyle={styles.text}
      >
        {renderPreviewNode(title, 'inline', fallbackTitle)}
      </Text>
    </span>
  )
}
