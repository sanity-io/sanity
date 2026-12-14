import {css} from '#styled-system/css'

export const styledSanityMonogram = css({
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  height: '24px', // QrCodeLogoSize
  width: '24px', // QrCodeLogoSize
})

export const qrCodeBox = css({
  '&&': {aspectRatio: '1 / 1'},
})
