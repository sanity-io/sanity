import {type ImageAsset, type ReferenceValue} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {StudioCard} from '../../../../../../../../../../astryx'
import {LoadingBlock} from '../../../../../../../../../../components/loadingBlock/LoadingBlock'
import {observeImageAsset} from '../../../../../../../../../../form/studio/inputs/client-adapters/assets'
import {WithReferencedAsset} from '../../../../../../../../../../form/utils/WithReferencedAsset'
import {useDocumentPreviewStore} from '../../../../../../../../../../store/datastores'

interface ImageReferencePreviewProps {
  reference: ReferenceValue
}

const styles = stylex.create({
  container: {
    // The checkered backdrop of a transparent image
    backgroundImage:
      'repeating-conic-gradient(var(--card-bg-color) 0% 25%, var(--card-muted-bg-color) 0% 50%)',
    backgroundSize: '16px 16px',
    paddingBottom: '100%',
    position: 'relative',
  },
  image: {
    display: 'block',
    height: '100%',
    left: 0,
    objectFit: 'contain',
    position: 'absolute',
    top: 0,
    width: '100%',
  },
})

export function ImageReferencePreview({reference}: ImageReferencePreviewProps) {
  const documentPreviewStore = useDocumentPreviewStore()
  const observeAsset = useCallback(
    (id: string) => observeImageAsset(documentPreviewStore, id),
    [documentPreviewStore],
  )
  return (
    <WithReferencedAsset observeAsset={observeAsset} reference={reference}>
      {(asset) => <ImagePreview asset={asset} />}
    </WithReferencedAsset>
  )
}

function ImagePreview({asset}: {asset: ImageAsset}) {
  const [loaded, setLoaded] = useState(false)
  const imageUrl = `${asset.url}?h=800&fit=max`
  const handleLoad = useCallback(() => setLoaded(true), [])

  return (
    <StudioCard border xstyle={styles.container}>
      {!loaded && <LoadingBlock fill showText />}
      <img alt="" onLoad={handleLoad} src={imageUrl} {...stylex.props(styles.image)} />
    </StudioCard>
  )
}
