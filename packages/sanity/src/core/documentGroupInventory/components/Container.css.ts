import {css} from '#styled-system/css'

import {inventoryContainerName} from './CreateVariant/CreateVariant.css'

export const container = css({
  containerName: inventoryContainerName,
  containerType: 'inline-size',
  display: 'flex',
  flex: '1 1 auto',
  flexDirection: 'column',
  minBlockSize: 0,
})
