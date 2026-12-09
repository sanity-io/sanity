import {useWorkspace} from 'sanity'
import {Flex} from 'ui5'

import {AgentChangesBadge} from './badges/AgentChangesBadge'
import {useNavigationBadges} from './badges/useNavigationBadges'
import {DocumentScheduledDraftsMenu} from './scheduledDrafts/DocumentScheduledDraftsMenu'
import {DocumentVariantsMenu} from './variants/DocumentVariantsMenu'
import {DocumentVersionMenu} from './versions/DocumentVersionMenu'

/**
 * The navigation on the left of the document header, shown when variants or the document group
 * inventory are enabled: the variants menu, the versions menu (Published, Draft and the releases
 * of the selected variant, in one menu), the scheduled drafts menu, and the current user's agent
 * bundle. The releases menu it replaced is kept, unused; the Published and Draft badges went.
 *
 * @internal
 */
export function DocumentPanelNavigation() {
  const {beta} = useWorkspace()
  const {agent, draft, navigate, published} = useNavigationBadges()

  return (
    <Flex alignItems="center" flexShrink={0} gap={1}>
      {beta?.variants?.enabled ? <DocumentVariantsMenu /> : null}
      <DocumentVersionMenu draft={draft} navigate={navigate} published={published} />
      <DocumentScheduledDraftsMenu />
      {agent ? <AgentChangesBadge agent={agent} navigate={navigate} /> : null}
    </Flex>
  )
}
