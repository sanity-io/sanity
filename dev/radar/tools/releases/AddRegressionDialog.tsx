import {Banner} from '@astryxdesign/core/Banner'
import {Button} from '@astryxdesign/core/Button'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {HStack} from '@astryxdesign/core/HStack'
import {Selector} from '@astryxdesign/core/Selector'
import {Text} from '@astryxdesign/core/Text'
import {TextArea} from '@astryxdesign/core/TextArea'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {useMemo, useState} from 'react'

import {type BisectCommit, buildChain} from '../bisect/bisect'
import {type TagSlice} from '../bisect/data'
import {type ManualRegressionInput} from '../bisect/sessions'
import {isSeverity, SEVERITIES, SEVERITY_LABEL} from '../bisect/severity'
import {pluralize} from '../bisect/text'
import {baseTagOf, compareTagsSemverDesc} from './releaseInfo'

/**
 * Report a regression by hand when the introducing release is already known
 * (a user report, a support ticket) and no bisect was run. The record is a
 * bisectSession converged from birth — see reportRegression in
 * tools/bisect/sessions.ts — so creation needs the same ingredients a
 * releases-only bisect would end with: the blamed release, its base release,
 * and the commits between them as suspects. Releases whose base can't be
 * resolved on the synced mainline (off-mainline cuts, the sync cutoff) can't
 * be encoded that way and are called out instead of silently allowed.
 */
export function AddRegressionDialog(props: {
  /** The releases that can be picked — EOL lines left out. */
  tags: TagSlice[]
  /**
   * Every synced release, for finding a release's base: the base of the
   * oldest pickable release may itself be end of life.
   */
  allTags?: TagSlice[]
  commitsBySha: Map<string, BisectCommit>
  createdBy: string
  /** Opened from a release row — that release starts selected (still changeable). */
  initialTag?: string
  onClose: () => void
  /** Must settle (the tool toasts failures) — the submit stays disabled until it does. */
  onCreate: (input: ManualRegressionInput) => Promise<unknown>
}) {
  const {tags, allTags = tags, commitsBySha, createdBy, initialTag, onClose, onCreate} = props
  const [selectedTagName, setSelectedTagName] = useState(initialTag ?? '')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState('')
  const [linearIssue, setLinearIssue] = useState('')
  const [fixedIn, setFixedIn] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const tagBySha = useMemo(() => new Map(allTags.map((tag) => [tag.sha, tag.tag])), [allTags])
  const selected = tags.find((tag) => tag.tag === selectedTagName)

  // The blamed release's endpoints: base release → this release, with the
  // commits strictly between as suspects (chain[0] is the bad endpoint,
  // chain[last] the good one)
  const encoded = useMemo(() => {
    if (!selected) return null
    const baseTagName = baseTagOf(commitsBySha, tagBySha, selected)
    const baseTag = baseTagName ? allTags.find((tag) => tag.tag === baseTagName) : undefined
    if (!baseTag) return {ok: false as const}
    const chain = buildChain(commitsBySha, baseTag.sha, selected.sha)
    if (!chain.ok) return {ok: false as const}
    return {
      ok: true as const,
      baseTag,
      suspectShas: chain.chain.slice(1, -1).map((commit) => commit.sha),
    }
  }, [selected, commitsBySha, tagBySha, allTags])

  // A fix can only ship after the release that introduced the regression
  const fixCandidates = useMemo(
    () =>
      selected
        ? tags
            .filter((candidate) => compareTagsSemverDesc(candidate.tag, selected.tag) < 0)
            .toSorted((a, b) => compareTagsSemverDesc(a.tag, b.tag))
        : [],
    [tags, selected],
  )
  // Changing the introducing release can make the chosen fix older than it
  const fixedInValid = fixCandidates.some((candidate) => candidate.tag === fixedIn)

  const blocked = !selected || !encoded?.ok || description.trim() === ''

  return (
    <Dialog
      isOpen
      id="releases-add-regression"
      width={320}
      padding={0}
      purpose="form"
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
    >
      <DialogHeader title="Add regression" onOpenChange={onClose} />
      <VStack padding={5}>
        <VStack gap={5}>
          <Text type="supporting" color="secondary" as="div">
            Pin a regression on the release that introduced it — for issues found outside a bisect
            (user reports, support tickets). It is recorded as a concluded bisect session, so it
            counts in the regression badge and can be drilled into later.
          </Text>

          <Selector
            label="Introduced in"
            placeholder="Pick a release…"
            value={selectedTagName || undefined}
            options={tags.map((tag) => ({
              value: tag.tag,
              label: `${tag.tag} (${tag.taggedAt.slice(0, 10)})`,
            }))}
            onChange={(value) => setSelectedTagName(value ?? '')}
          />

          {selected && encoded && !encoded.ok && (
            <Banner
              status="warning"
              title={`${selected.tag} has no resolvable previous release on the synced mainline (off-mainline cut, or before the sync cutoff) — its regressions can't be recorded here.`}
            />
          )}
          {selected && encoded?.ok && (
            <Text type="supporting" color="secondary" as="div">
              Recorded as {encoded.baseTag.tag} → {selected.tag}
              {encoded.suspectShas.length > 0
                ? `, with the ${pluralize(encoded.suspectShas.length, 'commit')} between them as suspects.`
                : '.'}
            </Text>
          )}

          <TextArea
            label="What broke"
            rows={2}
            placeholder="Describe the regression…"
            value={description}
            onChange={setDescription}
          />

          <Selector
            label="Severity (optional)"
            placeholder="Not rated"
            hasClear
            value={severity || null}
            options={SEVERITIES.map((step) => ({value: step, label: SEVERITY_LABEL[step]}))}
            onChange={(value) => setSeverity(value ?? '')}
          />

          <TextInput
            label="Linear issue (optional)"
            placeholder="e.g. SAPP-1234"
            value={linearIssue}
            onChange={setLinearIssue}
          />

          <Selector
            label="Fixed in (optional)"
            placeholder="Not fixed yet"
            hasClear
            value={fixedInValid ? fixedIn : null}
            isDisabled={!selected}
            options={fixCandidates.map((candidate) => ({
              value: candidate.tag,
              label: candidate.tag,
            }))}
            onChange={(value) => setFixedIn(value ?? '')}
          />

          <HStack gap={2} justify="end">
            <Button variant="secondary" label="Cancel" onClick={onClose} />
            <Button
              variant="destructive"
              label={submitting ? 'Adding…' : 'Add regression'}
              isDisabled={blocked || submitting}
              onClick={() => {
                if (!selected || !encoded?.ok || submitting) return
                setSubmitting(true)
                // On success the tool unmounts this dialog; on failure the
                // button re-arms next to the error toast
                void onCreate({
                  good: {sha: encoded.baseTag.sha, label: encoded.baseTag.tag},
                  bad: {sha: selected.sha, label: selected.tag},
                  suspectShas: encoded.suspectShas,
                  description: description.trim(),
                  severity: isSeverity(severity) ? severity : undefined,
                  linearIssue: linearIssue.trim() || undefined,
                  fixedIn: fixedInValid ? fixedIn : undefined,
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
