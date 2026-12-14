import {type Asset} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type KeyboardEvent, type MouseEvent} from 'react'

import {Spinner, Text, Grid, Flex, Box} from '../../../../../kit'
import {AssetThumb} from './AssetThumb'

const styles = stylex.create({
  thumbGrid: {
    gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
  },
})

interface ImageListViewProps {
  isLoading?: boolean
  assets: Asset[]
  selectedAssets: Asset[]
  onItemClick: (event: MouseEvent) => void
  onItemKeyPress: (event: KeyboardEvent) => void
  onDeleteFinished: (assetId: string) => void
}

export function ImageListView(props: ImageListViewProps) {
  const {isLoading, assets, selectedAssets, onItemClick, onItemKeyPress, onDeleteFinished} = props
  return (
    <Box padding={4}>
      <Grid className={stylex.props(styles.thumbGrid).className} gap={2}>
        {assets.map((asset) => (
          <AssetThumb
            key={asset._id}
            asset={asset}
            isSelected={selectedAssets.some((selected) => selected._id === asset._id)}
            onClick={onItemClick}
            onKeyPress={onItemKeyPress}
            onDeleteFinished={onDeleteFinished}
          />
        ))}
      </Grid>
      {isLoading && assets.length === 0 && (
        <Flex justifyContent="center">
          <Spinner
            style={{
              color: 'var(--sui-foreground-low)',
            }}
          />
        </Flex>
      )}
      {!isLoading && assets.length === 0 && <Text align="center" muted as="div" trim={true} />}
    </Box>
  )
}
