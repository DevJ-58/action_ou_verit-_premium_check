import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LeaveGuard } from './LeaveGuard'

const back = () =>
  new Promise<void>((resolve) => {
    window.addEventListener('popstate', () => setTimeout(resolve, 0), { once: true })
    history.back()
  })

test('in a room, the back button asks before leaving; « Continuer » keeps playing', async () => {
  const onLeave = vi.fn()
  render(<LeaveGuard onLeave={onLeave} />)
  await back()
  const ask = await screen.findByRole('dialog', { name: /quitter la partie/i })
  await userEvent.click(screen.getByRole('button', { name: /continuer/i }))
  expect(onLeave).not.toHaveBeenCalled()
  await waitFor(() => expect(ask).not.toBeInTheDocument())
  // Asked again at the next back.
  await back()
  expect(await screen.findByRole('dialog', { name: /quitter la partie/i })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: /^quitter la partie$/i }))
  expect(onLeave).toHaveBeenCalledOnce()
})
