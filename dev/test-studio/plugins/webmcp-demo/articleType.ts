import {type SanityDocument} from 'sanity'

export const ARTICLE_TYPE = 'webmcpArticle'

/** The legal note is locked during a review, in the form and for agents. */
export const isInReview = (article: Partial<SanityDocument> | null | undefined): boolean =>
  article?.reviewStatus === 'requested'
