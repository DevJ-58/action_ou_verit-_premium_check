import { render } from '@testing-library/react'
import { HomeTable } from './HomeTable'

test('the bottle turns around the centre of the table on every browser', () => {
  const { container } = render(<HomeTable />)
  const spinner = container.querySelector<HTMLElement>('[data-bottle]')!
  // An HTML box (not the SVG itself: Safari turns SVG elements around another point),
  // centred with percentages (container units are missing on older iPhones).
  expect(spinner.tagName).toBe('DIV')
  expect(spinner.style.transformOrigin).toBe('50% 50%')
  expect(spinner.className).toMatch(/inset-\[22%\]/)
  expect(container.innerHTML).not.toMatch(/cqw/)
})
