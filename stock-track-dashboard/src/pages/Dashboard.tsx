import React, { useEffect, useState } from 'react'
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Avatar,
  LinearProgress,
  IconButton,
  Tooltip,
  Alert,
  Skeleton,
  Fade,
  Zoom,
} from '@mui/material'
import {
  TrendingUp,
  TrendingDown,
  Psychology,
  Timeline,
  Assessment,
  Star,
  Refresh,
  Warning,
  CheckCircle,
  Error,
} from '@mui/icons-material'
import { marketAPI, lstmAPI } from '@/services/api'
import PriceChart from '@/components/charts/PriceChart'
import LSTMPredictor from '@/components/lstm/LSTMPredictor'
import MarketOverview from '@/components/market/MarketOverview'
import StockTable from '@/components/market/StockTable'

interface MarketData {
  symbol: string
  price: number
  change: number
  percentChange: number
  volume: number
  dayHigh: number
  dayLow: number
}

interface PredictionData {
  ticker: string
  predictions: number[]
  error?: string
}

const Dashboard: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>('AAPL')
  const [marketData, setMarketData] = useState<MarketData[]>([])
  const [predictions, setPredictions] = useState<PredictionData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  const fetchMarketData = async () => {
    try {
      setLoading(true)
      const data = await marketAPI.getMarketOverview()
      
      // Combine all market data
      const allStocks = [
        ...(data.tech_stocks || []),
        ...(data.etfs || []),
        ...(data.crypto || [])
      ]
      
      setMarketData(allStocks.slice(0, 10)) // Show top 10
      setError('')
      setLastUpdate(new Date())
    } catch (err: any) {
      setError(err.message || 'Failed to fetch market data')
    } finally {
      setLoading(false)
    }
  }

  const fetchPredictions = async () => {
    try {
      const result = await lstmAPI.predict({
        tickers: ['AAPL', 'GOOGL', 'MSFT'],
        horizon: 5,
        window: 30
      })
      
      if (result.status === 'success' && result.data?.predictions) {
        const predictionResults: PredictionData[] = Object.entries(result.data.predictions).map(([ticker, data]: [string, any]) => ({
          ticker,
          predictions: Array.isArray(data) ? data : [],
          error: data.error
        }))
        setPredictions(predictionResults)
      }
    } catch (err) {
      console.error('Failed to fetch predictions:', err)
    }
  }

  useEffect(() => {
    fetchMarketData()
    fetchPredictions()
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchMarketData()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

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

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)', backgroundClip: 'text', color: 'transparent' }}>
          Trading Dashboard
        </Typography>
        <Typography variant="h6" sx={{ color: 'text.secondary', mb: 2 }}>
          Real-time market insights and AI-powered predictions
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Chip
            icon={<CheckCircle />}
            label="System Online"
            color="success"
            variant="outlined"
          />
          <Chip
            icon={<Psychology />}
            label="AI Predictions Active"
            color="secondary"
            variant="outlined"
          />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Last updated: {lastUpdate.toLocaleTimeString()}
          </Typography>
          <Tooltip title="Refresh Data">
            <IconButton onClick={fetchMarketData} size="small">
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="warning" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <TrendingUp />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {loading ? <Skeleton width={60} /> : marketData.filter(stock => stock.percentChange > 0).length}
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
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'error.main', mr: 2 }}>
                  <TrendingDown />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {loading ? <Skeleton width={60} /> : marketData.filter(stock => stock.percentChange < 0).length}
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
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <Psychology />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {predictions.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    AI Predictions
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <Timeline />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {loading ? <Skeleton width={60} /> : marketData.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Tracked Stocks
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Market Overview */}
        <Grid item xs={12} lg={8}>
          <Fade in timeout={600}>
            <Card sx={{ height: '100%' }}>
              <CardHeader
                title="Market Overview"
                subheader="Real-time market data and trends"
                action={
                  <Tooltip title="Refresh">
                    <IconButton onClick={fetchMarketData}>
                      <Refresh />
                    </IconButton>
                  </Tooltip>
                }
              />
              <CardContent>
                {loading ? (
                  <Box>
                    {[...Array(5)].map((_, i) => (
                      <Box key={i} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
                        <Box sx={{ flexGrow: 1 }}>
                          <Skeleton width="30%" />
                          <Skeleton width="50%" />
                        </Box>
                        <Skeleton width="20%" />
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Box>
                    {marketData.slice(0, 5).map((stock, index) => (
                      <Zoom in timeout={300 + index * 100} key={stock.symbol}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            p: 2,
                            mb: 1,
                            borderRadius: 2,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              backgroundColor: 'action.hover',
                              transform: 'translateY(-2px)',
                              boxShadow: 2
                            }
                          }}
                          onClick={() => setSelectedSymbol(stock.symbol)}
                        >
                          <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                            {stock.symbol.charAt(0)}
                          </Avatar>
                          <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {stock.symbol}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Vol: {stock.volume?.toLocaleString() || 'N/A'}
                            </Typography>
                          </Box>
                          <Box sx={{ textAlign: 'right', mr: 2 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {formatPrice(stock.price)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              H: {formatPrice(stock.dayHigh)} L: {formatPrice(stock.dayLow)}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', color: getChangeColor(stock.percentChange) }}>
                            {getChangeIcon(stock.percentChange)}
                            <Typography variant="body2" sx={{ ml: 0.5, fontWeight: 600 }}>
                              {formatPercent(stock.percentChange)}
                            </Typography>
                          </Box>
                        </Box>
                      </Zoom>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Fade>
        </Grid>

        {/* AI Predictions */}
        <Grid item xs={12} lg={4}>
          <Fade in timeout={800}>
            <Card sx={{ height: '100%' }}>
              <CardHeader
                title="AI Predictions"
                subheader="LSTM-powered stock forecasts"
                avatar={
                  <Avatar sx={{ bgcolor: 'secondary.main' }}>
                    <Psychology />
                  </Avatar>
                }
              />
              <CardContent>
                {predictions.length > 0 ? (
                  <Box>
                    {predictions.map((pred, index) => (
                      <Zoom in timeout={400 + index * 200} key={pred.ticker}>
                        <Box sx={{ mb: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                            {pred.ticker}
                          </Typography>
                          {pred.error ? (
                            <Alert severity="error">
                              {pred.error}
                            </Alert>
                          ) : (
                            <Box>
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                Next 5 days:
                              </Typography>
                              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                {pred.predictions.map((value, dayIndex) => (
                                  <Chip
                                    key={dayIndex}
                                    label={`Day ${dayIndex + 1}: ${(value * 100).toFixed(2)}%`}
                                    size="small"
                                    color={value > 0 ? 'success' : 'error'}
                                    variant="outlined"
                                  />
                                ))}
                              </Box>
                            </Box>
                          )}
                        </Box>
                      </Zoom>
                    ))}
                  </Box>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Psychology sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="body1" color="text.secondary">
                      No predictions available
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Train a model to get AI predictions
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Fade>
        </Grid>

        {/* Price Chart */}
        <Grid item xs={12} lg={8}>
          <Fade in timeout={1000}>
            <Card>
              <CardHeader
                title={`${selectedSymbol} Price Chart`}
                subheader="Real-time price movements and technical analysis"
                action={
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Chip label="1D" size="small" color="primary" />
                    <Chip label="1W" size="small" />
                    <Chip label="1M" size="small" />
                  </Box>
                }
              />
              <CardContent>
                <PriceChart symbol={selectedSymbol} />
              </CardContent>
            </Card>
          </Fade>
        </Grid>

        {/* Stock Table */}
        <Grid item xs={12} lg={4}>
          <Fade in timeout={1200}>
            <Card sx={{ height: '100%' }}>
              <CardHeader
                title="Stock Details"
                subheader="Detailed stock information"
              />
              <CardContent>
                <StockTable selectedSymbol={selectedSymbol} onSelect={setSelectedSymbol} />
              </CardContent>
            </Card>
          </Fade>
        </Grid>

        {/* LSTM Predictor */}
        <Grid item xs={12}>
          <Fade in timeout={1400}>
            <LSTMPredictor onPredictionsUpdate={setPredictions} />
          </Fade>
        </Grid>
      </Grid>
    </Box>
  )
}

export default Dashboard
