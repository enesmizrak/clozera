import type { CollectionDto } from '@clozera/shared'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { getRouteApi } from '@tanstack/react-router'
import { libraryCollection, sentencesCollection } from '@/data/collections'

const collectionRoute = getRouteApi('/_app/dashboard/collections/$collectionId')

/** The live collection row, falling back to the loaded detail until the library has it. */
export function useCurrentCollection(): CollectionDto {
  const { collectionId } = collectionRoute.useParams()
  const { languagePair, detail } = collectionRoute.useLoaderData()
  const library = libraryCollection(languagePair)
  const { data } = useLiveQuery({
    query: q =>
      q
        .from({ collection: library })
        .where(({ collection }) => eq(collection.id, collectionId))
        .findOne(),
  })
  return data ?? detail
}

export function useCollectionSentences() {
  const { collectionId } = collectionRoute.useParams()
  const sentences = sentencesCollection(collectionId)
  const { data, isReady } = useLiveQuery({ query: q => q.from({ sentence: sentences }) })
  return { sentences: data, isReady }
}
