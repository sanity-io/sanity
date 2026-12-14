import {useCallback, useMemo, useState} from 'react'
import {useObservable} from 'react-rx'
import {defer, of} from 'rxjs'

import {useStudioToast} from '../../astryx/toast/useStudioToast'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../i18n'
import {useVariantOperations} from '../store/useVariantOperations'
import {useVariantPermissions} from '../store/useVariantPermissions'
import {useVariantsStore} from '../store/useVariantsStore'
import {type SystemVariant} from '../types'

/**
 * Migrates the definitions in `variants` whose `conditions` are still in the legacy object shape.
 *
 * `hasPermission` is `null` until the permission check (a dry run of migrating the first of them)
 * settles. Once migrated, the definitions are marked as such in the variants store right away,
 * without waiting for the listener to report the change.
 *
 * @internal
 */
export function useMigrateVariantConditions(variants: SystemVariant[]): {
  hasPermission: boolean | null
  isMigrating: boolean
  migrate: () => Promise<void>
  /** The definitions in `variants` that `migrate` will migrate. */
  pending: SystemVariant[]
} {
  const {t} = useTranslation(variantsLocaleNamespace)
  const toast = useStudioToast()
  const {migrateVariantConditions} = useVariantOperations()
  const {checkWithPermissionGuard} = useVariantPermissions()
  const {dispatch} = useVariantsStore()
  const [isMigrating, setIsMigrating] = useState(false)

  const pending = useMemo(() => variants.filter((variant) => variant.needsMigration), [variants])
  const firstPending = pending[0]

  const hasPermission$ = useMemo(
    () =>
      firstPending
        ? defer(() => checkWithPermissionGuard(migrateVariantConditions, [firstPending]))
        : of(null),
    [checkWithPermissionGuard, firstPending, migrateVariantConditions],
  )
  const hasPermission = useObservable(hasPermission$, null)

  const migrate = useCallback(async () => {
    if (pending.length === 0) {
      return
    }

    setIsMigrating(true)
    try {
      await migrateVariantConditions(pending)
      dispatch({type: 'VARIANTS_MIGRATED', payload: {ids: pending.map((variant) => variant._id)}})
      toast.push({
        closable: true,
        status: 'success',
        title: t('migration.success', {count: pending.length}),
      })
    } catch (error) {
      console.error(error)
      toast.push({closable: true, status: 'error', title: t('migration.error.title')})
    }
    setIsMigrating(false)
  }, [dispatch, migrateVariantConditions, pending, t, toast])

  return {hasPermission, isMigrating, migrate, pending}
}
