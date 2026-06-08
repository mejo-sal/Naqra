/**
 * useHRData.js — Custom hooks for HR data fetching
 *
 * NOTE: Most data is now managed by HRContext (HRContext.jsx).
 * This file keeps the generic useFetch pattern for any remaining
 * standalone fetch needs and future extension.
 */
import { useState, useEffect } from 'react'

/*
 * Generic fetch hook.
 * Returns: { data, loading, error, refetch }
 *
 * To switch from mock → real API:
 *   Just change the fetchFn passed to useFetch.
 */
export function useFetch(fetchFn, deps = []) {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchFn()
      setData(result)
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(); }, deps) // eslint-disable-line react-hooks/exhaustive-deps

  return { data, loading, error, refetch: load }
}