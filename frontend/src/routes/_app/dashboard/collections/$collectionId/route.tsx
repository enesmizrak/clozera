import { Outlet, createFileRoute, notFound } from '@tanstack/react-router'
import { collectionQuery, libraryCollection, sentencesCollection } from '@/data/collections'
import { ApiError } from '@/lib/api'

/** Loads one collection and its sentences into TanStack DB for the detail and practice pages. */
export const Route = createFileRoute('/_app/dashboard/collections/$collectionId')({
  codeSplitGroupings: [['loader']],
  loader: async ({ context, params }) => {
    const detail = await context.queryClient
      .ensureQueryData(collectionQuery(params.collectionId))
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 404) throw notFound()
        throw error
      })
    const languagePair = detail.languagePair?.slug ?? context.user.selectedLanguagePair?.slug ?? ''
    await Promise.all([
      libraryCollection(languagePair).preload(),
      sentencesCollection(params.collectionId).preload(),
    ])
    return { languagePair, detail }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.detail.name ?? 'Collection'} · Clozera` }] }),
  component: Outlet,
})
