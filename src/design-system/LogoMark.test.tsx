import { render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { LogoMark } from './LogoMark'

test('the logo is the A of Action on the V of Vérité, coloured by the theme', () => {
  render(<LogoMark size={40} label="Action ou Vérité" />)
  const logo = screen.getByRole('img', { name: 'Action ou Vérité' })
  expect(logo.tagName.toLowerCase()).toBe('svg')
  const fills = [...logo.querySelectorAll('path')].map((p) => p.getAttribute('fill'))
  expect(fills).toEqual(['var(--logo-a)', 'var(--logo-a)', 'var(--logo-v)'])
})

test('without a label, the logo is decorative', () => {
  const { container } = render(<LogoMark />)
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
})

test('every theme gives the logo its two colours', () => {
  const css = readFileSync('src/design-system/tokens.css', 'utf8')
  for (const theme of ['nuit', 'ivoire', 'terre', 'kente', 'indigo']) {
    const block = css.split(`[data-theme='${theme}'] {`)[1]!.split('}')[0]!
    expect(block, theme).toMatch(/--logo-a:\s*#[0-9a-f]{6}/)
    expect(block, theme).toMatch(/--logo-v:\s*#[0-9a-f]{6}/)
  }
})
