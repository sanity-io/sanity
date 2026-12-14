import {useCallback} from 'react'
import {useToast} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

/**
 * Copies text to the clipboard and confirms with a toast titled `successTitle`; without one, the
 * control that copied confirms it instead. A failed copy is always reported in a toast. Falls back to a hidden textarea and
 * `execCommand` where the async clipboard API is unavailable (insecure contexts, some webviews).
 * Resolves whether the text was copied.
 */
export function useCopyToClipboard(): (text: string, successTitle?: string) => Promise<boolean> {
  const toast = useToast()

  return useCallback(
    async (text: string, successTitle?: string) => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text)
        } else {
          copyWithTextarea(text)
        }
        if (successTitle) toast.push({closable: true, status: 'success', title: successTitle})
        return true
      } catch (err) {
        toast.push({
          closable: true,
          status: 'error',
          title: err instanceof Error ? err.message : String(err),
        })
        return false
      }
    },
    [toast],
  )
}

function copyWithTextarea(text: string): void {
  // `select()` focuses the textarea, and removing the focused element drops focus on the
  // document, so the control that triggered the copy gets it back afterwards
  const previouslyFocused = document.activeElement
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  let copied = false
  try {
    // oxlint-disable-next-line no-deprecated -- fallback for environments without navigator.clipboard
    copied = document.execCommand('copy')
  } finally {
    textarea.remove()
    if (
      previouslyFocused instanceof HTMLElement &&
      previouslyFocused !== document.body &&
      previouslyFocused.isConnected
    ) {
      previouslyFocused.focus({preventScroll: true})
    }
  }
  if (!copied) {
    throw new Error('Copying to the clipboard is not allowed here')
  }
}
