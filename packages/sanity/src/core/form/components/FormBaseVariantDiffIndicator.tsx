import {AnimatePresence, motion} from 'motion/react'
import {type ComponentType} from 'react'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {VariantMark} from '../../variants/components/VariantMark'
import {type BaseFieldProps} from '../types/fieldProps'

type Props = Pick<BaseFieldProps, 'changedFromBaseVariant'>

export const FormBaseVariantDiffIndicator: ComponentType<Props> = ({changedFromBaseVariant}) => {
  const {t} = useTranslation()

  return (
    <AnimatePresence>
      {changedFromBaseVariant && (
        <motion.div
          data-testid="base-variant-diff-indicator"
          initial={{opacity: 0}}
          exit={{opacity: 0}}
          animate={{opacity: 1}}
        >
          <Tooltip content={t('changes.from-base-variant.label')} placement="left">
            <VariantMark size="row" />
          </Tooltip>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
