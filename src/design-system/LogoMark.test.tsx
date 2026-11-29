import { act, render, screen } from '@testing-library/react'
import { settingsStore } from '@/features/settings/settingsStore'
import { LogoMark } from './LogoMark'

test('the logo is the table of the game, light on the Ivoire theme, dark otherwise', () => {
  act(() => settingsStore.setState({ theme: 'nuit' }))
  const { rerender } = render(<LogoMark size={40} label="Action ou Vérité" />)
  const img = screen.getByRole('img', { name: 'Action ou Vérité' })
  expect(img.getAttribute('src')).toMatch(/logo-dark/)
  act(() => settingsStore.setState({ theme: 'ivoire' }))
  rerender(<LogoMark size={40} label="Action ou Vérité" />)
  expect(screen.getByRole('img', { name: 'Action ou Vérité' }).getAttribute('src')).toMatch(
    /logo-light/,
  )
})

test('without a label, the logo is decorative', () => {
  const { container } = render(<LogoMark />)
  expect(container.querySelector('img')).toHaveAttribute('alt', '')
})
