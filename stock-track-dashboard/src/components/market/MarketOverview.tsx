import React, { useEffect, useState } from 'react'
import { Paper, Typography, Grid, List, ListItem, ListItemText, Chip, Box } from '@mui/material'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import ShowChartIcon from '@mui/icons-material/ShowChart'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import CurrencyBitcoinIcon from '@mui/icons-material/CurrencyBitcoin'
import SectionCard from '@/components/ui/SectionCard'
import { marketAPI } from '@/services/api'
import StockTable from '@/components/market/StockTable'

interface MarketOverviewProps {
  onSelect?: (symbol: string) => void
  selectedSymbol?: string
}

const MarketOverview: React.FC<MarketOverviewProps> = ({ onSelect, selectedSymbol }) => {
  const [data, setData] = useState<any | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setError(null)
    setLoading(true)
    try {
      const body = await marketAPI.getMarketOverview()
      // normalize response to avoid null
      setData(body || {})
    } catch (e: any) {
      console.error(e)
      setError(e?.message || 'Failed to load market overview')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { let mounted = true; load(); return () => { mounted = false } }, [])

  if (loading) return (
    <Paper sx={{ p: 2 }}>
      <Typography>Loading market overview...</Typography>
    </Paper>
  )

  if (error) return (
    <Paper sx={{ p: 2 }}>
      <Typography color="error">{error}</Typography>
      <Typography sx={{ mt: 1, cursor: 'pointer', color: 'primary.main' }} onClick={load}>Retry</Typography>
    </Paper>
  )

  if (!data || (typeof data === 'object' && Object.keys(data).length === 0)) return (
    <Paper sx={{ p: 2 }}>
      <Typography>No market data available</Typography>
      <Typography sx={{ mt: 1, cursor: 'pointer', color: 'primary.main' }} onClick={load}>Retry</Typography>
    </Paper>
  )

  return (
    <Box>
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} md={6}>
          <SectionCard title="Top Gainers" icon={<TrendingUpIcon color="success" />}>
            <List>
              {(data.top_gainers || []).slice(0,5).map((s:any) => (
                <ListItem key={s.symbol} button onClick={() => onSelect?.(s.symbol)} sx={{ cursor: 'pointer' }}>
                  <ListItemText primary={`${s.symbol} — ${s.price}`} />
                  <Chip label={`${(s.percentChange||0).toFixed(2)}%`} color="success" size="small" />
                </ListItem>
              ))}
            </List>
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <SectionCard title="Top Losers" icon={<TrendingDownIcon color="error" />}>
            <List>
              {(data.top_losers || []).slice(0,5).map((s:any) => (
                <ListItem key={s.symbol} button onClick={() => onSelect?.(s.symbol)} sx={{ cursor: 'pointer' }}>
                  <ListItemText primary={`${s.symbol} — ${s.price}`} />
                  <Chip label={`${(s.percentChange||0).toFixed(2)}%`} color="error" size="small" />
                </ListItem>
              ))}
            </List>
          </SectionCard>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <SectionCard title="US Stocks" icon={<ShowChartIcon />} subtitle="Popular tech stocks">
            <StockTable stocks={data.tech_stocks || []} onSelect={onSelect} selectedSymbol={selectedSymbol} />
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <SectionCard title="ETFs" icon={<AccountBalanceIcon />}>
            <StockTable stocks={data.etfs || []} onSelect={onSelect} selectedSymbol={selectedSymbol} />
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <SectionCard title="Crypto" icon={<CurrencyBitcoinIcon />}>
            <StockTable stocks={data.crypto || []} onSelect={onSelect} selectedSymbol={selectedSymbol} />
          </SectionCard>
        </Grid>
      </Grid>
    </Box>
  )
}

export default MarketOverview
