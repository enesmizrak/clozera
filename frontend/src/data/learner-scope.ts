import type { LibraryCollection, SentencesCollection } from './collections'
import { getQueryClient } from './query-client'

// Session changes must clear existing collections without loading TanStack DB on unrelated routes.
export const libraries = new Map<string, LibraryCollection>()
export const sentenceLists = new Map<string, SentencesCollection>()

let loadedFor: string | null = null

/** Drops learner data loaded for someone else, e.g. after a different learner signs in on this tab. */
export async function ensureLearnerScope(userId: string): Promise<void> {
  if (loadedFor !== null && loadedFor !== userId) await resetLearnerData()
  loadedFor = userId
}

/** Learner data must not survive a sign-out: drop every collection and cached query. */
export async function resetLearnerData(): Promise<void> {
  loadedFor = null
  const collections = [...libraries.values(), ...sentenceLists.values()]
  libraries.clear()
  sentenceLists.clear()
  await Promise.all(collections.map(collection => collection.cleanup({ dependents: true })))
  // Keep the (now signed-out) session entry; drop everything learner-specific.
  getQueryClient().removeQueries({ predicate: query => query.queryKey[0] !== 'session' })
}
