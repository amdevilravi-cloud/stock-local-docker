import React, { useEffect, useRef, useState } from 'react'
import { Paper, Typography, Button } from '@mui/material'
import { createChart, IChartApi, ISeriesApi } from 'lightweight-charts'
import { marketAPI } from '@/services/api'

interface PriceChartProps {
  symbol?: string
  period?: string
  height?: number
}

type CacheEntry = { ts: number; data: any[] }
const cache: Record<string, CacheEntry> = {}
const TTL = 60 * 1000 // 60 seconds

const PriceChart: React.FC<PriceChartProps> = ({ symbol = 'AAPL', period = '1mo', height = 300 }) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadCounter, setReloadCounter] = useState(0)

  useEffect(() => {
    if (!containerRef.current) return
    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height,
      layout: { background: { color: 'transparent' }, textColor: '#D9D9D9' },
      timeScale: { timeVisible: true },
    })
    const area = chart.addAreaSeries({ topColor: 'rgba(0,150,136,0.4)', bottomColor: 'rgba(0,150,136,0)', lineColor: 'rgba(0,150,136,1)', lineWidth: 2 })
    chartRef.current = chart
    seriesRef.current = area

    const handleResize = () => chart.applyOptions({ width: containerRef.current?.clientWidth || 600 })
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
    }
  }, [height])

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      setError(null)
      const key = `${symbol}_${period}`
      const now = Date.now()
      // attempt to load from in-memory cache
      if (cache[key] && now - cache[key].ts < TTL) {
        const cached = cache[key].data
        const mapped = cached.map((d: any) => ({ time: Math.floor(d.timestamp / 1000), value: d.close }))
        seriesRef.current?.setData(mapped as any)
        setLoading(false)
        return
      }

      // try sessionStorage fallback
      try {
        const raw = sessionStorage.getItem(`price_cache_${key}`)
        if (raw) {
          const parsed: CacheEntry = JSON.parse(raw)
          if (now - parsed.ts < TTL) {
            cache[key] = parsed
            const mapped = parsed.data.map((d: any) => ({ time: Math.floor(d.timestamp / 1000), value: d.close }))
            seriesRef.current?.setData(mapped as any)
            setLoading(false)
            return
          }
        }
      } catch (err) {
        // ignore sessionStorage errors
      }
      try {
        const data = await marketAPI.getHistory(symbol, period)
        cache[key] = { ts: Date.now(), data }
        try {
          sessionStorage.setItem(`price_cache_${key}`, JSON.stringify(cache[key]))
        } catch (err) {
          // ignore storage errors
        }
        if (!mounted) return
  const mapped = data.map((d: any) => ({ time: Math.floor(d.timestamp / 1000), value: d.close }))
  seriesRef.current?.setData(mapped as any)
      } catch (e: any) {
        console.error('PriceChart load error', e)
        if (mounted) setError(e?.message || 'Failed to load chart data')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [symbol, period, reloadCounter])

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>{symbol} Price</Typography>
      <div ref={containerRef} style={{ width: '100%', height }} />
      {loading && <Typography variant="caption">Loading chart...</Typography>}
      {error && (
        <div style={{ marginTop: 8 }}>
          <Typography variant="caption" color="error">{error}</Typography>
          <div>
            <Button size="small" onClick={() => setReloadCounter((c) => c + 1)} sx={{ mt: 1 }}>Retry</Button>
          </div>
        </div>
      )}
    </Paper>
  )
}

export default PriceChart
