import {type TFunction} from 'sanity/i18n'

import {isPublishedId} from '../../../../../core/util/draftUtils'

/** The From menu entry for the document a version was created from, when it has one. */
export function getVersionBaseOption({
  versionBaseId,
  selected,
  t,
}: {
  versionBaseId: string | null
  selected: boolean
  t: TFunction
}): {label: string; selected: boolean} | undefined {
  if (versionBaseId === null) return undefined
  const label = isPublishedId(versionBaseId)
    ? t('timeline.since-version-base-published')
    : t('timeline.since-version-base-source')
  return {label, selected}
}
