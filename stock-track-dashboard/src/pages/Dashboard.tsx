import React, { useEffect, useState } from 'react'
import { Grid, Box, Typography } from '@mui/material'
import MarketOverview from '@/components/market/MarketOverview'
import StockTable from '@/components/market/StockTable'
import PriceChart from '@/components/charts/PriceChart'

const Dashboard: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(() => {
    try {
      const s = sessionStorage.getItem('selectedSymbol')
      return s || 'AAPL'
    } catch (e) {
      return 'AAPL'
    }
  })

  useEffect(() => {
    try { sessionStorage.setItem('selectedSymbol', selectedSymbol) } catch (e) { }
  }, [selectedSymbol])

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>
        Trading Dashboard
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <MarketOverview selectedSymbol={selectedSymbol} onSelect={(sym: string) => setSelectedSymbol(sym)} />
        </Grid>

        <Grid item xs={12} lg={8}>
          <PriceChart symbol={selectedSymbol} />
        </Grid>

        <Grid item xs={12} lg={4}>
          <StockTable selectedSymbol={selectedSymbol} onSelect={(sym: string) => setSelectedSymbol(sym)} />
        </Grid>
      </Grid>
    </Box>
  )
}

export default Dashboard
