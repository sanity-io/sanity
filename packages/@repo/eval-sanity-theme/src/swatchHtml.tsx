import {renderToStaticMarkup} from 'react-dom/server'

import {GENERATED_NOTE, MONO_WEIGHTS} from './adapters/css.ts'
import {SwatchPanels} from './SwatchPanels.tsx'
import {type ResolvedTheme} from './tokens.ts'

/** The swatch as a static page, light and dark side by side. */
export function swatchHtml(theme: ResolvedTheme): string {
  const fonts = [
    '@fontsource-variable/inter/index.css',
    ...MONO_WEIGHTS.map((w) => `@fontsource/ibm-plex-mono/${w}.css`),
  ]
  const markup = renderToStaticMarkup(<SwatchPanels tokenPaths={theme.tokens.map((t) => t.path)} />)
  return `<!doctype html>
<!-- ${GENERATED_NOTE} Open it from this folder: it links the plain CSS adapter and the fonts by relative path. -->
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Sanity theme swatch</title>
${fonts.map((f) => `    <link rel="stylesheet" href="../../node_modules/${f}" />`).join('\n')}
    <link rel="stylesheet" href="../css/sanity-theme.css" />
    <style>
      body {
        margin: 0;
      }
    </style>
  </head>
  <body>
    ${markup}
  </body>
</html>
`
}
