import type { SentenceDto } from '@clozera/shared'
import { z } from 'zod/mini'

export const DEFAULT_SESSION_LIMIT = 10
const DEFAULT_CHOICE_COUNT = 4

export const SESSION_LIMIT_OPTIONS = [5, 10, 20] as const

export const PRACTICE_MODES = {
  typed: 'typed',
  choice: 'choice',
  flashcard: 'flashcard',
} as const

export const practiceModeSchema = z.catch(z.enum(PRACTICE_MODES), PRACTICE_MODES.typed)
export type PracticeMode = z.infer<typeof practiceModeSchema>

const numericLimit = z.pipe(z.union([z.string(), z.number()]), z.transform(Number))
export const sessionLimitSchema = z.catch(
  z.pipe(numericLimit, z.literal(SESSION_LIMIT_OPTIONS)),
  DEFAULT_SESSION_LIMIT
)

type Random = () => number

export function normalizedAnswer(value: string | null | undefined): string {
  return (value ?? '').trim().toLocaleLowerCase()
}

export function answerMatchesSentence(
  sentence: Pick<SentenceDto, 'cloze' | 'alternativeAnswers'> | undefined,
  answer: string
): boolean {
  const normalized = normalizedAnswer(answer)
  const accepted = [sentence?.cloze, ...(sentence?.alternativeAnswers ?? [])].map(normalizedAnswer)
  return Boolean(normalized && accepted.includes(normalized))
}

export function shuffledItems<T>(items: readonly T[] = [], random: Random = Math.random): T[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex] as T, shuffled[index] as T]
  }
  return shuffled
}

export function sessionSentencesFromCollection<T>(
  sentences: readonly T[] = [],
  limit = DEFAULT_SESSION_LIMIT,
  random: Random = Math.random
): T[] {
  return shuffledItems(sentences, random).slice(0, limit)
}

export interface ChoiceSlot {
  id: string
  label: string
  disabled: boolean
  isCorrect: boolean
}

export function choiceSlotsForSentence(
  sentence:
    | (Pick<SentenceDto, 'cloze' | 'multipleChoiceOptions'> &
        Partial<Pick<SentenceDto, 'alternativeAnswers'>>)
    | undefined,
  choiceCount = DEFAULT_CHOICE_COUNT,
  random: Random = Math.random
): ChoiceSlot[] {
  const correctAnswer = String(sentence?.cloze ?? '').trim()
  const accepted = new Set([correctAnswer, ...(sentence?.alternativeAnswers ?? [])].map(normalizedAnswer))
  const uniqueOptions = new Set((sentence?.multipleChoiceOptions ?? []).map(option => option.trim()))
  const distractors = shuffledItems(
    [...uniqueOptions].filter(option => option && !accepted.has(normalizedAnswer(option))),
    random
  ).slice(0, Math.max(choiceCount - 1, 0))
  const activeOptions = shuffledItems([correctAnswer, ...distractors].filter(Boolean), random)
  const emptyOptions = Array.from({ length: Math.max(choiceCount - activeOptions.length, 0) }, () => '')

  return [...activeOptions, ...emptyOptions].map((label, index) => ({
    id: label ? `choice-${index}-${normalizedAnswer(label)}` : `empty-${index}`,
    label,
    disabled: !label,
    isCorrect: normalizedAnswer(label) === normalizedAnswer(correctAnswer),
  }))
}
