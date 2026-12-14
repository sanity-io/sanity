/** Installed before studio scripts: counts every way CSS reaches the document. */
export function installStyleCensus(): void {
  const census = {
    styleElements: 0,
    styleTextBytes: 0,
    styleTextUpdates: 0,
    linkStylesheets: 0,
    insertRuleCalls: 0,
    insertRuleBytes: 0,
    replaceCalls: 0,
    replaceBytes: 0,
  }
  ;(window as unknown as {__uiEvalStyleCensus: typeof census}).__uiEvalStyleCensus = census

  const insertRule = CSSStyleSheet.prototype.insertRule
  CSSStyleSheet.prototype.insertRule = function patchedInsertRule(rule: string, index?: number) {
    census.insertRuleCalls++
    census.insertRuleBytes += rule.length
    return insertRule.call(this, rule, index)
  }
  const replaceSync = CSSStyleSheet.prototype.replaceSync
  CSSStyleSheet.prototype.replaceSync = function patchedReplaceSync(text: string) {
    census.replaceCalls++
    census.replaceBytes += text.length
    return replaceSync.call(this, text)
  }
  const replace = CSSStyleSheet.prototype.replace
  CSSStyleSheet.prototype.replace = function patchedReplace(text: string) {
    census.replaceCalls++
    census.replaceBytes += text.length
    return replace.call(this, text)
  }

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'characterData') {
        if (mutation.target.parentElement?.tagName === 'STYLE') {
          census.styleTextUpdates++
          census.styleTextBytes += (mutation.target.nodeValue ?? '').length
        }
        continue
      }
      for (const node of mutation.addedNodes) {
        if (node instanceof HTMLStyleElement) {
          census.styleElements++
          census.styleTextBytes += (node.textContent ?? '').length
        } else if (node instanceof HTMLLinkElement && node.rel === 'stylesheet') {
          census.linkStylesheets++
        } else if (
          node.nodeType === Node.TEXT_NODE &&
          mutation.target instanceof HTMLStyleElement
        ) {
          census.styleTextUpdates++
          census.styleTextBytes += (node.nodeValue ?? '').length
        }
      }
    }
  })
  observer.observe(document, {childList: true, subtree: true, characterData: true})
}

export interface StyleCensus {
  styleElements: number
  styleTextBytes: number
  styleTextUpdates: number
  linkStylesheets: number
  insertRuleCalls: number
  insertRuleBytes: number
  replaceCalls: number
  replaceBytes: number
  /** Rules readable through `document.styleSheets` (cross-origin sheets are skipped). */
  readableRules: number
  styleSheets: number
}

export function readStyleCensus(): StyleCensus {
  const census = (
    window as unknown as {__uiEvalStyleCensus: Omit<StyleCensus, 'readableRules' | 'styleSheets'>}
  ).__uiEvalStyleCensus
  let readableRules = 0
  for (const sheet of document.styleSheets) {
    try {
      readableRules += sheet.cssRules.length
    } catch {
      // Cross-origin
    }
  }
  for (const sheet of document.adoptedStyleSheets) readableRules += sheet.cssRules.length
  return {
    ...census,
    readableRules,
    styleSheets: document.styleSheets.length + document.adoptedStyleSheets.length,
  }
}
