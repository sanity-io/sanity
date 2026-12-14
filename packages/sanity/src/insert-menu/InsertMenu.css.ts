import {css} from '#styled-system/css'

export const headerWithOptions = css({
  borderBottom: '1px solid var(--card-border-color)',
})

export const tilePreview = css({
  backgroundColor: 'var(--card-muted-bg-color)',
  paddingBottom: '66.6%',
  position: 'relative',
})

export const tilePlaceholder = css({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
})

export const tileIcon = css({
  '&&': {
    color: 'var(--card-icon-color)',
  },
})

export const tileImage = css({
  objectFit: 'contain',
  width: '100%',
  height: '100%',
  position: 'absolute',
  inset: 0,
})

export const tileOutline = css({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  boxShadow: 'inset 0 0 0 0.5px var(--card-fg-color)',
  opacity: 0.1,
})

export const tileTitle = css({
  '&&': {
    color: 'inherit',
  },
})
