import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'

const API = ''

export function useAnalytics() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetch = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/api/analytics/all`)
      setData(res.data)
      setLastUpdated(new Date())
    } catch (err) {
      console.error('Analytics fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetch()
    const interval = setInterval(fetch, 2000)
    return () => clearInterval(interval)
  }, [fetch])

  return { data, loading, lastUpdated, refresh: fetch }
}
