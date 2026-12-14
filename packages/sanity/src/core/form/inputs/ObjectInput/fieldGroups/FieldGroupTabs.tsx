import {type FormNodeValidation, type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ChangeEvent, memo, useCallback} from 'react'

import {ElementQuery, Select, TabList} from '../../../../../kit'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {StatusIcon} from '../../../components/formField/ValidationStatusIcon'
import {type FormFieldGroup} from '../../../store/types/fieldGroup'
import {useChildValidation} from '../../../studio/contexts/Validation'
import {getFieldGroupValidationLevel} from './getFieldGroupValidationLevel'
import {GroupOption, GroupTab} from './GroupTab'

interface FieldGroupTabsProps {
  disabled?: boolean
  groups: FormFieldGroup[]
  inputId?: string
  onClick?: (name: string) => void
  shouldAutoFocus?: boolean
  path: Path
}

const styles = stylex.create({
  // Hide on small screens
  tabList: {
    display: {default: null, [stylex.when.ancestor(':is([data-eq-max~="0"])')]: 'none'},
  },
  // Show on small screens
  select: {
    display: {default: 'none', [stylex.when.ancestor(':is([data-eq-max~="0"])')]: 'block'},
  },
})

/* For medium to large screens, use TabList and Tab from Sanity UI  */
const GroupTabs = ({
  inputId,
  groups,
  onClick,
  shouldAutoFocus = true,
  disabled,
  path,
  validation,
}: FieldGroupTabsProps & {
  validation: FormNodeValidation[]
}) => {
  const {t} = useTranslation()
  return (
    <TabList xstyle={styles.tabList} gap={2} data-testid="field-group-tabs">
      {groups.map((group) => {
        const title = group.i18n?.title
          ? t(group.i18n.title.key, {ns: group.i18n.title.ns})
          : group.title || group.name

        const validationLevel = getFieldGroupValidationLevel(group, path, validation)

        return (
          <GroupTab
            key={`${inputId}-${group.name}-tab`}
            aria-controls={`${inputId}-field-group-fields`}
            autoFocus={shouldAutoFocus && group.selected}
            disabled={disabled || group.disabled}
            icon={group?.icon}
            iconRight={
              validationLevel ? (
                // Align validation icon with tab label until ui5 Tab migration
                <StatusIcon status={validationLevel} style={{transform: 'translateY(-1px)'}} />
              ) : undefined
            }
            name={group.name}
            onClick={onClick}
            selected={Boolean(group.selected)}
            title={title}
          />
        )
      })}
    </TabList>
  )
}

/* For small screens, use Select from Sanity UI  */
const GroupSelect = ({
  disabled,
  groups,
  inputId,
  onSelect,
  shouldAutoFocus = true,
  path,
  validation,
}: Omit<FieldGroupTabsProps, 'onClick'> & {
  onSelect: (name: string) => void
  validation: FormNodeValidation[]
}) => {
  const handleSelect = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      onSelect(event.currentTarget.value)
    },
    [onSelect],
  )

  const {t} = useTranslation()

  return (
    <Select
      xstyle={styles.select}
      aria-label={t('inputs.object.field-group-tabs.aria-label')}
      autoFocus={shouldAutoFocus}
      data-testid="field-group-select"
      disabled={disabled}
      fontSize={2}
      muted
      onChange={handleSelect}
      value={groups.find((g) => g.selected)?.name}
    >
      {groups.map((group) => {
        const title = group.i18n?.title
          ? t(group.i18n.title.key, {ns: group.i18n.title.ns})
          : group.title || group.name
        const validationLevel = getFieldGroupValidationLevel(group, path, validation)
        const validationText = validationLevel
          ? ` (${t(`inputs.object.field-group-tabs.validation-${validationLevel}`)})`
          : undefined

        return (
          <GroupOption
            key={`${inputId}-${group.name}-tab`}
            aria-controls={`${inputId}-field-group-fields`}
            disabled={group.disabled}
            name={group.name}
            iconRight={validationText}
            selected={Boolean(group.selected)}
            title={title}
          />
        )
      })}
    </Select>
  )
}

export const FieldGroupTabs = memo(function FieldGroupTabs({
  disabled = false,
  onClick,
  ...props
}: FieldGroupTabsProps) {
  const handleClick = useCallback(
    (groupName: any) => {
      onClick?.(groupName)
    },
    [onClick],
  )
  const validation = useChildValidation(props.path, true)

  return (
    <ElementQuery {...stylex.props(stylex.defaultMarker())} data-testid="field-group-root">
      <GroupTabs {...props} disabled={disabled} onClick={handleClick} validation={validation} />
      <GroupSelect {...props} disabled={disabled} onSelect={handleClick} validation={validation} />
    </ElementQuery>
  )
})
