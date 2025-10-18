import axios, { AxiosInstance } from 'axios'
import { getRuntimeConfig } from '@/runtimeConfig'

let api: AxiosInstance | null = null

function getApiInstance(): AxiosInstance {
  if (api) return api
  const cfg = getRuntimeConfig()
  const base = (cfg && cfg.API_BASE_URL) || '/api'
  api = axios.create({ baseURL: base, timeout: 30000 })
  return api
}

export const marketAPI = {
  async getMarketOverview() {
    const fn = () => getApiInstance().get('/market-overview')
    const res = await retryWithBackoff(fn)
    return res.data
  },
  async getHistory(symbol: string, period = '1mo', interval = '1d') {
    const fn = () => getApiInstance().get(`/history/${symbol}`, { params: { period, interval } })
    const res = await retryWithBackoff(fn)
    return res.data
  },
}

export default getApiInstance

// Simple exponential backoff retry helper for idempotent GET requests
async function retryWithBackoff<T>(fn: () => Promise<T>, attempts = 3, delayMs = 300) {
  let lastErr: any
  for (let i = 0; i < attempts; i++) {
    try {
      const result = await fn()
      return result
    } catch (err) {
      lastErr = err
      const wait = delayMs * Math.pow(2, i)
      // small sleep
      await new Promise((r) => setTimeout(r, wait))
    }
  }
  throw lastErr
}
