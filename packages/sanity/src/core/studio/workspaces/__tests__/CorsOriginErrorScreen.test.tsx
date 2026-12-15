import {LayerProvider, ThemeProvider} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {ToastProvider} from '@sanity/ui/toast'
import {render, screen, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {FallbackLocaleProvider} from '../../../i18n/components/LocaleProvider'
import {CorsOriginErrorScreen} from '../CorsOriginErrorScreen'

const theme = buildTheme()
const CORS_DOCS_URL = 'https://www.sanity.io/docs/cors'
const STUDIO_REGISTRATION_DOCS_URL = 'https://www.sanity.io/docs/dashboard/dashboard-configure'

function renderScreen(
  props: Partial<Parameters<typeof CorsOriginErrorScreen>[0]> &
    Pick<Parameters<typeof CorsOriginErrorScreen>[0], 'origin'>,
) {
  return render(
    <ThemeProvider theme={theme}>
      <LayerProvider>
        <ToastProvider>
          <FallbackLocaleProvider>
            <CorsOriginErrorScreen
              isStaging={false}
              primaryProjectId="abc123"
              projectId="abc123"
              {...props}
            />
          </FallbackLocaleProvider>
        </ToastProvider>
      </LayerProvider>
    </ThemeProvider>,
  )
}

describe('CorsOriginErrorScreen', () => {
  it('links Studio registration docs next to CORS docs on the connect screen', async () => {
    renderScreen({origin: 'https://studio.example.com'})

    const screenRoot = await screen.findByTestId('studio-error-screen')
    expect(screenRoot).toHaveAttribute('data-error', 'CORS origin error')
    expect(
      within(screenRoot).getByRole('heading', {name: 'Connect this Studio to your project'}),
    ).toBeInTheDocument()

    const registrationLink = screen.getByTestId('studio-registration-docs-link')
    expect(registrationLink).toHaveTextContent('Learn about Studio registration')
    expect(registrationLink).toHaveAttribute('href', STUDIO_REGISTRATION_DOCS_URL)
    expect(registrationLink).toHaveAttribute('target', '_blank')

    const corsLink = screen.getByTestId('cors-docs-link')
    expect(corsLink).toHaveTextContent('Learn about CORS')
    expect(corsLink).toHaveAttribute('href', CORS_DOCS_URL)
    expect(screen.queryByText('Need help with CORS?')).not.toBeInTheDocument()
  })

  it('shows the command that registers the Studio at its full address, and copies it', async () => {
    renderScreen({origin: 'https://example.com', basePath: '/studio'})

    const command = 'npx sanity@latest deploy --external --url https://example.com/studio'
    expect(await screen.findByTestId('deploy-studio-command')).toHaveTextContent(command)
    expect(screen.queryByRole('link', {name: /register/i})).not.toBeInTheDocument()

    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', {value: {writeText}, configurable: true})
    await userEvent.click(screen.getByRole('button', {name: 'Copy command'}))

    expect(writeText).toHaveBeenCalledWith(command)
    expect(await screen.findByText('Command copied')).toBeInTheDocument()
  })

  it('tells the user to copy the command by hand when the clipboard rejects it', async () => {
    renderScreen({origin: 'https://example.com'})
    const writeText = vi.fn(() => Promise.reject(new Error('Not allowed')))
    Object.defineProperty(navigator, 'clipboard', {value: {writeText}, configurable: true})

    await userEvent.click(await screen.findByRole('button', {name: 'Copy command'}))

    expect(await screen.findByText("Couldn't copy the command")).toBeInTheDocument()
    expect(screen.getByText('Select the command and copy it yourself.')).toBeInTheDocument()
  })

  it('still offers both docs links when the origin cannot be registered', async () => {
    renderScreen({origin: 'http://localhost:3333'})

    expect(await screen.findByTestId('studio-error-screen')).toBeInTheDocument()
    expect(screen.queryByText('Register Studio')).not.toBeInTheDocument()
    expect(screen.queryByTestId('deploy-studio-command')).not.toBeInTheDocument()
    expect(screen.getByRole('link', {name: 'Add CORS origin'})).toBeInTheDocument()
    expect(screen.getByTestId('studio-registration-docs-link')).toHaveAttribute(
      'href',
      STUDIO_REGISTRATION_DOCS_URL,
    )
    expect(screen.getByTestId('cors-docs-link')).toHaveAttribute('href', CORS_DOCS_URL)
  })

  it('keeps CORS-only help on the credentials-disabled screen', async () => {
    renderScreen({
      allowed: true,
      origin: 'https://studio.example.com',
      withCredentials: false,
    })

    expect(await screen.findByTestId('studio-error-screen')).toHaveAttribute(
      'data-error',
      'CORS credentials disabled',
    )
    expect(
      screen.getByRole('heading', {name: 'Enable credentials for this Studio'}),
    ).toBeInTheDocument()
    expect(screen.getByTestId('cors-docs-link')).toHaveAttribute('href', CORS_DOCS_URL)
    expect(screen.getByTestId('cors-docs-link')).toHaveTextContent('Need help with CORS?')
    expect(screen.queryByTestId('studio-registration-docs-link')).not.toBeInTheDocument()
  })
})
