const useVercelProxy = window.location.hostname.endsWith('.vercel.app')
const directApiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')
const apiUrl = useVercelProxy ? '/api' : directApiUrl.replace(/\/+$/, '')

export const liveApiConfigured = Boolean(apiUrl)

export async function checkHealth(signal) {
  try {
    await fetch(`${apiUrl}/health`, {
      cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(75_000)]),
    })
  } catch {
    // Background checks should not interrupt an assessment.
  }
}

export async function predictCustomer(customer, signal) {
  const response = await fetch(`${apiUrl}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(customer),
    signal,
  })

  if (response.status === 422) {
    throw new Error('Check the purchase details and try again.')
  }
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Try again in a moment.')
  }

  const result = await response.json()
  if (!Number.isInteger(result.cluster) || typeof result.segment !== 'string') {
    throw new Error('Try again in a moment.')
  }
  return result
}
