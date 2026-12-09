import {
  createHighlighter,
  type Language,
  type RegisteredHighlighter,
  type ThemedToken,
} from '@pierre/highlights/core'

import {createVisionHighlightTheme} from '../util/codeDiffTheme'

export type HighlightedCodeLanguage =
  | 'bash'
  | 'groq'
  | 'javascript'
  | 'json'
  | 'jsx'
  | 'tsx'
  | 'typescript'

type GrammarGroup = 'groq' | 'json' | 'shellscript' | 'typescript'

const THEME = createVisionHighlightTheme()

const readyHighlighters = new Map<GrammarGroup, RegisteredHighlighter>()
const pendingHighlighters = new Map<GrammarGroup, Promise<RegisteredHighlighter>>()

function grammarGroupOf(language: HighlightedCodeLanguage): GrammarGroup {
  switch (language) {
    case 'groq':
      return 'groq'
    case 'json':
      return 'json'
    case 'bash':
      return 'shellscript'
    case 'javascript':
    case 'jsx':
    case 'tsx':
    case 'typescript':
      return 'typescript'
    default: {
      const _exhaustive: never = language
      return _exhaustive
    }
  }
}

async function importGrammar(group: GrammarGroup): Promise<Language> {
  switch (group) {
    case 'groq':
      return (await import('@pierre/highlights/langs/groq')).default
    case 'json':
      return (await import('@pierre/highlights/langs/json')).default
    case 'shellscript':
      return (await import('@pierre/highlights/langs/shellscript')).default
    case 'typescript':
      return (await import('@pierre/highlights/langs/typescript')).default
    default: {
      const _exhaustive: never = group
      return _exhaustive
    }
  }
}

function getHighlighterForGroup(group: GrammarGroup): Promise<RegisteredHighlighter> {
  const ready = readyHighlighters.get(group)
  if (ready) return Promise.resolve(ready)

  const pending = pendingHighlighters.get(group)
  if (pending) return pending

  const promise = importGrammar(group)
    .then((grammar) => createHighlighter({langs: [grammar], themes: [THEME]}))
    .then((highlighter) => {
      readyHighlighters.set(group, highlighter)
      pendingHighlighters.delete(group)
      return highlighter
    })
    .catch((error: unknown) => {
      pendingHighlighters.delete(group)
      throw error
    })

  pendingHighlighters.set(group, promise)
  return promise
}

function tokenize(
  highlighter: RegisteredHighlighter,
  code: string,
  language: HighlightedCodeLanguage,
): ThemedToken[][] {
  return highlighter.codeToTokens(code, {lang: language, theme: THEME.name}).tokens
}

export interface CodeHighlighter {
  highlight: (code: string, language: HighlightedCodeLanguage) => Promise<ThemedToken[][]>
  highlightSync: (code: string, language: HighlightedCodeLanguage) => ThemedToken[][] | null
}

const codeHighlighter: CodeHighlighter = {
  async highlight(code, language) {
    const highlighter = await getHighlighterForGroup(grammarGroupOf(language))
    return tokenize(highlighter, code, language)
  },
  highlightSync(code, language) {
    const highlighter = readyHighlighters.get(grammarGroupOf(language))
    return highlighter ? tokenize(highlighter, code, language) : null
  },
}

export default codeHighlighter
