import type { CollectionDto } from '@clozera/shared'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vite-plus/test'
import { PRACTICE_MODES } from '@/lib/practice-session'
import { PracticeDialog } from './practice-dialog'

const navigate = vi.hoisted(() => vi.fn<(options: unknown) => void>())
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }))

it('starts practice with the mode and session size selected in the dialog', async () => {
  const user = userEvent.setup()
  const collection = { id: 'verbs', name: 'Verbs', sentenceCount: 30 } as CollectionDto
  // jsdom hides popovers but does not implement showPopover().
  render(
    <>
      <style>{'[popover][data-open] { display: block }'}</style>
      <PracticeDialog collection={collection} onClose={vi.fn<() => void>()} />
    </>
  )

  await user.click(await screen.findByRole('radio', { name: 'Flashcards' }))
  await user.click(screen.getByLabelText('Sentences per session'))
  await user.click(await screen.findByRole('option', { name: '5' }))
  await user.click(screen.getByRole('button', { name: 'Start session' }))

  expect(navigate).toHaveBeenCalledWith({
    to: '/dashboard/collections/$collectionId/practice',
    params: { collectionId: 'verbs' },
    search: { mode: PRACTICE_MODES.flashcard, limit: 5 },
  })
})
