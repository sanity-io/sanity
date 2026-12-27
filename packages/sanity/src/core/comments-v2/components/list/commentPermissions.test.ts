import {describe, expect, test} from 'vitest'

import {type CommentDocument} from '../../types'
import {canDeleteComment, canEditComment} from './commentPermissions'

function commentBy(createdBy: string): CommentDocument {
  return {_system: {createdBy}} as CommentDocument
}

const authorless = {} as CommentDocument

describe('canEditComment', () => {
  test('lets the author edit', () => {
    expect(canEditComment(commentBy('user-1'), 'user-1')).toBe(true)
  })

  test('does not let another user edit', () => {
    expect(canEditComment(commentBy('user-1'), 'user-2')).toBe(false)
  })

  test('lets nobody edit a comment with no author', () => {
    expect(canEditComment(authorless, 'user-1')).toBe(false)
  })

  test('does not match a missing author against a user with no sanityUserId', () => {
    expect(canEditComment(authorless, undefined)).toBe(false)
    expect(canEditComment({_system: {}} as CommentDocument, undefined)).toBe(false)
  })
})

describe('canDeleteComment', () => {
  test('lets the author delete', () => {
    expect(canDeleteComment(commentBy('user-1'), 'user-1')).toBe(true)
  })

  test('does not let another user delete an authored comment', () => {
    expect(canDeleteComment(commentBy('user-1'), 'user-2')).toBe(false)
  })

  test('lets anyone delete a comment with no author', () => {
    expect(canDeleteComment(authorless, 'user-2')).toBe(true)
    expect(canDeleteComment(authorless, undefined)).toBe(true)
  })
})
