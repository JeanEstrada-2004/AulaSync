import { render, screen } from '@testing-library/react'
import Report from '../Report'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

vi.mock('@services/api', () => ({
  apiFetch: async () => ({ ok: true, json: async () => ({ pct_completed: 0.5, avg_score: 15.2, total_time: 100 }) })
}))

test('renderiza métricas básicas', () => {
  const qc = new QueryClient()
  render(
    <QueryClientProvider client={qc}>
      <Report />
    </QueryClientProvider>
  )
  expect(screen.getByText(/Promedio/)).toBeInTheDocument()
  expect(screen.getByText(/% Completado/)).toBeInTheDocument()
})
