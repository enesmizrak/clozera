import { describe, expect, it } from 'vite-plus/test'
import {
  answerMatchesSentence,
  choiceSlotsForSentence,
  practiceModeSchema,
  sessionLimitSchema,
  sessionSentencesFromCollection,
} from './practice-session'

describe('practice session', () => {
  it('normalizes mode values', () => {
    expect(practiceModeSchema.parse('choice')).toBe('choice')
    expect(practiceModeSchema.parse('flashcard')).toBe('flashcard')
    expect(practiceModeSchema.parse('anything-else')).toBe('typed')
  })

  it('matches typed answers against the cloze and alternatives', () => {
    const sentence = { cloze: 'bald', alternativeAnswers: ['soon'] }
    expect(answerMatchesSentence(sentence, ' Bald ')).toBe(true)
    expect(answerMatchesSentence(sentence, 'SOON')).toBe(true)
    expect(answerMatchesSentence(sentence, 'later')).toBe(false)
    expect(answerMatchesSentence(sentence, '   ')).toBe(false)
  })

  it('samples up to the session limit', () => {
    const sentences = Array.from({ length: 12 }, (_, index) => ({ id: index }))
    expect(sessionSentencesFromCollection(sentences, 10, () => 0.5)).toHaveLength(10)
  })

  it('builds four multiple choice slots with random distractors', () => {
    const slots = choiceSlotsForSentence(
      { cloze: 'bald', multipleChoiceOptions: ['morgen', 'gleich', 'spater', 'sofort', 'bald'] },
      4,
      () => 0.99
    )
    expect(slots).toHaveLength(4)
    expect(slots.filter(slot => !slot.disabled)).toHaveLength(4)
    expect(slots.some(slot => slot.label === 'bald' && slot.isCorrect)).toBe(true)
    expect(slots.filter(slot => slot.label && slot.label !== 'bald')).toHaveLength(3)
  })

  it('fills missing multiple choice options with disabled slots', () => {
    const slots = choiceSlotsForSentence({ cloze: 'bald', multipleChoiceOptions: [] }, 4, () => 0.5)
    expect(slots.filter(slot => slot.disabled)).toHaveLength(3)
    expect(slots.filter(slot => !slot.disabled)).toEqual([
      expect.objectContaining({ label: 'bald', isCorrect: true }),
    ])
  })

  it('does not offer accepted alternative answers as distractors', () => {
    const slots = choiceSlotsForSentence(
      {
        cloze: 'reise',
        alternativeAnswers: ['Fahre'],
        multipleChoiceOptions: ['fahre', 'koche', 'schlafe', 'lese'],
      },
      4,
      () => 0.5
    )
    expect(slots.some(slot => slot.label.trim().toLocaleLowerCase() === 'fahre')).toBe(false)
    expect(slots.filter(slot => slot.isCorrect)).toHaveLength(1)
    expect(slots.filter(slot => !slot.disabled)).toHaveLength(4)
  })

  it('accepts supported round sizes and falls back for invalid URL values', () => {
    expect(sessionLimitSchema.parse('5')).toBe(5)
    expect(sessionLimitSchema.parse('20')).toBe(20)
    for (const value of [null, '', 'NaN', '-1', '999', 'Infinity', [5], { toString: '5' }])
      expect(sessionLimitSchema.parse(value)).toBe(10)
  })
})
