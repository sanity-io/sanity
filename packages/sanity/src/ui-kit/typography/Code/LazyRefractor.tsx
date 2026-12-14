import {hasLanguage, Refractor} from 'react-refractor'

interface LazyRefractorProps {
  language: string
  value: string
}

/**
 * Loaded on demand by `Code`, so `react-refractor` stays out of the chunks that render before the
 * first code block.
 */
export default function LazyRefractor({language, value}: LazyRefractorProps) {
  if (!hasLanguage(language)) {
    return <code>{value}</code>
  }

  return <Refractor inline language={language} value={value} />
}
