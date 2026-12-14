import {TabList} from '@astryxdesign/core/TabList'
import {type FormNodeValidation, type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ChangeEvent, memo, useCallback, useState} from 'react'

import {MEDIA_BREAKPOINTS, useElementSize} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {StatusIcon} from '../../../components/formField/ValidationStatusIcon'
import {type FormFieldGroup} from '../../../store/types/fieldGroup'
import {useChildValidation} from '../../../studio/contexts/Validation'
import {NativeSelect} from '../../common/nativeControls'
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
  hidden: {
    display: 'none',
  },
})

const noop = () => undefined

/* For medium to large screens, use a tab list */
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
    <TabList
      data-testid="field-group-tabs"
      onChange={noop}
      value={`${groups.find((group) => group.selected)?.name}-tab`}
    >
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

/* For small screens, use a select */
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
    <NativeSelect
      aria-label={t('inputs.object.field-group-tabs.aria-label')}
      autoFocus={shouldAutoFocus}
      data-testid="field-group-select"
      disabled={disabled}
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
    </NativeSelect>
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
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)
  const size = useElementSize(rootElement)
  // Tabs from the first breakpoint up, a select below it
  const isSmall = size !== null && size.border.width < MEDIA_BREAKPOINTS[0]

  return (
    <div data-testid="field-group-root" ref={setRootElement}>
      <div {...stylex.props(isSmall && styles.hidden)}>
        <GroupTabs {...props} disabled={disabled} onClick={handleClick} validation={validation} />
      </div>
      <div {...stylex.props(!isSmall && styles.hidden)}>
        <GroupSelect
          {...props}
          disabled={disabled}
          onSelect={handleClick}
          validation={validation}
        />
      </div>
    </div>
  )
})
