import {Card} from '@astryxdesign/core/Card'
import {HStack} from '@astryxdesign/core/HStack'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReactNode} from 'react'

import {CARD_VARIANT, type Tone} from '../../ui/tones'
import {commitUrl, prUrl} from '../trends/links'
import {AuthorAvatar} from './AuthorAvatar'
import {type BisectCommit} from './bisect'
import {RelativeDate} from './RelativeDate'

/** One commit, fully identified: subject, sha, PR, author, age — plus slots. */
export function CommitCard(props: {
  commit: BisectCommit
  tone?: Extract<Tone, 'critical' | 'primary'>
  heading?: ReactNode
  children?: ReactNode
}) {
  const {commit, tone, heading, children} = props
  return (
    <Card padding={5} variant={CARD_VARIANT[tone ?? 'default']}>
      <VStack gap={3}>
        {heading}
        <Text type="label" weight="medium" as="div">
          <Link href={commitUrl(commit.sha)} isExternalLink type="inherit">
            {commit.subject}
          </Link>
        </Text>
        <HStack align="center" gap={3} wrap="wrap">
          <Text type="supporting" as="div">
            <Link href={commitUrl(commit.sha)} isExternalLink type="inherit">
              <code>{commit.sha.slice(0, 10)}</code>
            </Link>
          </Text>
          {typeof commit.prNumber === 'number' && (
            <Text type="supporting" as="div">
              <Link href={prUrl(commit.prNumber)} isExternalLink type="inherit">
                #{commit.prNumber}
              </Link>
            </Text>
          )}
          <AuthorAvatar
            name={commit.authorName}
            email={commit.authorEmail}
            login={commit.authorLogin}
            avatarUrl={commit.authorAvatarUrl}
          />
          {commit.authorName && (
            <Text type="supporting" color="secondary" as="div">
              {commit.authorName} ·
            </Text>
          )}
          <RelativeDate dateTime={commit.committedAt} muted />
        </HStack>
        {children}
      </VStack>
    </Card>
  )
}
