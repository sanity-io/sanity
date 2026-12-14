import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput'
import {ClickableCard} from '@astryxdesign/core/ClickableCard'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {HStack} from '@astryxdesign/core/HStack'
import {Link} from '@astryxdesign/core/Link'
import {Selector} from '@astryxdesign/core/Selector'
import {Text} from '@astryxdesign/core/Text'
import {TextArea} from '@astryxdesign/core/TextArea'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {useMemo, useState} from 'react'

import {CARD_VARIANT, BADGE_VARIANT} from '../../ui/tones'
import {compareUrl} from '../trends/links'
import {AuthorAvatar} from './AuthorAvatar'
import {type BisectCommit, buildChain, chainErrorCopy} from './bisect'
import {filterCommits, type GitCommitSlice, type TagSlice} from './data'
import {RelativeDate} from './RelativeDate'
import {normalizeReproPath} from './reproPath'
import {ReproPathField} from './ReproPathField'
import {type NewSessionInput} from './sessions'
import {pluralize} from './text'

interface Endpoint {
  sha: string
  label?: string
}

const styles = stylex.create({
  grow: {flex: '1 1 0%', minWidth: 0},
  noShrink: {flexShrink: 0},
})

function shortLabel(endpoint: Endpoint): string {
  return endpoint.label ?? endpoint.sha.slice(0, 7)
}

/**
 * Endpoint picking for a new session: a release tag as a one-click shortcut,
 * or a commit found by sha prefix / subject search. Creation is gated on a
 * client-side chain pre-check so a doomed session (swapped endpoints,
 * off-mainline pick) is blocked with an explanation instead of created.
 */
export function NewSessionDialog(props: {
  commits: GitCommitSlice[]
  tags: TagSlice[]
  commitsBySha: Map<string, BisectCommit>
  createdBy: string
  onClose: () => void
  /** Must settle (the tool toasts failures) — the submit stays disabled until it does. */
  onCreate: (input: NewSessionInput) => Promise<unknown>
}) {
  const {commits, tags, commitsBySha, createdBy, onClose, onCreate} = props
  const [good, setGood] = useState<Endpoint | null>(null)
  const [bad, setBad] = useState<Endpoint | null>(null)
  const [releasesOnly, setReleasesOnly] = useState(false)
  const [reproPathInput, setReproPathInput] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const reproPath = normalizeReproPath(reproPathInput)

  const chainCheck = useMemo(() => {
    if (!good || !bad) return null
    return buildChain(commitsBySha, good.sha, bad.sha)
  }, [commitsBySha, good, bad])

  // A not-ancestor pair whose REVERSE chain works means the endpoints are
  // simply swapped — say so precisely and offer the one-click fix
  const isSwapped = useMemo(() => {
    if (!good || !bad || chainCheck?.ok !== false || chainCheck.reason !== 'not-ancestor') {
      return false
    }
    return buildChain(commitsBySha, bad.sha, good.sha).ok
  }, [commitsBySha, good, bad, chainCheck])

  const blocked = !good || !bad || !chainCheck?.ok

  return (
    <Dialog
      isOpen
      id="bisect-new-session"
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      width={320}
      padding={0}
      purpose="form"
    >
      <DialogHeader title="Start bisect" onOpenChange={onClose} />
      <VStack padding={5}>
        <VStack gap={8}>
          <VStack gap={3}>
            <TextArea
              label="Describe the issue"
              rows={2}
              placeholder="What is broken, in a sentence or two"
              value={description}
              onChange={setDescription}
              description="Shown on the session and on the regression it pins on a release; a follow-up bisect that narrows this one down inherits it."
            />
          </VStack>

          <EndpointPicker
            badge="Bad"
            title="known broken"
            tone="critical"
            commits={commits}
            tags={tags}
            value={bad}
            onChange={setBad}
          />
          <EndpointPicker
            badge="Good"
            title="last known working"
            tone="positive"
            commits={commits}
            tags={tags}
            value={good}
            onChange={setGood}
          />

          {good && bad && isSwapped && (
            <Card padding={3} variant={CARD_VARIANT.caution}>
              <HStack align="center" gap={3}>
                <div {...stylex.props(styles.grow)}>
                  <Text type="supporting" as="div">
                    Good ({shortLabel(good)}) is newer than bad ({shortLabel(bad)}) — the endpoints
                    look swapped.
                  </Text>
                </div>
                <Button
                  variant="secondary"
                  label="Swap endpoints"
                  onClick={() => {
                    setGood(bad)
                    setBad(good)
                  }}
                />
              </HStack>
            </Card>
          )}
          {good && bad && chainCheck && !chainCheck.ok && !isSwapped && (
            <Card padding={3} variant={CARD_VARIANT.caution}>
              <Text type="supporting" as="div">
                {chainErrorCopy(chainCheck.reason, shortLabel(good), shortLabel(bad))}
              </Text>
            </Card>
          )}
          {good && bad && chainCheck?.ok && (
            <Text type="supporting" color="secondary" as="div">
              {pluralize(chainCheck.chain.length - 2, 'commit')} between good and bad —{' '}
              <Link href={compareUrl(good.sha, bad.sha)} isExternalLink type="inherit">
                compare on GitHub
              </Link>
            </Text>
          )}

          <ReproPathField
            value={reproPathInput}
            onChange={setReproPathInput}
            appliesTo="every preview build the bisect proposes"
          />

          <CheckboxInput
            label="Bisect released versions only"
            value={releasesOnly}
            onChange={setReleasesOnly}
          />

          <HStack gap={2} justify="end">
            <Button variant="secondary" label="Cancel" onClick={onClose} />
            <Button
              variant="primary"
              label={submitting ? 'Starting…' : 'Start bisecting'}
              isDisabled={blocked || submitting}
              onClick={() => {
                if (!good || !bad || submitting) return
                setSubmitting(true)
                // On success the tool unmounts this dialog; on failure the
                // button re-arms next to the error toast
                void onCreate({
                  good,
                  bad,
                  releasesOnly,
                  reproPath,
                  description: description.trim() || undefined,
                  createdBy,
                }).finally(() => setSubmitting(false))
              }}
            />
          </HStack>
        </VStack>
      </VStack>
    </Dialog>
  )
}

function EndpointPicker(props: {
  badge: string
  title: string
  tone: 'positive' | 'critical'
  commits: GitCommitSlice[]
  tags: TagSlice[]
  value: Endpoint | null
  onChange: (endpoint: Endpoint | null) => void
}) {
  const {badge, title, tone, commits, tags, value, onChange} = props
  const [query, setQuery] = useState('')
  const results = useMemo(() => filterCommits(commits, query, 8), [commits, query])
  const selected = value ? commits.find((commit) => commit.sha === value.sha) : undefined

  return (
    <VStack gap={3}>
      <HStack align="center" gap={2}>
        <Badge variant={BADGE_VARIANT[tone]} label={badge} />
        <Text type="label" weight="medium" as="div">
          {title}
        </Text>
      </HStack>

      {value ? (
        <Card padding={3} variant={CARD_VARIANT[tone]}>
          <HStack align="center" gap={3}>
            <div {...stylex.props(styles.grow)}>
              <VStack gap={2}>
                <Text type="supporting" as="div">
                  <code>{value.sha.slice(0, 10)}</code>
                  {value.label && value.label !== value.sha.slice(0, 7) ? ` (${value.label})` : ''}
                </Text>
                {selected ? (
                  <>
                    <Text type="supporting" maxLines={1} as="div">
                      {selected.subject}
                    </Text>
                    <HStack align="center" gap={2}>
                      <AuthorAvatar
                        name={selected.authorName ?? undefined}
                        email={selected.authorEmail ?? undefined}
                        login={selected.authorLogin ?? undefined}
                        avatarUrl={
                          selected.authorAvatarUrl?.startsWith('https://')
                            ? selected.authorAvatarUrl
                            : undefined
                        }
                      />
                      {selected.authorName && (
                        <Text size="xsm" color="secondary" as="div">
                          {selected.authorName} ·
                        </Text>
                      )}
                      <RelativeDate dateTime={selected.committedAt} size={0} muted />
                    </HStack>
                  </>
                ) : (
                  // A tag can point off-mainline (release-branch cut) — the
                  // chain check below is what decides if it's usable
                  <Text size="xsm" color="secondary" as="div">
                    not on the synced mainline
                  </Text>
                )}
              </VStack>
            </div>
            <Button variant="ghost" label="Change" onClick={() => onChange(null)} />
          </HStack>
        </Card>
      ) : (
        <VStack gap={3}>
          <Selector
            label="Release tag"
            isLabelHidden
            placeholder="Pick a release tag…"
            value={undefined}
            options={tags.map((tag) => ({
              value: tag.tag,
              label: `${tag.tag} (${tag.taggedAt.slice(0, 10)})`,
            }))}
            onChange={(tagName) => {
              const tag = tags.find((candidate) => candidate.tag === tagName)
              if (tag) onChange({sha: tag.sha, label: tag.tag})
            }}
          />
          <TextInput
            label="Search commits"
            isLabelHidden
            placeholder="…or search commits by sha or subject"
            value={query}
            onChange={setQuery}
          />
          <VStack gap={1}>
            {results.length === 0 && (
              <Text type="supporting" color="secondary" as="div">
                No commits match “{query.trim()}”.
              </Text>
            )}
            {results.map((commit) => (
              <ClickableCard
                key={commit._id}
                label={commit.subject}
                padding={2}
                onClick={() => onChange({sha: commit.sha})}
              >
                <HStack align="center" gap={2}>
                  <div {...stylex.props(styles.noShrink)}>
                    <Badge variant="neutral" label={commit.sha.slice(0, 7)} />
                  </div>
                  {/* flex + minWidth 0 so the ellipsis truncates the subject
                      instead of letting it overlap its siblings */}
                  <div {...stylex.props(styles.grow)}>
                    <Text type="supporting" maxLines={1} as="div">
                      {commit.subject}
                    </Text>
                  </div>
                  {!commit.testStudioUrl && (
                    <div {...stylex.props(styles.noShrink)}>
                      <Text size="xsm" color="secondary" as="div">
                        no preview build
                      </Text>
                    </div>
                  )}
                  <div {...stylex.props(styles.noShrink)}>
                    <RelativeDate dateTime={commit.committedAt} size={0} muted />
                  </div>
                </HStack>
              </ClickableCard>
            ))}
          </VStack>
        </VStack>
      )}
    </VStack>
  )
}
