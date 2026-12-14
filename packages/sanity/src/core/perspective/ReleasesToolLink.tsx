import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'
import {useRouterState} from 'sanity/router'

import {Button} from '../../ui-components/button/Button'
import {useTranslation} from '../i18n/hooks/useTranslation'
import {ReleaseAvatarIcon} from '../releases/components/ReleaseAvatar'
import {SCHEDULES_TOOL_NAME} from '../schedules/constants'
import {ToolLink} from '../studio/components/navbar/tools/ToolLink'
import {oversizedButtonStyles} from './oversizedButtonStyles'
import {usePerspective} from './usePerspective'

const styles = stylex.create({
  button: {
    borderRadius: '9999px',
  },
})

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
    <Button
      as={ToolLink}
      className={stylex.props(oversizedButtonStyles.root, styles.button).className}
      name={SCHEDULES_TOOL_NAME}
      icon={<ReleaseAvatarIcon size="small" release={selectedPerspective} fontSize={2} />}
      mode="bleed"
      data-testid="releases-tool-link"
      selected={activeToolName === SCHEDULES_TOOL_NAME}
      tooltipProps={{content: t('release.navbar.tooltip')}}
    />
  )
}
