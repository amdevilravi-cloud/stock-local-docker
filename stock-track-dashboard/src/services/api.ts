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
  async getIndicators(symbol: string, period = '3mo', interval = '1d') {
    const fn = () => getApiInstance().get(`/indicators/${symbol}`, { params: { period, interval } })
    const res = await retryWithBackoff(fn)
    return res.data
  },
  async getSignals(symbol: string) {
    const fn = () => getApiInstance().get(`/signals/${symbol}`)
    const res = await retryWithBackoff(fn)
    return res.data
  },
}

export const lstmAPI = {
  async trainModel(data: {
    tickers: string[]
    start_date: string
    end_date: string
    window?: number
    epochs?: number
    batch_size?: number
  }) {
    const fn = () => getApiInstance().post('/lstm/train', data)
    const res = await retryWithBackoff(fn)
    return res.data
  },
  async predict(data: {
    tickers: string[]
    horizon?: number
    window?: number
  }) {
    const fn = () => getApiInstance().post('/lstm/predict', data)
    const res = await retryWithBackoff(fn)
    return res.data
  },
  async backtest(data: {
    tickers: string[]
    start_date: string
    end_date: string
    initial_cash?: number
    threshold?: number
    window?: number
  }) {
    const fn = () => getApiInstance().post('/lstm/backtest', data)
    const res = await retryWithBackoff(fn)
    return res.data
  },
  async healthCheck() {
    const fn = () => getApiInstance().get('/lstm/health')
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
