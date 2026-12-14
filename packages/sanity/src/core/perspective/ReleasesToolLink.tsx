import {useCallback} from 'react'
import {useRouterState} from 'sanity/router'

import {Button} from '../../ui-components/button/Button'
import {Tooltip} from '../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../i18n/hooks/useTranslation'
import {ReleaseAvatarIcon} from '../releases/components/ReleaseAvatar'
import {SCHEDULES_TOOL_NAME} from '../schedules/constants'
import {ToolLink} from '../studio/components/navbar/tools/ToolLink'
import {oversizedButton} from './styles.css'
import {usePerspective} from './usePerspective'

/**
 * The releases-tool control in the classic navbar pill.
 * Hidden when the workspace has no releases tool.
 */
export function ReleasesToolLink(): React.JSX.Element {
  const {t} = useTranslation()
  const {selectedPerspective} = usePerspective()
  const activeToolName = useRouterState(
    useCallback(
      (routerState) => (typeof routerState.tool === 'string' ? routerState.tool : undefined),
      [],
    ),
  )

  return (
    <Tooltip content={t('release.navbar.tooltip')}>
      <Button
        aria-label={t('release.navbar.tooltip')}
        as={ToolLink}
        className={oversizedButton}
        name={SCHEDULES_TOOL_NAME}
        data-as="a"
        icon={<ReleaseAvatarIcon size="small" release={selectedPerspective} fontSize={2} />}
        mode="bleed"
        radius="full"
        data-testid="releases-tool-link"
        selected={activeToolName === SCHEDULES_TOOL_NAME}
        tooltipProps={null}
      />
    </Tooltip>
  )
}
