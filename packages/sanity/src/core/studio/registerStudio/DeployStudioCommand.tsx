import {CopyIcon} from '@sanity/icons/Copy'
import {Card} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import {useCallback} from 'react'
import {Box, Code, Flex} from 'ui5'

import {Button} from '../../../ui-components/button/Button'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useCopyToClipboard} from '../hooks/useCopyToClipboard'

const TOAST_ID = 'deploy-studio-command'

/** The docs page that explains registering a self-hosted studio */
export const STUDIO_REGISTRATION_DOCS_URL =
  'https://www.sanity.io/docs/dashboard/dashboard-configure'

interface DeployStudioCommandProps {
  /** The address the studio is served from: its origin plus the path it's served under */
  studioUrl: string
}

/**
 * The CLI command that registers a self-hosted studio, with a button that copies it.
 *
 * @internal
 */
export function DeployStudioCommand({studioUrl}: DeployStudioCommandProps) {
  const {t} = useTranslation()
  const toast = useToast()
  const [, copy] = useCopyToClipboard()
  const command = `npx sanity@latest deploy --external --url ${studioUrl}`

  const handleCopy = useCallback(async () => {
    if (await copy(command)) {
      toast.push({id: TOAST_ID, status: 'success', title: t('deploy-studio-command.copied')})
    } else {
      toast.push({
        id: TOAST_ID,
        status: 'error',
        title: t('deploy-studio-command.copy-failed'),
        description: t('deploy-studio-command.copy-failed.description'),
      })
    }
  }, [command, copy, t, toast])

  return (
    <Card border radius={3} tone="transparent">
      {/* The button moves below the command when there's no room beside it, and the command
      wraps, so the whole command shows in a narrow card */}
      <Flex alignItems="center" flexWrap="wrap" gap={2} padding={1} paddingLeft={3}>
        {/* oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- a CSS length, not copy */}
        <Box flexBasis="20rem" flexGrow={1} paddingY={2}>
          <Code
            size={1}
            data-testid="deploy-studio-command"
            style={{whiteSpace: 'pre-wrap', overflowWrap: 'anywhere'}}
          >
            {command}
          </Code>
        </Box>
        <Button
          icon={CopyIcon}
          mode="bleed"
          onClick={handleCopy}
          text={t('deploy-studio-command.copy')}
        />
      </Flex>
    </Card>
  )
}
