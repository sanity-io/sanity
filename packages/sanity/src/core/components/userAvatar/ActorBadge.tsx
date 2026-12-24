import {SparklesIcon} from '@sanity/icons/Sparkles'
import {type ReactNode} from 'react'

import {useListFormat} from '../../hooks/useListFormat'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useOAuthActors} from '../../store/oauthActor/useOAuthActors'
import {badgeAnchor, badgeCorner, badgeDisc} from './ActorBadge.css'

/**
 * The names of the apps behind the given actor ids, as one list ("Content Agent and an app").
 * Undefined while every lookup is still pending.
 *
 * @internal
 */
export function useActorNames(actorIds: string[]): string | undefined {
  const {t} = useTranslation('studio')
  const listFormat = useListFormat({style: 'long', type: 'conjunction'})
  const lookups = useOAuthActors(actorIds)

  const appNames = lookups.flatMap((lookup) => {
    if (lookup.status === 'resolved') return [lookup.displayName]
    if (lookup.status === 'unknown') return [t('actor-attribution.unknown-app')]
    return []
  })
  const distinctAppNames = Array.from(new Set(appNames))

  return distinctAppNames.length > 0 ? listFormat.format(distinctAppNames) : undefined
}

function BadgedChildren({children}: {children: ReactNode}) {
  return (
    <span className={badgeAnchor} data-testid="actor-badge">
      {children}
      <span className={badgeCorner} aria-hidden>
        <span className={badgeDisc}>
          <SparklesIcon />
        </span>
      </span>
    </span>
  )
}

/**
 * Puts the sparkles badge on the corner of an avatar when the person made the change through one
 * or more apps. Renders the avatar alone, and looks nothing up, without actor ids.
 *
 * @internal
 */
export function ActorBadge({actorIds, children}: {actorIds: string[]; children: ReactNode}) {
  if (actorIds.length === 0) return children
  return <BadgedChildren>{children}</BadgedChildren>
}

function ActorViaText({actorIds, prefix}: {actorIds: string[]; prefix: string}) {
  const {t} = useTranslation('studio')
  const appNames = useActorNames(actorIds)

  return appNames ? `${prefix}${t('actor-attribution.via', {appNames})}` : null
}

/**
 * "via Content Agent" text for the apps behind the given actor ids, after `prefix`. Renders
 * nothing without actor ids, or until a name is known.
 *
 * @internal
 */
export function ActorVia({actorIds, prefix = ''}: {actorIds: string[]; prefix?: string}) {
  if (actorIds.length === 0) return null
  return <ActorViaText actorIds={actorIds} prefix={prefix} />
}
