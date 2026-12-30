import {describe, expect, it} from 'vitest'

import {archiveArticle} from '../capabilities/archiveArticle'
import {publishArticle} from '../capabilities/publishArticle'
import {requestReview} from '../capabilities/requestReview'
import {setLegalNote} from '../capabilities/setLegalNote'
import {
  createArticle,
  createPublishedArticle,
  createServices,
  createTarget,
} from './createRunContext'

describe('request_review', () => {
  it('is offered for a draft and a release version, but not for a published article', () => {
    const check = (document: ReturnType<typeof createTarget>) =>
      requestReview.check?.({input: {}, document, currentUser: null})
    const version = createArticle({}, 'versions.summer.webmcp-poc-article')

    expect(check(createTarget({draft: createArticle()}))).toEqual({available: true})
    expect(check({...createTarget(), version: 'summer', current: version})).toEqual({
      available: true,
    })
    expect(check(createTarget({published: createPublishedArticle()}))).toMatchObject({
      code: 'NO_DRAFT',
    })
    expect(check(createTarget())).toMatchObject({code: 'NO_DRAFT'})
  })

  it('sets the read-only status, the reviewer and the note', async () => {
    const document = createTarget({draft: createArticle()})
    const input = {reviewer: 'sam', note: 'Check the figures'}

    expect(await requestReview.run({input, document}, createServices())).toEqual({
      reviewStatus: 'requested',
      reviewer: 'sam',
      revision: 'revision-2',
    })
    expect(document.edit).toHaveBeenCalledExactlyOnceWith(
      [
        {set: {reviewStatus: 'requested', reviewer: 'sam'}},
        {set: {reviewNote: 'Check the figures'}},
      ],
      {ignoreReadOnly: true},
    )
  })

  it('removes the note of an earlier request', async () => {
    const document = createTarget({draft: createArticle({reviewNote: 'Old'})})
    await requestReview.run({input: {reviewer: 'sam'}, document}, createServices())
    expect(document.edit.mock.calls[0][0]).toContainEqual({unset: ['reviewNote']})
  })
})

describe('archive_article', () => {
  const document = createTarget({draft: createArticle()})

  it('needs a reason from agents only', () => {
    const agent = archiveArticle.surfaces?.agent || undefined
    const withoutReason = {input: {reason: ' '}, document, currentUser: null}

    expect(archiveArticle.check?.(withoutReason)).toEqual({available: true})
    expect(agent?.check?.(withoutReason)).toMatchObject({code: 'REASON_REQUIRED'})
    expect(agent?.check?.({...withoutReason, input: {reason: 'Outdated'}})).toEqual({
      available: true,
    })
  })

  it('refuses an article that is missing or already archived', () => {
    const check = (target: ReturnType<typeof createTarget>) =>
      archiveArticle.check?.({input: {}, document: target, currentUser: null})

    expect(check(createTarget())).toMatchObject({code: 'NOT_FOUND'})
    expect(check(createTarget({draft: createArticle({archived: true})}))).toMatchObject({
      code: 'ALREADY_ARCHIVED',
    })
  })

  it('archives without a reason', async () => {
    await archiveArticle.run({input: {}, document}, createServices())
    expect(document.edit).toHaveBeenCalledExactlyOnceWith(
      [{set: {archived: true}}, {unset: ['archiveReason']}],
      {ignoreReadOnly: true},
    )
  })
})

describe('set_legal_note', () => {
  it('leaves the read-only rule of the form in place', async () => {
    const document = createTarget({draft: createArticle({reviewStatus: 'requested'})})
    await setLegalNote.run({input: {note: ' Not advice '}, document}, createServices())
    expect(document.edit).toHaveBeenCalledExactlyOnceWith([{set: {legalNote: 'Not advice'}}])
  })
})

describe('publish_article', () => {
  const draft = createArticle({title: 'Launch', legalNote: 'Not advice'})

  it('is offered for a draft with a legal note only', () => {
    const check = (document: ReturnType<typeof createTarget>) =>
      publishArticle.check?.({input: {}, document, currentUser: null})

    expect(check(createTarget({draft}))).toEqual({available: true})
    expect(check({...createTarget({draft}), version: 'summer'})).toMatchObject({code: 'NO_DRAFT'})
    expect(check(createTarget({published: draft}))).toMatchObject({code: 'NO_DRAFT'})
    expect(check(createTarget({draft: createArticle()}))).toMatchObject({
      code: 'LEGAL_NOTE_MISSING',
    })
  })

  it('publishes a title that is not in use', async () => {
    const document = createTarget({draft})

    expect(await publishArticle.run({input: {}, document}, createServices())).toEqual({
      revision: 'revision-3',
    })
  })

  it('refuses a title that another published article has', async () => {
    const document = createTarget({draft})
    const services = createServices('webmcp-poc-other')

    await expect(publishArticle.run({input: {}, document}, services)).rejects.toMatchObject({
      code: 'DUPLICATE_TITLE',
      status: 'blocked',
    })
    expect(document.publish).not.toHaveBeenCalled()
  })
})
