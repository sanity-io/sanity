import {type ComponentType} from 'react'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'
import {VariantMark} from '../../../variants/components/VariantMark'
import {getVariantTitle} from '../../../variants/tool/util'
import {type SystemVariant} from '../../../variants/types'
import {CreateVariantPicker, type CreateVariantPickerOption} from './CreateVariantPicker'

interface Props {
  variantDefinitions: SystemVariant[]
  /** The definitions the document already has a version in; listed first, under their own heading. */
  existingVariantIds: ReadonlySet<string>
  value: SystemVariant | undefined
  onChange: (variantId: string) => void
  disabled: boolean
  /** The select button's id, so the form can move focus to it */
  selectId?: string
}

/**
 * The variant picker groups the definitions the way the Variants pill menu does: "Variants of this
 * document (N)" (a new version can still go to another draft or release), then "Other variants". There is no
 * Default row, since Default is not a variant one creates. It starts empty, showing a muted
 * variant mark and a hint.
 */
export const SelectVariantDefinition: ComponentType<Props> = ({
  variantDefinitions,
  existingVariantIds,
  value,
  onChange,
  disabled,
  selectId,
}) => {
  const {t} = useTranslation(studioLocaleNamespace)
  const existing = variantDefinitions.filter(({_id}) => existingVariantIds.has(_id))
  const other = variantDefinitions.filter(({_id}) => !existingVariantIds.has(_id))

  return (
    <CreateVariantPicker
      label={t('document-group.create-variant.variant-label')}
      info={{
        text: t('document-group.create-variant.form.variant-info'),
        label: t('document-group.create-variant.form.variant-info-label'),
      }}
      testId="create-variant-variant-menu"
      selectId={selectId}
      placeholder={t('document-group.create-variant.form.variant-hint')}
      emptyIcon={<VariantMark />}
      filterPlaceholder={t('variants.definitions.search.placeholder')}
      leadingOptions={existing.map((definition) => toOption(definition, true))}
      leadingLabel={t('variants.definitions.section.of-document', {
        count: existing.length,
      })}
      options={other.map((definition) => toOption(definition, false))}
      optionsLabel={existing.length > 0 ? t('variants.definitions.section.other') : undefined}
      value={
        typeof value === 'undefined'
          ? undefined
          : toOption(value, existingVariantIds.has(value._id))
      }
      onChange={onChange}
      disabled={disabled}
    />
  )
}

function toOption(
  variantDefinition: SystemVariant,
  hasVersion: boolean,
): CreateVariantPickerOption {
  // A filled diamond for a variant the document has a version in, an outline for one it has not.
  const fill = hasVersion ? 'filled' : 'outline'
  return {
    key: variantDefinition._id,
    text: getVariantTitle(variantDefinition),
    icon: <VariantMark fill={fill} size="row" />,
    // In the select, the variant's mark is inline (8px).
    selectIcon: <VariantMark fill={fill} />,
  }
}
