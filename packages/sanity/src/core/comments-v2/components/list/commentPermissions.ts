import {type CommentDocument} from '../../types'

export function canEditComment(comment: CommentDocument, userId: string | null | undefined) {
  const authorId = comment._system?.createdBy
  return !!authorId && authorId === userId
}

/**
 * The API lets anyone delete a comment with no author, but only its author can edit it
 */
export function canDeleteComment(comment: CommentDocument, userId: string | null | undefined) {
  return !comment._system?.createdBy || canEditComment(comment, userId)
}
