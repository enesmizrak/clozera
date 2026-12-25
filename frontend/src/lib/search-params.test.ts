import { describe, expect, it } from 'vite-plus/test'
import { checkEmailSearchSchema, dashboardSearchSchema, practiceSearchSchema } from './search-params'

describe('checkEmailSearchSchema', () => {
  it('keeps only the requested strings and leaves missing parameters optional', () => {
    expect(checkEmailSearchSchema.parse({ email: 'learner@example.com', extra: 'ignored' })).toStrictEqual({
      email: 'learner@example.com',
    })
    expect(checkEmailSearchSchema.parse({ redirect: '/dashboard?q=verbs' })).toStrictEqual({
      redirect: '/dashboard?q=verbs',
    })
    expect(checkEmailSearchSchema.parse({})).toStrictEqual({})
  })

  it('clears non-string values, including repeated parameters, without dropping valid ones', () => {
    for (const redirect of [null, 42, true, ['/a', '/b'], { to: '/dashboard' }]) {
      expect(checkEmailSearchSchema.parse({ email: 'learner@example.com', redirect })).toStrictEqual({
        email: 'learner@example.com',
        redirect: undefined,
      })
    }
  })
})

describe('dashboardSearchSchema', () => {
  it('keeps valid filters and discards malformed fields independently', () => {
    expect(dashboardSearchSchema.parse({ tab: 'collections', q: true })).toStrictEqual({
      tab: 'collections',
      q: undefined,
    })
    expect(dashboardSearchSchema.parse({ tab: 'unknown', q: 'verbs' })).toStrictEqual({
      tab: undefined,
      q: 'verbs',
    })
  })
})

describe('practiceSearchSchema', () => {
  it('defaults missing options and accepts numeric strings', () => {
    expect(practiceSearchSchema.parse({})).toEqual({ mode: 'typed', limit: 10 })
    expect(practiceSearchSchema.parse({ mode: 'choice', limit: '20' })).toEqual({ mode: 'choice', limit: 20 })
  })

  it('falls back per field without coercing arrays to numbers', () => {
    expect(practiceSearchSchema.parse({ mode: 'flashcard', limit: [5] })).toEqual({
      mode: 'flashcard',
      limit: 10,
    })
    expect(practiceSearchSchema.parse({ mode: 'unknown', limit: 5 })).toEqual({ mode: 'typed', limit: 5 })
  })
})
