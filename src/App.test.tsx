import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('Lantern Social site', () => {
  it('renders hero and all nine case cards', () => {
    render(<App />)
    expect(screen.getByTestId('app-shell')).toBeInTheDocument()
    expect(screen.getByTestId('hero-title')).toHaveTextContent('We turn attention into revenue.')
    expect(screen.getByTestId('work-count')).toHaveTextContent('Showing 9 of 9')
    expect(screen.getAllByTestId(/^work-card-/)).toHaveLength(9)
  })

  it('quarterly toggle recomputes Growth to $2,465 with billed note', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByTestId('price-value-growth')).toHaveTextContent('$2,900')
    await user.click(screen.getByTestId('billing-toggle-quarterly'))
    // price tweens over ~450ms; wait for it to land exactly
    await waitFor(() => expect(screen.getByTestId('price-value-growth')).toHaveTextContent('$2,465'))
    expect(screen.getByTestId('price-note-growth')).toHaveTextContent('$7,395 billed quarterly')
    expect(screen.getByTestId('price-value-starter')).toHaveTextContent('$1,233')
  })

  it('category filter narrows the grid and updates the count', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByTestId('work-filter-tech'))
    expect(screen.getByTestId('work-count')).toHaveTextContent('Showing 2 of 9')
    const grid = screen.getByTestId('work-grid')
    expect(within(grid).getAllByTestId(/^work-card-/)).toHaveLength(2)
  })
})
