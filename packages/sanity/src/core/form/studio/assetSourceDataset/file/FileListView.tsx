import {HStack} from '@astryxdesign/core/HStack'
import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Asset} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type KeyboardEvent, type MouseEvent} from 'react'

import {StudioCard, useMediaIndex} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {mutedStyles} from '../../../inputs/arrays/common/typography'
import {AssetRow} from './AssetRow'

interface Props {
  onClick?: (event: MouseEvent) => void
  onKeyPress?: (event: KeyboardEvent) => void
  onDeleteFinished: (assetId: string) => void
  assets: Asset[]
  isLoading?: boolean
  selectedAssets: Asset[]
}

const styles = stylex.create({
  header: {
    marginBottom: primitives['--sanity-space-1'],
    paddingBottom: primitives['--sanity-space-2'],
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '3fr 1fr 1fr 2fr 30px',
  },
  gridGap: {
    gap: primitives['--sanity-space-1'],
  },
  filenameMobile: {
    flexBasis: '0%',
    flexGrow: 2,
    paddingLeft: primitives['--sanity-space-4'],
  },
  filename: {
    flexBasis: '0%',
    flexGrow: 2,
    paddingLeft: '2.2rem',
  },
  column: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  loading: {
    paddingBottom: primitives['--sanity-space-2'],
    paddingTop: primitives['--sanity-space-4'],
  },
})

function HeaderText({children}: {children: string}) {
  return (
    <Text as="div" color="inherit" hasCapsize type="label" xstyle={mutedStyles.text}>
      {children}
    </Text>
  )
}

export function FileListView(props: Props) {
  const mediaIndex = useMediaIndex()
  const isMobile = mediaIndex < 2
  const {assets, onClick, onKeyPress, onDeleteFinished, selectedAssets, isLoading} = props

  const {t} = useTranslation()
  return (
    <div>
      <StudioCard borderBottom xstyle={styles.header}>
        {isMobile ? (
          <div {...stylex.props(styles.grid)}>
            <div {...stylex.props(styles.filenameMobile)}>
              <HeaderText>{t('asset-source.file.asset-list.header.filename')}</HeaderText>
            </div>
          </div>
        ) : (
          <div {...stylex.props(styles.grid, styles.gridGap)}>
            <div {...stylex.props(styles.filename)}>
              <HeaderText>{t('asset-source.file.asset-list.header.filename')}</HeaderText>
            </div>
            <div {...stylex.props(styles.column)}>
              <HeaderText>{t('asset-source.file.asset-list.header.size')}</HeaderText>
            </div>
            <div {...stylex.props(styles.column)}>
              <HeaderText>{t('asset-source.file.asset-list.header.type')}</HeaderText>
            </div>
            <div {...stylex.props(styles.column)}>
              <HeaderText>{t('asset-source.file.asset-list.header.date-added')}</HeaderText>
            </div>
          </div>
        )}
      </StudioCard>
      <VStack>
        {isLoading && assets.length === 0 && (
          <div {...stylex.props(styles.loading)}>
            <HStack justify="center">
              <Spinner shade="subtle" />
            </HStack>
          </div>
        )}
        {assets.map((asset) => (
          <AssetRow
            key={asset._id}
            asset={asset}
            isMobile={isMobile}
            isSelected={selectedAssets.some((selected) => selected._id === asset._id)}
            onClick={onClick}
            onKeyPress={onKeyPress}
            onDeleteFinished={onDeleteFinished}
          />
        ))}
      </VStack>
    </div>
  )
}
