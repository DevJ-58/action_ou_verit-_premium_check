import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { RemovedScreen } from './RemovedScreen'

test('a player taken out by the host is told so, with a way home', () => {
  render(
    <MemoryRouter>
      <RemovedScreen />
    </MemoryRouter>,
  )
  expect(screen.getByRole('alert')).toHaveTextContent(/l’hôte t’a retiré de la partie/i)
  expect(screen.getByRole('link', { name: /accueil/i })).toHaveAttribute('href', '/')
})
