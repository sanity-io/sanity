import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {LoadingBlock} from '../../../components/loadingBlock/LoadingBlock'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type TFunction} from '../../../i18n/types'
import {commentsLocaleNamespace} from '../../i18n'
import {type CommentStatus} from '../../types'
import {textStyles} from '../textStyles'

const styles = stylex.create({
  root: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  container: {
    boxSizing: 'border-box',
    marginInline: 'auto',
    maxWidth: primitives['--sanity-container-0'],
    padding: primitives['--sanity-space-4'],
    width: '100%',
  },
})

interface EmptyStateMessage {
  title: string
  message: React.ReactNode
}

function getEmptyStateMessages(t: TFunction): Record<CommentStatus, EmptyStateMessage> {
  return {
    open: {
      title: t('list-status.empty-state-open-title'),
      message: t('list-status.empty-state-open-text'),
    },
    resolved: {
      title: t('list-status.empty-state-resolved-title'),
      message: t('list-status.empty-state-resolved-text'),
    },
  }
}

interface CommentsListStatusProps {
  error: Error | null
  hasNoComments: boolean
  loading: boolean
  status: CommentStatus
}

export function CommentsListStatus(props: CommentsListStatusProps) {
  const {status, error, loading, hasNoComments} = props
  const {t} = useTranslation(commentsLocaleNamespace)
  const emptyStateMessages = getEmptyStateMessages(t)

  if (error) {
    return (
      <HStack align="center" justify="center" padding={5} xstyle={styles.root}>
        <HStack align="center">
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={textStyles.muted}>
            {t('list-status.error')}
          </Text>
        </HStack>
      </HStack>
    )
  }

  if (loading) {
    return <LoadingBlock showText title={t('list-status.loading')} />
  }

  if (hasNoComments) {
    return (
      <HStack align="center" justify="center" xstyle={styles.root}>
        <div {...stylex.props(styles.container)}>
          <VStack gap={3}>
            <Text
              as="div"
              color="inherit"
              hasCapsize
              justify="center"
              type="label"
              xstyle={textStyles.muted}
            >
              {emptyStateMessages[status].title}
            </Text>

            <Text
              as="div"
              color="inherit"
              hasCapsize
              justify="center"
              type="supporting"
              xstyle={textStyles.muted}
            >
              {emptyStateMessages[status].message}
            </Text>
          </VStack>
        </div>
      </HStack>
    )
  }

  return null
}
