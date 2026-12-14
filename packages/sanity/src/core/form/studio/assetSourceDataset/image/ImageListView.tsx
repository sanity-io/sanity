import {HStack} from '@astryxdesign/core/HStack'
import {Spinner} from '@astryxdesign/core/Spinner'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Asset} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type KeyboardEvent, type MouseEvent} from 'react'

import {AssetThumb} from './AssetThumb'

const styles = stylex.create({
  root: {
    padding: primitives['--sanity-space-4'],
  },
  grid: {
    display: 'grid',
    gap: primitives['--sanity-space-2'],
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
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.grid)}>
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
      </div>
      {isLoading && assets.length === 0 && (
        <HStack justify="center">
          <Spinner shade="subtle" />
        </HStack>
      )}
    </div>
  )
}
