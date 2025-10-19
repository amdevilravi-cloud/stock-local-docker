import React, { useState, useEffect } from 'react'
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Button,
  Chip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Skeleton,
  Fade,
  Zoom,
  Tabs,
  Tab,
  LinearProgress,
  IconButton,
} from '@mui/material'
import {
  Search,
  TrendingUp,
  TrendingDown,
  Assessment,
  Psychology,
  Timeline,
  Refresh,
  Download,
  Share,
  Star,
  StarBorder,
} from '@mui/icons-material'
import { marketAPI } from '@/services/api'

interface StockData {
  symbol: string
  price: number
  change: number
  percentChange: number
  volume: number
  dayHigh: number
  dayLow: number
}

interface TechnicalIndicators {
  RSI_14: number
  MACD: number
  SMA_20: number
  SMA_50: number
  EMA_12: number
  EMA_26: number
}

const StockAnalyzer: React.FC = () => {
  const [searchSymbol, setSearchSymbol] = useState('AAPL')
  const [stockData, setStockData] = useState<StockData | null>(null)
  const [indicators, setIndicators] = useState<TechnicalIndicators | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [tabValue, setTabValue] = useState(0)
  const [watchlist, setWatchlist] = useState<string[]>([])

  const fetchStockData = async () => {
    if (!searchSymbol.trim()) return

    try {
      setLoading(true)
      setError('')
      
      // Fetch market overview to get stock data
      const marketData = await marketAPI.getMarketOverview()
      const allStocks = [
        ...(marketData.tech_stocks || []),
        ...(marketData.etfs || []),
        ...(marketData.crypto || [])
      ]
      
      const stock = allStocks.find(s => s.symbol.toUpperCase() === searchSymbol.toUpperCase())
      if (stock) {
        setStockData(stock)
      } else {
        setError(`Stock ${searchSymbol} not found`)
        setStockData(null)
      }

      // Fetch technical indicators
      try {
        const indicatorsData = await marketAPI.getIndicators(searchSymbol)
        setIndicators(indicatorsData)
      } catch (err) {
        console.warn('Could not fetch indicators:', err)
        setIndicators(null)
      }
      
    } catch (err: any) {
      setError(err.message || 'Failed to fetch stock data')
      setStockData(null)
      setIndicators(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStockData()
  }, [])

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

  const getRSISignal = (rsi: number) => {
    if (rsi > 70) return { signal: 'Overbought', color: 'error' }
    if (rsi < 30) return { signal: 'Oversold', color: 'success' }
    return { signal: 'Neutral', color: 'warning' }
  }

  const getMACDSignal = (macd: number) => {
    if (macd > 0) return { signal: 'Bullish', color: 'success' }
    return { signal: 'Bearish', color: 'error' }
  }

  const getTrendSignal = (sma20: number, sma50: number, price: number) => {
    if (price > sma20 && sma20 > sma50) return { signal: 'Strong Uptrend', color: 'success' }
    if (price > sma20 && sma20 < sma50) return { signal: 'Weak Uptrend', color: 'warning' }
    if (price < sma20 && sma20 < sma50) return { signal: 'Strong Downtrend', color: 'error' }
    return { signal: 'Weak Downtrend', color: 'warning' }
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, background: 'linear-gradient(135deg, #3742fa 0%, #2f3542 100%)', backgroundClip: 'text', color: 'transparent' }}>
          Stock Analyzer
        </Typography>
        <Typography variant="h6" sx={{ color: 'text.secondary', mb: 3 }}>
          Advanced technical analysis and market insights
        </Typography>

        {/* Search */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <TextField
            placeholder="Enter stock symbol..."
            value={searchSymbol}
            onChange={(e) => setSearchSymbol(e.target.value.toUpperCase())}
            onKeyPress={(e) => e.key === 'Enter' && fetchStockData()}
            InputProps={{
              startAdornment: (
                <Search sx={{ mr: 1, color: 'text.secondary' }} />
              ),
            }}
            sx={{ minWidth: 300 }}
          />
          <Button
            variant="contained"
            onClick={fetchStockData}
            disabled={loading}
            startIcon={<Search />}
          >
            Analyze
          </Button>
          {stockData && (
            <IconButton
              onClick={() => toggleWatchlist(stockData.symbol)}
              color={watchlist.includes(stockData.symbol) ? 'warning' : 'default'}
            >
              {watchlist.includes(stockData.symbol) ? <Star /> : <StarBorder />}
            </IconButton>
          )}
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box>
          <Skeleton variant="rectangular" height={200} sx={{ mb: 3, borderRadius: 2 }} />
          <Grid container spacing={3}>
            {[...Array(6)].map((_, i) => (
              <Grid item xs={12} sm={6} md={4} key={i}>
                <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 2 }} />
              </Grid>
            ))}
          </Grid>
        </Box>
      ) : stockData ? (
        <Box>
          {/* Stock Overview */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Avatar sx={{ width: 60, height: 60, mr: 3, bgcolor: 'primary.main', fontSize: '1.5rem' }}>
                  {stockData.symbol.charAt(0)}
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    {stockData.symbol}
                  </Typography>
                  <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                    {formatPrice(stockData.price)}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', color: getChangeColor(stockData.percentChange), mb: 1 }}>
                    {getChangeIcon(stockData.percentChange)}
                    <Typography variant="h6" sx={{ ml: 0.5, fontWeight: 600 }}>
                      {formatPercent(stockData.percentChange)}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {formatPrice(stockData.change)}
                  </Typography>
                </Box>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      High
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {formatPrice(stockData.dayHigh)}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      Low
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {formatPrice(stockData.dayLow)}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      Volume
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {stockData.volume?.toLocaleString() || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      Market Cap
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      N/A
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Analysis Tabs */}
          <Card>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
                <Tab label="Technical Indicators" />
                <Tab label="Trading Signals" />
                <Tab label="Market Analysis" />
                <Tab label="AI Insights" />
              </Tabs>
            </Box>

            <CardContent>
              {tabValue === 0 && (
                <Box>
                  <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                    Technical Indicators
                  </Typography>
                  
                  {indicators ? (
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6} md={3}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              RSI (14)
                            </Typography>
                            <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                              {indicators.RSI_14?.toFixed(2) || 'N/A'}
                            </Typography>
                            <Chip
                              label={getRSISignal(indicators.RSI_14 || 0).signal}
                              color={getRSISignal(indicators.RSI_14 || 0).color as any}
                              size="small"
                            />
                          </CardContent>
                        </Card>
                      </Grid>

                      <Grid item xs={12} sm={6} md={3}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              MACD
                            </Typography>
                            <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                              {indicators.MACD?.toFixed(4) || 'N/A'}
                            </Typography>
                            <Chip
                              label={getMACDSignal(indicators.MACD || 0).signal}
                              color={getMACDSignal(indicators.MACD || 0).color as any}
                              size="small"
                            />
                          </CardContent>
                        </Card>
                      </Grid>

                      <Grid item xs={12} sm={6} md={3}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              SMA (20)
                            </Typography>
                            <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                              {indicators.SMA_20 ? formatPrice(indicators.SMA_20) : 'N/A'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              vs Price: {stockData.price > (indicators.SMA_20 || 0) ? 'Above' : 'Below'}
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>

                      <Grid item xs={12} sm={6} md={3}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              SMA (50)
                            </Typography>
                            <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                              {indicators.SMA_50 ? formatPrice(indicators.SMA_50) : 'N/A'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              vs Price: {stockData.price > (indicators.SMA_50 || 0) ? 'Above' : 'Below'}
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>
                  ) : (
                    <Alert severity="info">
                      Technical indicators not available for this stock
                    </Alert>
                  )}
                </Box>
              )}

              {tabValue === 1 && (
                <Box>
                  <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                    Trading Signals
                  </Typography>
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardHeader
                          title="RSI Signal"
                          avatar={<Avatar sx={{ bgcolor: 'info.main' }}><Assessment /></Avatar>}
                        />
                        <CardContent>
                          {indicators ? (
                            <Box>
                              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                                {indicators.RSI_14?.toFixed(2) || 'N/A'}
                              </Typography>
                              <Chip
                                label={getRSISignal(indicators.RSI_14 || 0).signal}
                                color={getRSISignal(indicators.RSI_14 || 0).color as any}
                                sx={{ mb: 2 }}
                              />
                              <Typography variant="body2" color="text.secondary">
                                {indicators.RSI_14 > 70 
                                  ? 'Stock is overbought, consider selling'
                                  : indicators.RSI_14 < 30
                                  ? 'Stock is oversold, consider buying'
                                  : 'RSI is in neutral territory'
                                }
                              </Typography>
                            </Box>
                          ) : (
                            <Typography color="text.secondary">RSI data not available</Typography>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardHeader
                          title="MACD Signal"
                          avatar={<Avatar sx={{ bgcolor: 'secondary.main' }}><Timeline /></Avatar>}
                        />
                        <CardContent>
                          {indicators ? (
                            <Box>
                              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                                {indicators.MACD?.toFixed(4) || 'N/A'}
                              </Typography>
                              <Chip
                                label={getMACDSignal(indicators.MACD || 0).signal}
                                color={getMACDSignal(indicators.MACD || 0).color as any}
                                sx={{ mb: 2 }}
                              />
                              <Typography variant="body2" color="text.secondary">
                                {indicators.MACD > 0 
                                  ? 'MACD is above zero, bullish momentum'
                                  : 'MACD is below zero, bearish momentum'
                                }
                              </Typography>
                            </Box>
                          ) : (
                            <Typography color="text.secondary">MACD data not available</Typography>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid item xs={12}>
                      <Card variant="outlined">
                        <CardHeader
                          title="Trend Analysis"
                          avatar={<Avatar sx={{ bgcolor: 'success.main' }}><TrendingUp /></Avatar>}
                        />
                        <CardContent>
                          {indicators ? (
                            <Box>
                              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                Moving Average Trend
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                <Typography variant="body1">
                                  Current Price: {formatPrice(stockData.price)}
                                </Typography>
                                <Typography variant="body1">
                                  SMA 20: {indicators.SMA_20 ? formatPrice(indicators.SMA_20) : 'N/A'}
                                </Typography>
                                <Typography variant="body1">
                                  SMA 50: {indicators.SMA_50 ? formatPrice(indicators.SMA_50) : 'N/A'}
                                </Typography>
                              </Box>
                            <Chip
                              label={getTrendSignal(indicators.SMA_20 || 0, indicators.SMA_50 || 0, stockData.price).signal}
                              color={getTrendSignal(indicators.SMA_20 || 0, indicators.SMA_50 || 0, stockData.price).color as any}
                              size="medium"
                            />
                            </Box>
                          ) : (
                            <Typography color="text.secondary">Trend analysis data not available</Typography>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                </Box>
              )}

              {tabValue === 2 && (
                <Box>
                  <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                    Market Analysis
                  </Typography>
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardHeader title="Price Performance" />
                        <CardContent>
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              Daily Change
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box sx={{ flexGrow: 1 }}>
                                <LinearProgress
                                  variant="determinate"
                                  value={Math.abs(stockData.percentChange)}
                                  color={stockData.percentChange > 0 ? 'success' : 'error'}
                                  sx={{ height: 8, borderRadius: 4 }}
                                />
                              </Box>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {formatPercent(stockData.percentChange)}
                              </Typography>
                            </Box>
                          </Box>
                          
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2">Day High</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {formatPrice(stockData.dayHigh)}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2">Day Low</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {formatPrice(stockData.dayLow)}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardHeader title="Volume Analysis" />
                        <CardContent>
                          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                            {stockData.volume?.toLocaleString() || 'N/A'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Trading volume indicates market interest and liquidity
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button size="small" startIcon={<Download />}>
                              Export Data
                            </Button>
                            <Button size="small" startIcon={<Share />}>
                              Share
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                </Box>
              )}

              {tabValue === 3 && (
                <Box>
                  <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                    AI Insights
                  </Typography>
                  
                  <Alert severity="info" sx={{ mb: 3 }}>
                    <Typography variant="body2">
                      AI-powered analysis and predictions are available in the Predictions section.
                      This feature uses LSTM neural networks to forecast future price movements.
                    </Typography>
                  </Alert>

                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardHeader
                          title="Machine Learning Analysis"
                          avatar={<Avatar sx={{ bgcolor: 'secondary.main' }}><Psychology /></Avatar>}
                        />
                        <CardContent>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Advanced pattern recognition and predictive modeling
                          </Typography>
                          <Button variant="outlined" startIcon={<Psychology />} fullWidth>
                            Generate AI Predictions
                          </Button>
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardHeader
                          title="Sentiment Analysis"
                          avatar={<Avatar sx={{ bgcolor: 'info.main' }}><Assessment /></Avatar>}
                        />
                        <CardContent>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Market sentiment and news impact analysis
                          </Typography>
                          <Button variant="outlined" startIcon={<Assessment />} fullWidth disabled>
                            Coming Soon
                          </Button>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      ) : (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Search sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" sx={{ mb: 2 }}>
              Search for a Stock
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Enter a stock symbol to analyze its technical indicators and market data
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  )
}

export default StockAnalyzer
