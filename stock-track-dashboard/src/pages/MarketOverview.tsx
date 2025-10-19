import React, { useState, useEffect } from 'react'
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  Alert,
  Skeleton,
  Fade,
  Zoom,
} from '@mui/material'
import {
  Search,
  TrendingUp,
  TrendingDown,
  Refresh,
  Star,
  StarBorder,
  FilterList,
  ViewList,
  ViewModule,
} from '@mui/icons-material'
import { marketAPI } from '@/services/api'

interface MarketData {
  symbol: string
  price: number
  change: number
  percentChange: number
  volume: number
  dayHigh: number
  dayLow: number
}

const MarketOverview: React.FC = () => {
  const [marketData, setMarketData] = useState<MarketData[]>([])
  const [filteredData, setFilteredData] = useState<MarketData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [tabValue, setTabValue] = useState(0)
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [watchlist, setWatchlist] = useState<string[]>([])

  const categories = [
    { label: 'All', value: 'all' },
    { label: 'Tech Stocks', value: 'tech' },
    { label: 'ETFs', value: 'etf' },
    { label: 'Crypto', value: 'crypto' },
  ]

  const fetchMarketData = async () => {
    try {
      setLoading(true)
      const data = await marketAPI.getMarketOverview()
      
      const allStocks = [
        ...(data.tech_stocks || []),
        ...(data.etfs || []),
        ...(data.crypto || [])
      ]
      
      setMarketData(allStocks)
      setFilteredData(allStocks)
      setError('')
    } catch (err: any) {
      setError(err.message || 'Failed to fetch market data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMarketData()
    
    const interval = setInterval(fetchMarketData, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    let filtered = marketData

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(stock =>
        stock.symbol.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by category
    if (tabValue > 0) {
      const category = categories[tabValue].value
      if (category === 'tech') {
        filtered = marketData.filter((_, index) => index < 7) // First 7 are tech
      } else if (category === 'etf') {
        filtered = marketData.filter((_, index) => index >= 7 && index < 14) // Next 7 are ETFs
      } else if (category === 'crypto') {
        filtered = marketData.filter((_, index) => index >= 14) // Last 5 are crypto
      }
    }

    setFilteredData(filtered)
  }, [searchTerm, tabValue, marketData])

  const toggleWatchlist = (symbol: string) => {
    setWatchlist(prev => 
      prev.includes(symbol) 
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
    )
  }

  const getChangeColor = (change: number) => {
    if (change > 0) return 'success.main'
    if (change < 0) return 'error.main'
    return 'text.secondary'
  }

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp fontSize="small" />
    if (change < 0) return <TrendingDown fontSize="small" />
    return null
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price)
  }

  const formatPercent = (percent: number) => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`
  }

  const formatVolume = (volume: number) => {
    if (volume >= 1e9) return `${(volume / 1e9).toFixed(1)}B`
    if (volume >= 1e6) return `${(volume / 1e6).toFixed(1)}M`
    if (volume >= 1e3) return `${(volume / 1e3).toFixed(1)}K`
    return volume.toString()
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)', backgroundClip: 'text', color: 'transparent' }}>
          Market Overview
        </Typography>
        <Typography variant="h6" sx={{ color: 'text.secondary', mb: 3 }}>
          Real-time market data and analysis
        </Typography>

        {/* Controls */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search stocks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 250 }}
          />
          
          <Tabs
            value={tabValue}
            onChange={(_, newValue) => setTabValue(newValue)}
            sx={{ minHeight: 'auto' }}
          >
            {categories.map((category, index) => (
              <Tab key={category.value} label={category.label} sx={{ minHeight: 'auto', py: 1 }} />
            ))}
          </Tabs>

          <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
            <Tooltip title="Refresh Data">
              <IconButton onClick={fetchMarketData}>
                <Refresh />
              </IconButton>
            </Tooltip>
            
            <Tooltip title={viewMode === 'grid' ? 'Table View' : 'Grid View'}>
              <IconButton onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}>
                {viewMode === 'grid' ? <ViewList /> : <ViewModule />}
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="warning" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Market Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <TrendingUp />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {loading ? <Skeleton width={60} /> : filteredData.filter(stock => stock.percentChange > 0).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Gainers
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'error.main', mr: 2 }}>
                  <TrendingDown />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {loading ? <Skeleton width={60} /> : filteredData.filter(stock => stock.percentChange < 0).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Losers
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <Star />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {watchlist.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Watchlist
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <FilterList />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {filteredData.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Showing
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Market Data */}
      {viewMode === 'grid' ? (
        <Grid container spacing={3}>
          {loading ? (
            [...Array(12)].map((_, i) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
                      <Box sx={{ flexGrow: 1 }}>
                        <Skeleton width="60%" />
                        <Skeleton width="40%" />
                      </Box>
                    </Box>
                    <Skeleton width="80%" />
                    <Skeleton width="60%" />
                  </CardContent>
                </Card>
              </Grid>
            ))
          ) : (
            filteredData.map((stock, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={stock.symbol}>
                <Zoom in timeout={300 + index * 100}>
                  <Card sx={{ height: '100%', cursor: 'pointer', transition: 'all 0.2s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                          {stock.symbol.charAt(0)}
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {stock.symbol}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Vol: {formatVolume(stock.volume || 0)}
                          </Typography>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleWatchlist(stock.symbol)
                          }}
                        >
                          {watchlist.includes(stock.symbol) ? <Star color="warning" /> : <StarBorder />}
                        </IconButton>
                      </Box>
                      
                      <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                        {formatPrice(stock.price)}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', color: getChangeColor(stock.percentChange) }}>
                          {getChangeIcon(stock.percentChange)}
                          <Typography variant="body2" sx={{ ml: 0.5, fontWeight: 600 }}>
                            {formatPercent(stock.percentChange)}
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {formatPrice(stock.change)}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'text.secondary' }}>
                        <span>H: {formatPrice(stock.dayHigh)}</span>
                        <span>L: {formatPrice(stock.dayLow)}</span>
                      </Box>
                    </CardContent>
                  </Card>
                </Zoom>
              </Grid>
            ))
          )}
        </Grid>
      ) : (
        <Card>
          <CardHeader
            title="Market Data Table"
            subheader="Detailed market information"
            action={
              <Tooltip title="Refresh">
                <IconButton onClick={fetchMarketData}>
                  <Refresh />
                </IconButton>
              </Tooltip>
            }
          />
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Symbol</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell align="right">Change</TableCell>
                  <TableCell align="right">% Change</TableCell>
                  <TableCell align="right">Volume</TableCell>
                  <TableCell align="right">High</TableCell>
                  <TableCell align="right">Low</TableCell>
                  <TableCell align="center">Watch</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  [...Array(10)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton /></TableCell>
                      <TableCell><Skeleton /></TableCell>
                      <TableCell><Skeleton /></TableCell>
                      <TableCell><Skeleton /></TableCell>
                      <TableCell><Skeleton /></TableCell>
                      <TableCell><Skeleton /></TableCell>
                      <TableCell><Skeleton /></TableCell>
                      <TableCell><Skeleton /></TableCell>
                    </TableRow>
                  ))
                ) : (
                  filteredData.map((stock, index) => (
                    <Fade in timeout={300 + index * 50} key={stock.symbol}>
                      <TableRow hover sx={{ cursor: 'pointer' }}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ width: 32, height: 32, mr: 2, bgcolor: 'primary.main' }}>
                              {stock.symbol.charAt(0)}
                            </Avatar>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {stock.symbol}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {formatPrice(stock.price)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', color: getChangeColor(stock.percentChange) }}>
                            {getChangeIcon(stock.percentChange)}
                            <Typography variant="body2" sx={{ ml: 0.5, fontWeight: 600 }}>
                              {formatPrice(stock.change)}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ color: getChangeColor(stock.percentChange), fontWeight: 600 }}>
                            {formatPercent(stock.percentChange)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
                            {formatVolume(stock.volume || 0)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
                            {formatPrice(stock.dayHigh)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
                            {formatPrice(stock.dayLow)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            onClick={() => toggleWatchlist(stock.symbol)}
                          >
                            {watchlist.includes(stock.symbol) ? <Star color="warning" /> : <StarBorder />}
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    </Fade>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}
    </Box>
  )
}

export default MarketOverview
