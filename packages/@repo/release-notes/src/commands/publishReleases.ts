import {DocumentId, getPublishedId, getVersionNameFromId, isVersionId} from '@sanity/id-utils'

import {getClient} from '../client'
import {getOctokit} from '../octokit'
import {type StudioChangelogEntry} from '../types'
import {DEFAULT_SOURCE} from '../utils/ids'
import {stripPr} from '../utils/stripPrNumber'

export async function publishReleases(options: {
  dryRun: boolean
  targetVersion: string
  /** Must match the source the changelog documents were generated with */
  source?: string
  /** The npm dist-tag the release was published under */
  distTag?: string
  /** Whether the GitHub release becomes the repo's "Latest" release */
  makeLatest?: boolean
}) {
  const {source = DEFAULT_SOURCE, distTag = 'latest', makeLatest = true} = options
  const client = getClient()
  const octokit = getOctokit()
  const changelogDocuments = await client.fetch<{_id: string; changelog: StudioChangelogEntry[]}[]>(
    '*[_type=="apiChange" && releaseAutomation.source == $source && releaseAutomation.tentativeVersion == $version]',
    {version: options.targetVersion, source},
    {perspective: 'raw'},
  )

  const documentIds = Array.from(
    new Set(changelogDocuments.map((doc) => getPublishedId(DocumentId(doc._id)))),
  )

  if (documentIds.length > 1) {
    throw new Error(
      `Multiple changelog documents found for studio version ${options.targetVersion}: ${documentIds.join(', ')}. Please make sure only one exists`,
    )
  }

  // -- publish content release
  const [changelogDocument] = changelogDocuments
  if (!changelogDocument) {
    throw new Error(
      `No changelog document found for version ${options.targetVersion}. Please make sure a changelog document exists with releaseAutomation.source=='${source}' and releaseAutomation.tentativeVersion==${options.targetVersion}`,
    )
  }
  const changelogDocumentId = DocumentId(changelogDocument._id)
  console.log(`Found changelog for version ${options.targetVersion}`)

  if (isVersionId(changelogDocumentId)) {
    const releaseId = getVersionNameFromId(changelogDocumentId)
    if (options.dryRun) {
      console.log(`[DRY RUN] Unsetting releaseAutomation on document ${changelogDocumentId}`)
      console.log(
        `[DRY RUN] Publishing content release ${releaseId} for version ${options.targetVersion}`,
      )
    } else {
      // Unset releaseAutomation before publishing to avoid validation issues post-release
      console.log(`Unsetting releaseAutomation on document ${changelogDocumentId}`)
      await client.patch(changelogDocumentId).unset(['releaseAutomation']).commit()

      console.log(`Publishing content release ${releaseId} for version ${options.targetVersion}`)
      await client.releases.publish({releaseId})
      console.log(
        `🚀 Content release ${releaseId} for ${options.targetVersion} published successfully!`,
      )
    }
  } else {
    console.log(`Changelog for version ${options.targetVersion} already published.`)
  }

  // -- publish github release
  const formattedChangelog = `
Author | Message | Commit
------------ | ------------- | -------------
${changelogDocument.changelog
  .map((entry) => {
    const message = entry.pr ? `${stripPr(entry.header, entry.pr)} (#${entry.pr})` : entry.header
    return [mention(entry.author), message, entry.hash].join(' | ')
  })
  .join('\n')}
  `
  const createGithubReleasePayload = {
    owner: 'sanity-io',
    repo: 'sanity',
    tag_name: `v${options.targetVersion}`,
    name: `v${options.targetVersion}`,
    body: ghReleaseTemplate({
      changelogDocumentId: getPublishedId(changelogDocumentId),
      targetVersion: options.targetVersion,
      distTag,
      changelog: formattedChangelog,
    }),
    draft: false,
    make_latest: makeLatest ? ('true' as const) : ('false' as const),
  }
  if (options.dryRun) {
    console.log(
      `[DRY RUN] Create release for tag ${createGithubReleasePayload.tag_name} with name ${createGithubReleasePayload.name} on ${createGithubReleasePayload.owner}/${createGithubReleasePayload.repo} with body:`,
    )
    console.log()
    console.log(createGithubReleasePayload.body)
    console.log()
  } else {
    const response = await octokit.request(
      'POST /repos/{owner}/{repo}/releases',
      createGithubReleasePayload,
    )
    console.log('Created GitHub Release:', response.data.html_url)
  }
}

function mention(author: StudioChangelogEntry['author']) {
  if (!author?.username) return '—'
  if (author.type === 'bot') return author.username
  return `@${author.username}`
}

function ghReleaseTemplate(vars: {
  changelogDocumentId: string
  targetVersion: string
  distTag: string
  changelog: string
}) {
  return `# Sanity Studio v${vars.targetVersion}

This release includes various improvements and bug fixes.

For the complete changelog with all details, please visit:
[www.sanity.io/changelog/${vars.changelogDocumentId}](https://www.sanity.io/changelog/${vars.changelogDocumentId})

## Install or upgrade Sanity Studio

To upgrade to this version, run:

\`\`\`bash
npm install sanity@${vars.distTag}
\`\`\`

To initiate a new Sanity Studio project or learn more about upgrading, please refer to our comprehensive guide on [Installing and Upgrading Sanity Studio](https://www.sanity.io/docs/upgrade).

# 📓 Full changelog
${vars.changelog}
`
}
