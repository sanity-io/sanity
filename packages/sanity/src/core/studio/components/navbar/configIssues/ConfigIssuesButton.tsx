/* oxlint-disable i18next/no-literal-string */
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useId, useState} from 'react'

import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {StudioCard} from '../../../../astryx'
import {StatusButton} from '../../../../components/StatusButton'
import {getCollectedConfigWarnings} from '../../../../config/configWarnings'
import {useSchema} from '../../../../hooks/useSchema'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useColorSchemeValue} from '../../../colorScheme'
import {SchemaProblemGroups} from '../../../screens/schemaErrors/SchemaProblemGroups'

const styles = stylex.create({
  warning: {
    whiteSpace: 'pre-wrap',
  },
})

export function ConfigIssuesButton() {
  const schema = useSchema()
  const groupsWithWarnings =
    schema._validation?.filter((group) =>
      group.problems.some((problem) => problem.severity === 'warning'),
    ) || []

  const configWarnings = getCollectedConfigWarnings()
  const totalWarnings = groupsWithWarnings.length + configWarnings.length

  // get root scheme
  const scheme = useColorSchemeValue()
  const {t} = useTranslation()

  const dialogId = useId()

  const [isDialogOpen, setDialogOpen] = useState(false)
  const [buttonElement, setButtonElement] = useState<HTMLButtonElement | null>(null)
  const handleOpen = useCallback(() => setDialogOpen(true), [])

  const handleClose = useCallback(() => {
    setDialogOpen(false)

    if (buttonElement) {
      buttonElement.focus()
    }
  }, [buttonElement])

  if (totalWarnings === 0) {
    return null
  }

  return (
    <>
      <StatusButton
        icon={WarningOutlineIcon}
        mode="bleed"
        onClick={handleOpen}
        ref={setButtonElement}
        selected={isDialogOpen}
        tone="caution"
        aria-label={t('configuration-issues.button.label')}
        tooltipProps={{content: t('configuration-issues.button.tooltip')}}
      />

      {isDialogOpen && (
        <Dialog
          header="Configuration issues"
          width={2}
          onClickOutside={handleClose}
          onClose={handleClose}
          // force root scheme here to "break out" of the navbar's dark scheme
          scheme={scheme}
          id={dialogId}
        >
          <VStack gap={4}>
            <VStack gap={3}>
              <Text as="h2" hasCapsize type="label">
                Found {totalWarnings} configuration warning{totalWarnings === 1 ? '' : 's'}
              </Text>{' '}
              <Text as="div" hasCapsize type="supporting">
                Configuration checks are only performed during development and will not be visible
                in production builds
              </Text>
            </VStack>

            {configWarnings.length > 0 && (
              <VStack gap={3}>
                {configWarnings.map((warning, index) => (
                  <StudioCard
                    key={`${warning.type}-${warning.projectId}-${index}`}
                    padding={3}
                    radius={2}
                    shadow={1}
                    tone="caution"
                  >
                    <VStack gap={2}>
                      <Text as="div" color="inherit" hasCapsize type="label">
                        Divergent auth config
                      </Text>
                      <Text
                        as="div"
                        color="inherit"
                        hasCapsize
                        type="supporting"
                        xstyle={styles.warning}
                      >
                        {warning.message}
                      </Text>
                    </VStack>
                  </StudioCard>
                ))}
              </VStack>
            )}

            {groupsWithWarnings.length > 0 && (
              <SchemaProblemGroups problemGroups={groupsWithWarnings} />
            )}
          </VStack>
        </Dialog>
      )}
    </>
  )
}
