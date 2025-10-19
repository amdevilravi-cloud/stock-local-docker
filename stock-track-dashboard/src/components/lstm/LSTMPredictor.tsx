import React, { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Button,
  Grid,
  Chip,
  Avatar,
  Alert,
  Skeleton,
  Fade,
  Zoom,
  IconButton,
  Tooltip,
  Divider,
} from '@mui/material'
import {
  Psychology,
  PlayArrow,
  Refresh,
  TrendingUp,
  TrendingDown,
  Settings,
  Download,
  Share,
} from '@mui/icons-material'
import { lstmAPI } from '@/services/api'

interface PredictionResult {
  ticker: string
  predictions: number[]
  error?: string
}

interface LSTMPredictorProps {
  onPredictionsUpdate?: (predictions: PredictionResult[]) => void
}

export const LSTMPredictor: React.FC<LSTMPredictorProps> = ({ onPredictionsUpdate }) => {
  const [tickers, setTickers] = useState<string>('AAPL,GOOGL,MSFT')
  const [horizon, setHorizon] = useState<number>(7)
  const [window, setWindow] = useState<number>(30)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [predictions, setPredictions] = useState<PredictionResult[]>([])
  const [error, setError] = useState<string>('')

  const handlePredict = async () => {
    if (!tickers.trim()) {
      setError('Please enter at least one ticker symbol')
      return
    }

    setIsLoading(true)
    setError('')
    
    try {
      const tickerList = tickers.split(',').map(t => t.trim().toUpperCase())
      const result = await lstmAPI.predict({
        tickers: tickerList,
        horizon,
        window
      })

      if (result.status === 'success' && result.data?.predictions) {
        const predictionResults: PredictionResult[] = Object.entries(result.data.predictions).map(([ticker, data]: [string, any]) => ({
          ticker,
          predictions: Array.isArray(data) ? data : (data.error ? [] : []),
          error: data.error
        }))
        
        setPredictions(predictionResults)
        onPredictionsUpdate?.(predictionResults)
      } else {
        setError('Failed to get predictions')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to get predictions')
    } finally {
      setIsLoading(false)
    }
  }

  const formatPrediction = (pred: number) => {
    return (pred * 100).toFixed(2) + '%'
  }

  const getPredictionColor = (value: number) => {
    if (value > 0.02) return 'success.main'
    if (value > 0) return 'success.light'
    if (value > -0.02) return 'warning.main'
    return 'error.main'
  }

  const getPredictionIcon = (value: number) => {
    if (value > 0) return <TrendingUp fontSize="small" />
    return <TrendingDown fontSize="small" />
  }

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        title="LSTM Stock Predictions"
        subheader="AI-powered forecasting using deep learning"
        avatar={
          <Avatar sx={{ bgcolor: 'secondary.main' }}>
            <Psychology />
          </Avatar>
        }
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Refresh">
              <IconButton onClick={handlePredict} disabled={isLoading}>
                <Refresh />
              </IconButton>
            </Tooltip>
            <Tooltip title="Settings">
              <IconButton>
                <Settings />
              </IconButton>
            </Tooltip>
          </Box>
        }
      />
      <CardContent>
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            label="Stock Tickers"
            placeholder="AAPL,GOOGL,MSFT"
            value={tickers}
            onChange={(e) => setTickers(e.target.value)}
            variant="outlined"
            size="small"
            sx={{ mb: 2 }}
          />

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Prediction Horizon (days)"
                type="number"
                value={horizon}
                onChange={(e) => setHorizon(Number(e.target.value))}
                inputProps={{ min: 1, max: 30 }}
                size="small"
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Window Size (days)"
                type="number"
                value={window}
                onChange={(e) => setWindow(Number(e.target.value))}
                inputProps={{ min: 10, max: 100 }}
                size="small"
              />
            </Grid>
          </Grid>

          <Button
            fullWidth
            variant="contained"
            startIcon={isLoading ? <Refresh /> : <PlayArrow />}
            onClick={handlePredict}
            disabled={isLoading || !tickers.trim()}
            sx={{ mb: 2 }}
          >
            {isLoading ? 'Generating Predictions...' : 'Generate Predictions'}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {isLoading ? (
          <Box>
            {[...Array(3)].map((_, i) => (
              <Box key={i} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Skeleton variant="circular" width={32} height={32} sx={{ mr: 2 }} />
                  <Skeleton width="30%" />
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {[...Array(5)].map((_, j) => (
                    <Skeleton key={j} width={80} height={24} />
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        ) : predictions.length > 0 ? (
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Prediction Results
            </Typography>
            {predictions.map((pred, index) => (
              <Zoom in timeout={300 + index * 100} key={pred.ticker}>
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                        {pred.ticker.charAt(0)}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {pred.ticker}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Next {horizon} days forecast
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="Download">
                          <IconButton size="small">
                            <Download />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Share">
                          <IconButton size="small">
                            <Share />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>

                    {pred.error ? (
                      <Alert severity="error">
                        {pred.error}
                      </Alert>
                    ) : (
                      <Box>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                          {pred.predictions.map((value, dayIndex) => (
                            <Chip
                              key={dayIndex}
                              icon={getPredictionIcon(value)}
                              label={`Day ${dayIndex + 1}: ${formatPrediction(value)}`}
                              size="small"
                              sx={{
                                color: getPredictionColor(value),
                                borderColor: getPredictionColor(value),
                                '& .MuiChip-icon': {
                                  color: 'inherit'
                                }
                              }}
                              variant="outlined"
                            />
                          ))}
                        </Box>
                        
                        <Divider sx={{ my: 1 }} />
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            Average: {formatPrediction(pred.predictions.reduce((a, b) => a + b, 0) / pred.predictions.length)}
                          </Typography>
                          <Chip
                            label={pred.predictions.filter(p => p > 0).length > pred.predictions.length / 2 ? 'Bullish' : 'Bearish'}
                            color={pred.predictions.filter(p => p > 0).length > pred.predictions.length / 2 ? 'success' : 'error'}
                            size="small"
                          />
                        </Box>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Zoom>
            ))}
          </Box>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Psychology sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
              No predictions generated yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Enter stock symbols and click "Generate Predictions"
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default LSTMPredictor
