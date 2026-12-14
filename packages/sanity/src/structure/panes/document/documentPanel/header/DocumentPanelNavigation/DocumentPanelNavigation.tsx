import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'
import {useWorkspace} from 'sanity'

import {AgentChangesBadge} from './badges/AgentChangesBadge'
import {DraftBadge} from './badges/DraftBadge'
import {PublishedBadge} from './badges/PublishedBadge'
import {useNavigationBadges} from './badges/useNavigationBadges'
import {DocumentReleasesMenu} from './releases/DocumentReleasesMenu'
import {DocumentScheduledDraftsMenu} from './scheduledDrafts/DocumentScheduledDraftsMenu'
import {DocumentVariantsMenu} from './variants/DocumentVariantsMenu'

const styles = stylex.create({
  root: {
    flexShrink: 0,
  },
})

/**
 * The navigation on the left of the document header, shown when variants or the document group
 * inventory are enabled: the variants menu, the Published and Draft badges of the selected
 * variant, the releases and scheduled drafts menus, and the current user's agent bundle.
 *
 * @internal
 */
export function DocumentPanelNavigation() {
  const {beta} = useWorkspace()
  const {agent, draft, navigate, published} = useNavigationBadges()

  return (
    <HStack align="center" gap={1} xstyle={styles.root}>
      {beta?.variants?.enabled ? <DocumentVariantsMenu /> : null}
      <PublishedBadge navigate={navigate} state={published} />
      {draft ? <DraftBadge navigate={navigate} state={draft} /> : null}
      <DocumentReleasesMenu />
      <DocumentScheduledDraftsMenu />
      {agent ? <AgentChangesBadge agent={agent} navigate={navigate} /> : null}
    </HStack>
  )
}
