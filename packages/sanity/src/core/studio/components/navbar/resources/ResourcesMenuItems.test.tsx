import {LayerProvider, ThemeProvider} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {act, fireEvent, render, screen} from '@testing-library/react'
import {type ReactNode} from 'react'
import {type ObservablePromise, preloadObservablePromise} from 'react-rx'
import {of, Subject} from 'rxjs'
import semver from 'semver'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {Menu} from '../../../../../ui-components/menu/Menu'
import {type ProjectGrants} from '../../../../store/project/types'
import {type ResourcesResponse} from './helper-functions/types'
import {ResourcesMenuItems} from './ResourcesMenuItems'

const {LoadingBlock} = vi.hoisted(() => ({
  // A mock component records its renders, so a test can tell "settled in one pass" from
  // "suspended first"
  LoadingBlock: vi.fn(() => <div data-testid="loading-block" />),
}))

vi.mock('../../../../components/loadingBlock/LoadingBlock', () => ({LoadingBlock}))
vi.mock('../../../../i18n/hooks/useTranslation', () => ({
  useTranslation: () => ({t: (key: string) => key}),
}))
const {environment, projectGrants} = vi.hoisted(() => ({
  // Studio hides "Register studio" in development, which is what tests run as
  environment: {isDev: true},
  projectGrants: {current: {} as ProjectGrants},
}))
vi.mock('../../../../environment', () => ({
  get isDev() {
    return environment.isDev
  },
  get isProd() {
    return !environment.isDev
  },
}))
// One store for every render, as the studio has: a new one would rebuild the grants observable
vi.mock('../../../../store/datastores', () => {
  const projectStore = {getGrants: () => of(projectGrants.current)}
  return {useProjectStore: () => projectStore}
})

const DEPLOY_STUDIO_GRANTS: ProjectGrants = {
  'sanity.project': [
    {
      id: 'deploy-studio',
      name: 'deploy-studio',
      title: 'Deploy studio',
      description: null,
      isCustom: false,
      config: {},
      grants: [{name: 'deployStudio', params: {}}],
    },
  ],
}

const theme = buildTheme()
const wrapper = ({children}: {children: ReactNode}) => (
  <ThemeProvider theme={theme}>
    <LayerProvider>
      <Menu>{children}</Menu>
    </LayerProvider>
  </ThemeProvider>
)

const response: ResourcesResponse = {
  resources: {
    sectionArray: [
      {
        _key: 'learn',
        items: [
          {_key: 'docs', _type: 'externalLink', title: 'Documentation', url: 'https://docs'},
          {_key: 'guides', _type: 'externalLink', title: 'Guides', url: 'https://guides'},
        ],
      },
      {
        _key: 'community',
        items: [{_key: 'slack', _type: 'externalLink', title: 'Slack', url: 'https://slack'}],
      },
    ],
  },
}

async function renderMenuItems(
  resourcesPromise: ObservablePromise<ResourcesResponse | undefined>,
  onOpenRegisterStudioDialog = () => {},
) {
  // oxlint-disable-next-line testing-library/no-unnecessary-act -- the menu tree is big enough for React to yield mid-render, and a sync act then reports the use() read as an unflushed suspension even when the promise is settled
  await act(async () => {
    render(
      <ResourcesMenuItems
        currentVersion={semver.parse('3.0.0')!}
        resourcesPromise={resourcesPromise}
        onOpenStudioVersionDialog={() => {}}
        onOpenRegisterStudioDialog={onOpenRegisterStudioDialog}
      />,
      {wrapper},
    )
  })
}

const precedes = (first: Element, second: Element) =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)

describe('ResourcesMenuItems', () => {
  it('renders the studio version row at once and holds only the help sections while /help is pending', async () => {
    const response$ = new Subject<ResourcesResponse | undefined>()

    await renderMenuItems(preloadObservablePromise(response$))
    const versionRow = screen.getByTestId('menu-item-studio-version')
    const loadingBlock = screen.getByTestId('loading-block')
    const [divider] = screen.getAllByRole('separator')
    // The boundary sits below the version row and the divider, so only the sections slot waits
    expect(precedes(versionRow, divider)).toBe(true)
    expect(precedes(divider, loadingBlock)).toBe(true)
    expect(screen.queryByText('Documentation')).not.toBeInTheDocument()

    await act(async () => response$.next(response))
    expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
    expect(screen.getByText('Documentation')).toBeInTheDocument()
    expect(screen.getByText('Guides')).toBeInTheDocument()
    expect(screen.getByText('Slack')).toBeInTheDocument()
    expect(screen.queryByText('help-resources.action.help-and-support')).not.toBeInTheDocument()
  })

  it('renders settled help sections in one pass, without a loading block', async () => {
    await renderMenuItems(preloadObservablePromise(of<ResourcesResponse | undefined>(response)))

    expect(LoadingBlock).not.toHaveBeenCalled()
    expect(screen.getByText('Documentation')).toBeInTheDocument()
    expect(screen.getByTestId('menu-item-studio-version')).toBeInTheDocument()
  })

  it('renders the static fallback links when the request failed', async () => {
    await renderMenuItems(preloadObservablePromise(of<ResourcesResponse | undefined>(undefined)))

    expect(LoadingBlock).not.toHaveBeenCalled()
    expect(screen.getByText('help-resources.action.join-our-community')).toBeInTheDocument()
    expect(screen.getByText('help-resources.action.help-and-support')).toBeInTheDocument()
    expect(screen.getByText('help-resources.action.contact-sales')).toBeInTheDocument()
    expect(screen.getByTestId('menu-item-studio-version')).toBeInTheDocument()
  })
})

describe('the "Register studio" item of an unregistered studio', () => {
  afterEach(() => {
    environment.isDev = true
    projectGrants.current = {}
  })

  it('opens the register dialog for a user who can deploy studios', async () => {
    environment.isDev = false
    projectGrants.current = DEPLOY_STUDIO_GRANTS
    const onOpenRegisterStudioDialog = vi.fn()

    await renderMenuItems(preloadObservablePromise(of(response)), onOpenRegisterStudioDialog)
    // oxlint-disable-next-line testing-library/prefer-user-event -- matches the menu's other clicks
    fireEvent.click(screen.getByText('help-resources.register-studio'))

    expect(onOpenRegisterStudioDialog).toHaveBeenCalledTimes(1)
  })

  it("is disabled for a user who can't deploy studios", async () => {
    environment.isDev = false
    const onOpenRegisterStudioDialog = vi.fn()

    await renderMenuItems(preloadObservablePromise(of(response)), onOpenRegisterStudioDialog)
    // oxlint-disable-next-line testing-library/prefer-user-event -- matches the menu's other clicks
    fireEvent.click(screen.getByText('help-resources.register-studio'))

    expect(onOpenRegisterStudioDialog).not.toHaveBeenCalled()
  })
})
