import {type CSSProperties, type ReactNode} from 'react'

/** Maps a theme token path to a CSS value, usually a variable reference. */
export type ResolveToken = (path: string) => string

/** `color.surface.default.bg` → `var(--sanity-color-surface-default-bg)`, as every adapter declares. */
export const cssVar: ResolveToken = (path) => `var(--sanity-${path.replaceAll('.', '-')})`

export type SwatchScheme = 'light' | 'dark'

export interface SwatchProps {
  /** Defaults to the `--sanity-*` variables. Panda passes `(p) => token.var(pandaTokenPath(p))`. */
  resolve?: ResolveToken
  /** One panel per scheme, side by side. Each panel sets its own `color-scheme`. */
  schemes?: readonly SwatchScheme[]
}

export interface SwatchPanelsProps extends SwatchProps {
  /** Token paths to list (ramp steps, sizes, elevations). */
  tokenPaths: readonly string[]
}

const SURFACES = ['default', 'transparent', 'primary', 'suggest', 'positive', 'caution', 'critical']
const TONES = ['default', 'primary', 'suggest', 'positive', 'caution', 'critical']
const STATES = ['enabled', 'hovered', 'pressed', 'selected', 'disabled']
const FAMILIES = ['solid', 'ghost', 'bleed', 'selectable']
const TEXT_ROLES = ['text', 'heading', 'label', 'code']
const SAMPLE = 'Edit, review and publish content'
const DEFAULT_SCHEMES: readonly SwatchScheme[] = ['light', 'dark']

function indices(paths: readonly string[], prefix: string, suffix = ''): string[] {
  const out = new Set<string>()
  for (const path of paths) {
    if (!path.startsWith(prefix) || !path.endsWith(suffix)) continue
    out.add(path.slice(prefix.length, path.length - suffix.length).split('.')[0])
  }
  return [...out]
}

function text(resolve: ResolveToken, role: string, size: number | string): CSSProperties {
  return {
    fontSize: resolve(`font.${role}.${size}.font-size`),
    lineHeight: resolve(`font.${role}.${size}.line-height`),
    letterSpacing: resolve(`font.${role}.${size}.letter-spacing`),
  }
}

function Section({
  title,
  resolve,
  children,
}: {
  title: string
  resolve: ResolveToken
  children: ReactNode
}) {
  return (
    <section style={{display: 'grid', gap: resolve('space.2')}}>
      <h2
        style={{
          margin: 0,
          ...text(resolve, 'label', 1),
          fontWeight: resolve('font.label.weight.regular'),
          textTransform: 'uppercase',
          color: resolve('color.surface.default.muted-fg'),
        }}
      >
        {title}
      </h2>
      {children}
    </section>
  )
}

interface PanelProps {
  scheme: SwatchScheme
  resolve: ResolveToken
  paths: readonly string[]
}

function Panel({scheme, resolve, paths}: PanelProps) {
  const surface = (tone: string, key: string) => resolve(`color.surface.${tone}.${key}`)
  const hues = indices(paths, 'palette.').filter((hue) => hue !== 'black' && hue !== 'white')
  const ramp = (hue: string) => indices(paths, `palette.${hue}.`)
  const row: CSSProperties = {display: 'flex', flexWrap: 'wrap', gap: resolve('space.2')}
  const border = (color: string) => `${resolve('size.border-width')} solid ${color}`
  const muted = {color: surface('default', 'muted-fg')}

  return (
    <div
      data-scheme={scheme}
      style={{
        colorScheme: scheme,
        display: 'grid',
        alignContent: 'start',
        gap: resolve('space.5'),
        padding: resolve('space.4'),
        background: surface('default', 'bg'),
        color: surface('default', 'fg'),
        fontFamily: resolve('font.family.sans'),
        ...text(resolve, 'text', 1),
      }}
    >
      <h1
        style={{
          margin: 0,
          fontWeight: resolve('font.heading.weight.regular'),
          ...text(resolve, 'heading', 2),
        }}
      >
        Sanity theme, {scheme}
      </h1>

      <Section title="Ramps" resolve={resolve}>
        <div style={{display: 'grid', gap: resolve('space.1')}}>
          {['accent', ...hues.filter((hue) => hue !== 'accent')].map((hue) => (
            <div
              key={hue}
              style={{display: 'grid', gridTemplateColumns: '64px repeat(11, 1fr)', gap: '2px'}}
            >
              <span style={{alignSelf: 'center', ...muted}}>{hue}</span>
              {ramp(hue).map((step) => (
                <span
                  key={step}
                  title={`palette.${hue}.${step}`}
                  style={{
                    height: 24,
                    borderRadius: resolve('radius.1'),
                    background: resolve(`palette.${hue}.${step}`),
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Surfaces" resolve={resolve}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: resolve('space.2'),
          }}
        >
          {SURFACES.map((tone) => (
            <div
              key={tone}
              style={{
                display: 'grid',
                gap: resolve('space.1'),
                padding: resolve('space.3'),
                borderRadius: resolve('radius.3'),
                border: border(surface(tone, 'border')),
                background: surface(tone, 'bg'),
                color: surface(tone, 'fg'),
              }}
            >
              <strong style={{fontWeight: resolve('font.text.weight.semibold')}}>{tone}</strong>
              <span style={{color: surface(tone, 'muted-fg')}}>Muted text</span>
              <span style={{color: surface(tone, 'link'), textDecoration: 'underline'}}>Link</span>
              <code
                style={{
                  justifySelf: 'start',
                  padding: `0 ${resolve('space.1')}`,
                  borderRadius: resolve('radius.2'),
                  fontFamily: resolve('font.family.mono'),
                  background: surface(tone, 'code-bg'),
                  color: surface(tone, 'code-fg'),
                }}
              >
                code
              </code>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Tones × states" resolve={resolve}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `112px repeat(${STATES.length}, 1fr)`,
            gap: resolve('space.1'),
          }}
        >
          <span />
          {STATES.map((state) => (
            <span key={state} style={muted}>
              {state}
            </span>
          ))}
          {FAMILIES.flatMap((family) =>
            TONES.map((tone) => [
              <span key={`${family}.${tone}`} style={{alignSelf: 'center'}}>
                {family} {tone}
              </span>,
              ...STATES.map((state) => {
                const at = (key: string) => resolve(`color.${family}.${tone}.${state}.${key}`)
                return (
                  <span
                    key={`${family}.${tone}.${state}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: resolve('space.1'),
                      padding: `${resolve('space.1')} ${resolve('space.2')}`,
                      borderRadius: resolve('radius.2'),
                      border: border(at('border')),
                      background: at('bg'),
                      color: at('fg'),
                      fontWeight: resolve('button.font-weight'),
                    }}
                  >
                    <span
                      style={{width: 8, height: 8, borderRadius: '50%', background: at('icon')}}
                    />
                    Label
                    <span
                      style={{
                        color: at('muted-fg'),
                        fontWeight: resolve('font.text.weight.regular'),
                      }}
                    >
                      12
                    </span>
                  </span>
                )
              }),
            ]),
          )}
        </div>
        <div style={row}>
          {TONES.map((tone) => (
            <span
              key={tone}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: resolve('space.1'),
                padding: `${resolve('space.1')} ${resolve('space.2')}`,
                borderRadius: resolve('radius.2'),
                background: resolve(`color.badge.${tone}.bg`),
                color: resolve(`color.badge.${tone}.fg`),
                ...text(resolve, 'text', 0),
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: resolve(`color.badge.${tone}.dot`),
                }}
              />
              badge {tone}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Text styles" resolve={resolve}>
        {TEXT_ROLES.map((role) => (
          <div key={role} style={{display: 'grid', gap: resolve('space.1')}}>
            {indices(paths, `font.${role}.`, '.font-size').map((size) => (
              <div
                key={size}
                style={{
                  ...text(resolve, role, size),
                  fontFamily: resolve(role === 'code' ? 'font.family.mono' : 'font.family.sans'),
                  fontWeight: resolve(`font.${role}.weight.regular`),
                  textTransform: role === 'label' ? 'uppercase' : undefined,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {role} {size}: {SAMPLE}
              </div>
            ))}
          </div>
        ))}
      </Section>

      <Section title="Radii and space" resolve={resolve}>
        <div style={row}>
          {indices(paths, 'radius.').map((i) => (
            <span
              key={i}
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 48,
                height: 48,
                borderRadius: resolve(`radius.${i}`),
                background: surface('default', 'muted-bg'),
                border: border(surface('default', 'border')),
              }}
            >
              {i}
            </span>
          ))}
        </div>
        <div style={{display: 'grid', gap: '2px'}}>
          {indices(paths, 'space.').map((i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: resolve('space.2')}}>
              <span style={{width: 16, ...muted}}>{i}</span>
              <span
                style={{
                  height: 8,
                  width: resolve(`space.${i}`),
                  background: resolve('palette.accent.500'),
                }}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Elevation" resolve={resolve}>
        <div style={{...row, gap: resolve('space.4')}}>
          {indices(paths, 'elevation.').map((i) => (
            <span
              key={i}
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 72,
                height: 56,
                borderRadius: resolve('radius.3'),
                background: surface('default', 'bg'),
                boxShadow: resolve(`elevation.${i}`),
              }}
            >
              {i}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Focus ring and inputs" resolve={resolve}>
        <div style={{...row, alignItems: 'center', gap: resolve('space.3')}}>
          <span
            style={{
              padding: `${resolve('space.2')} ${resolve('space.3')}`,
              borderRadius: resolve('radius.2'),
              background: resolve('color.solid.primary.enabled.bg'),
              color: resolve('color.solid.primary.enabled.fg'),
              fontWeight: resolve('button.font-weight'),
              outline: `${resolve('focus-ring.width')} solid ${resolve('color.focus-ring')}`,
              outlineOffset: '2px',
            }}
          >
            Primary, focused
          </span>
          {['default', 'invalid'].map((mode) => (
            <span
              key={mode}
              style={{
                minWidth: 140,
                padding: `${resolve('space.2')} ${resolve('space.3')}`,
                borderRadius: resolve('radius.2'),
                border: border(resolve(`color.input.${mode}.enabled.border`)),
                background: resolve(`color.input.${mode}.enabled.bg`),
                color: resolve(`color.input.${mode}.enabled.placeholder`),
                boxShadow:
                  mode === 'default'
                    ? `inset 0 0 0 ${resolve('focus-ring.width')} ${resolve('color.focus-ring')}`
                    : undefined,
              }}
            >
              {mode === 'default' ? 'Focused input' : 'Invalid input'}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Component tokens" resolve={resolve}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: resolve('navbar.gap'),
            height: resolve('navbar.height'),
            padding: `0 ${resolve('navbar.padding')}`,
            boxSizing: 'border-box',
            borderBottom: border(surface('default', 'border')),
          }}
        >
          <span
            style={{
              width: 25,
              height: 25,
              borderRadius: resolve('radius.2'),
              background: resolve('brand.accent.base'),
            }}
          />
          Navbar (navbar.height)
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            height: resolve('pane-header.height'),
            padding: `0 ${resolve('pane-header.padding')}`,
            boxSizing: 'border-box',
            borderBottom: border(surface('default', 'border')),
            fontWeight: resolve('font.text.weight.semibold'),
          }}
        >
          Pane header (pane-header.height)
        </div>
      </Section>
    </div>
  )
}

/** Every theme token family, one panel per scheme. Uses no UI library, only inline styles. */
export function SwatchPanels({
  resolve = cssVar,
  schemes = DEFAULT_SCHEMES,
  tokenPaths,
}: SwatchPanelsProps) {
  return (
    <div
      style={{display: 'grid', gridTemplateColumns: `repeat(${schemes.length}, minmax(0, 1fr))`}}
    >
      {schemes.map((scheme) => (
        <Panel key={scheme} scheme={scheme} resolve={resolve} paths={tokenPaths} />
      ))}
    </div>
  )
}
