import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {StarIcon} from '@sanity/icons/Star'
import {StarFilledIcon} from '@sanity/icons/StarFilled'
import {useFavorite, useUpdateFavorite} from '@sanity/sdk-react'
import * as stylex from '@stylexjs/stylex'
import {Suspense, useOptimistic, useTransition} from 'react'
import {useWorkspace} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useManageFavorite} from '../../../../../core/hooks/useManageFavorite'
import {useRenderingContextStore} from '../../../../../core/store/datastores'
import {getPublishedId} from '../../../../../core/util/draftUtils'
import {Button} from '../../../../../ui-components/button/Button'
import {structureLocaleNamespace} from '../../../../i18n'

const styles = stylex.create({
  icon: {
    color: 'var(--card-muted-fg-color)',
  },
  iconDisabled: {
    color: semantic['--sanity-color-bleed-default-disabled-icon'],
  },
})

const ICON_STYLE = {margin: '-0.375rem'}

interface FavoriteToggleProps {
  documentId: string
  documentType: string
  documentExists: boolean
}

export function FavoriteToggle(props: FavoriteToggleProps) {
  const hasComlinkHost = useRenderingContextStore().getCapabilities()?.comlink === true
  if (hasComlinkHost) return <ComlinkFavoriteToggle {...props} />

  return (
    <Suspense fallback={<FavoriteButton isFavorited={false} disabled />}>
      <MessageBusFavoriteToggle key={getPublishedId(props.documentId)} {...props} />
    </Suspense>
  )
}

function ComlinkFavoriteToggle({documentId, documentType, documentExists}: FavoriteToggleProps) {
  const {projectId, dataset, name} = useWorkspace()
  const {isFavorited, isReady, favorite, unfavorite} = useManageFavorite({
    documentId,
    documentType,
    resourceType: 'studio',
    resourceId: `${projectId}.${dataset}`,
    schemaName: name,
    projectId,
    dataset,
  })

  return (
    <FavoriteButton
      isFavorited={Boolean(isFavorited)}
      disabled={!isReady || !documentExists}
      onClick={isFavorited ? unfavorite : favorite}
    />
  )
}

function MessageBusFavoriteToggle({documentId, documentType, documentExists}: FavoriteToggleProps) {
  const {projectId, dataset, name} = useWorkspace()
  const document = {
    documentId,
    documentType,
    resourceType: 'studio',
    resourceId: `${projectId}.${dataset}`,
    schemaName: name,
  } satisfies Parameters<typeof useFavorite>[0]
  const isFavorited = useFavorite(document)
  const {favorite, unfavorite} = useUpdateFavorite(document)
  const [optimisticIsFavorited, setOptimisticIsFavorited] = useOptimistic(isFavorited)
  const [isPending, startTransition] = useTransition()

  const toggle = () => {
    // A second write could land before the first, so clicks wait for it to settle.
    if (isPending) return
    startTransition(async () => {
      setOptimisticIsFavorited(!optimisticIsFavorited)
      await (optimisticIsFavorited ? unfavorite() : favorite()).catch((error: unknown) => {
        console.error('Failed to update the favorite over the message bus:', error)
      })
    })
  }

  return (
    <FavoriteButton
      isFavorited={optimisticIsFavorited}
      disabled={!documentExists}
      onClick={toggle}
    />
  )
}

function FavoriteButton({
  isFavorited,
  disabled,
  onClick,
}: {
  isFavorited: boolean
  disabled: boolean
  onClick?: () => void
}) {
  const {t} = useTranslation(structureLocaleNamespace)
  const description = t(
    isFavorited
      ? 'document.favorites.remove-from-favorites'
      : 'document.favorites.add-to-favorites',
  )

  return (
    <Button
      mode="bleed"
      onClick={onClick}
      disabled={disabled}
      aria-label={description}
      aria-live="assertive"
      tooltipProps={{
        content: (
          <Text type="supporting" color="inherit" as="div" hasCapsize>
            {description}
          </Text>
        ),
        placement: 'right',
      }}
    >
      <Icon
        size="md"
        icon={isFavorited ? StarFilledIcon : StarIcon}
        xstyle={disabled ? styles.iconDisabled : styles.icon}
        style={ICON_STYLE}
      />
    </Button>
  )
}
