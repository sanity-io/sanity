import {RevertIcon} from '@sanity/icons/Revert'
import {clsx} from 'clsx'
import {type HTMLProps, type RefAttributes} from 'react'

import {Button, type ButtonProps} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {revertChangesButton} from './RevertChangesButton.css'

/** @internal */
export function RevertChangesButton(
  props: Omit<ButtonProps, 'tooltipProps'> &
    Omit<HTMLProps<HTMLButtonElement>, 'ref'> & {
      changeCount: number
    } & RefAttributes<HTMLButtonElement>,
) {
  const {ref, selected, changeCount, className, ...restProps} = props
  const {t} = useTranslation()

  return (
    <Button
      className={clsx(revertChangesButton, className)}
      icon={RevertIcon}
      selected={selected}
      text={t('changes.action.revert-changes-confirm-change', {count: changeCount})}
      mode="bleed"
      ref={ref}
      tooltipProps={null}
      {...restProps}
    />
  )
}
