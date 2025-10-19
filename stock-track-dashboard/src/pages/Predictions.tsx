import React, { useState, useEffect } from 'react'
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Button,
  Chip,
  Avatar,
  LinearProgress,
  Alert,
  Skeleton,
  Fade,
  Zoom,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
} from '@mui/material'
import {
  Psychology,
  PlayArrow,
  Stop,
  TrendingUp,
  TrendingDown,
  Assessment,
  Timeline,
  Refresh,
  Settings,
  Download,
  Share,
  Info,
} from '@mui/icons-material'
import { lstmAPI } from '@/services/api'

interface PredictionData {
  ticker: string
  predictions: number[]
  error?: string
}

interface TrainingData {
  tickers: string[]
  startDate: string
  endDate: string
  window: number
  epochs: number
  batchSize: number
}

const Predictions: React.FC = () => {
  const [predictions, setPredictions] = useState<PredictionData[]>([])
  const [loading, setLoading] = useState(false)
  const [training, setTraining] = useState(false)
  const [error, setError] = useState<string>('')
  const [activeStep, setActiveStep] = useState(0)
  const [trainingDialog, setTrainingDialog] = useState(false)
  const [trainingData, setTrainingData] = useState<TrainingData>({
    tickers: ['AAPL', 'GOOGL', 'MSFT'],
    startDate: '2023-01-01',
    endDate: '2023-12-31',
    window: 30,
    epochs: 20,
    batchSize: 64
  })
  const [trainingProgress, setTrainingProgress] = useState(0)
  const [trainingStatus, setTrainingStatus] = useState('')

  const steps = [
    'Select Stocks',
    'Configure Parameters',
    'Train Model',
    'Generate Predictions'
  ]

  const fetchPredictions = async () => {
    try {
      setLoading(true)
      const result = await lstmAPI.predict({
        tickers: ['AAPL', 'GOOGL', 'MSFT'],
        horizon: 7,
        window: 30
      })
      
      if (result.status === 'success' && result.data?.predictions) {
        const predictionResults: PredictionData[] = Object.entries(result.data.predictions).map(([ticker, data]: [string, any]) => ({
          ticker,
          predictions: Array.isArray(data) ? data : [],
          error: data.error
        }))
        setPredictions(predictionResults)
        setError('')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch predictions')
    } finally {
      setLoading(false)
    }
  }

  const trainModel = async () => {
    try {
      setTraining(true)
      setTrainingProgress(0)
      setTrainingStatus('Starting training...')
      
      // Simulate training progress
      const progressInterval = setInterval(() => {
        setTrainingProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return prev
          }
          return prev + Math.random() * 10
        })
      }, 1000)

      const result = await lstmAPI.trainModel({
        tickers: trainingData.tickers,
        start_date: trainingData.startDate,
        end_date: trainingData.endDate,
        window: trainingData.window,
        epochs: trainingData.epochs,
        batch_size: trainingData.batchSize
      })
      
      clearInterval(progressInterval)
      setTrainingProgress(100)
      setTrainingStatus('Training completed!')
      
      setTimeout(() => {
        setTraining(false)
        setTrainingDialog(false)
        fetchPredictions()
      }, 2000)
      
    } catch (err: any) {
      setError(err.message || 'Training failed')
      setTraining(false)
    }
  }

  useEffect(() => {
    fetchPredictions()
  }, [])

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

  const formatPrediction = (value: number) => {
    return `${(value * 100).toFixed(2)}%`
  }

  const getConfidenceLevel = (predictions: number[]) => {
    const avg = predictions.reduce((a, b) => a + Math.abs(b), 0) / predictions.length
    if (avg > 0.05) return { level: 'High', color: 'success' }
    if (avg > 0.02) return { level: 'Medium', color: 'warning' }
    return { level: 'Low', color: 'error' }
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, background: 'linear-gradient(135deg, #ff6b6b 0%, #e53e3e 100%)', backgroundClip: 'text', color: 'transparent' }}>
          AI Predictions
        </Typography>
        <Typography variant="h6" sx={{ color: 'text.secondary', mb: 3 }}>
          LSTM-powered stock forecasting and analysis
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Button
            variant="contained"
            startIcon={<Psychology />}
            onClick={() => setTrainingDialog(true)}
            disabled={training}
            sx={{ borderRadius: 2 }}
          >
            {training ? 'Training...' : 'Train New Model'}
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={fetchPredictions}
            disabled={loading}
            sx={{ borderRadius: 2 }}
          >
            Refresh Predictions
          </Button>

          <Chip
            icon={<Psychology />}
            label="AI Active"
            color="secondary"
            variant="outlined"
          />
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Training Progress */}
      {training && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                <Psychology />
              </Avatar>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Training LSTM Model
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {trainingStatus}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {Math.round(trainingProgress)}%
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={trainingProgress} 
              sx={{ height: 8, borderRadius: 4 }}
            />
          </CardContent>
        </Card>
      )}

      {/* Predictions Grid */}
      <Grid container spacing={3}>
        {loading ? (
          [...Array(6)].map((_, i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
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
        ) : predictions.length > 0 ? (
          predictions.map((pred, index) => {
            const confidence = getConfidenceLevel(pred.predictions)
            return (
              <Grid item xs={12} sm={6} md={4} key={pred.ticker}>
                <Zoom in timeout={300 + index * 100}>
                  <Card sx={{ height: '100%', position: 'relative' }}>
                    <CardHeader
                      avatar={
                        <Avatar sx={{ bgcolor: 'secondary.main' }}>
                          <Psychology />
                        </Avatar>
                      }
                      title={pred.ticker}
                      subheader="LSTM Prediction"
                      action={
                        <Chip
                          label={confidence.level}
                          color={confidence.color as any}
                          size="small"
                        />
                      }
                    />
                    <CardContent>
                      {pred.error ? (
                            <Alert severity="error">
                              {pred.error}
                            </Alert>
                      ) : (
                        <Box>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Next 7 days forecast:
                          </Typography>
                          
                          <Box sx={{ mb: 2 }}>
                            {pred.predictions.map((value, dayIndex) => (
                              <Box
                                key={dayIndex}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  p: 1,
                                  mb: 0.5,
                                  borderRadius: 1,
                                  backgroundColor: 'action.hover'
                                }}
                              >
                                <Typography variant="body2">
                                  Day {dayIndex + 1}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', color: getPredictionColor(value) }}>
                                  {getPredictionIcon(value)}
                                  <Typography variant="body2" sx={{ ml: 0.5, fontWeight: 600 }}>
                                    {formatPrediction(value)}
                                  </Typography>
                                </Box>
                              </Box>
                            ))}
                          </Box>

                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                              Avg: {formatPrediction(pred.predictions.reduce((a, b) => a + b, 0) / pred.predictions.length)}
                            </Typography>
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
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </Zoom>
              </Grid>
            )
          })
        ) : (
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 8 }}>
                <Psychology sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h5" sx={{ mb: 2 }}>
                  No Predictions Available
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  Train an LSTM model to get AI-powered stock predictions
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Psychology />}
                  onClick={() => setTrainingDialog(true)}
                  size="large"
                >
                  Train Model
                </Button>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Training Dialog */}
      <Dialog
        open={trainingDialog}
        onClose={() => !training && setTrainingDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Psychology sx={{ mr: 2 }} />
            Train LSTM Model
          </Box>
        </DialogTitle>
        <DialogContent>
          <Stepper activeStep={activeStep} orientation="vertical">
            <Step>
              <StepLabel>Select Stocks</StepLabel>
              <StepContent>
                <TextField
                  label="Stock Tickers"
                  value={trainingData.tickers.join(', ')}
                  onChange={(e) => setTrainingData(prev => ({
                    ...prev,
                    tickers: e.target.value.split(',').map(t => t.trim().toUpperCase())
                  }))}
                  fullWidth
                  placeholder="AAPL, GOOGL, MSFT"
                  sx={{ mb: 2 }}
                />
                <Typography variant="body2" color="text.secondary">
                  Enter stock symbols separated by commas
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    onClick={() => setActiveStep(1)}
                    sx={{ mr: 1 }}
                  >
                    Continue
                  </Button>
                </Box>
              </StepContent>
            </Step>

            <Step>
              <StepLabel>Configure Parameters</StepLabel>
              <StepContent>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      label="Start Date"
                      type="date"
                      value={trainingData.startDate}
                      onChange={(e) => setTrainingData(prev => ({
                        ...prev,
                        startDate: e.target.value
                      }))}
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="End Date"
                      type="date"
                      value={trainingData.endDate}
                      onChange={(e) => setTrainingData(prev => ({
                        ...prev,
                        endDate: e.target.value
                      }))}
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Window Size"
                      type="number"
                      value={trainingData.window}
                      onChange={(e) => setTrainingData(prev => ({
                        ...prev,
                        window: parseInt(e.target.value) || 30
                      }))}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Epochs"
                      type="number"
                      value={trainingData.epochs}
                      onChange={(e) => setTrainingData(prev => ({
                        ...prev,
                        epochs: parseInt(e.target.value) || 20
                      }))}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Batch Size"
                      type="number"
                      value={trainingData.batchSize}
                      onChange={(e) => setTrainingData(prev => ({
                        ...prev,
                        batchSize: parseInt(e.target.value) || 64
                      }))}
                      fullWidth
                    />
                  </Grid>
                </Grid>
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    onClick={() => setActiveStep(2)}
                    sx={{ mr: 1 }}
                  >
                    Continue
                  </Button>
                  <Button onClick={() => setActiveStep(0)}>
                    Back
                  </Button>
                </Box>
              </StepContent>
            </Step>

            <Step>
              <StepLabel>Train Model</StepLabel>
              <StepContent>
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    Training will use the selected parameters. This may take several minutes.
                  </Typography>
                </Alert>
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<PlayArrow />}
                    onClick={trainModel}
                    disabled={training}
                    sx={{ mr: 1 }}
                  >
                    Start Training
                  </Button>
                  <Button onClick={() => setActiveStep(1)}>
                    Back
                  </Button>
                </Box>
              </StepContent>
            </Step>

            <Step>
              <StepLabel>Generate Predictions</StepLabel>
              <StepContent>
                <Typography variant="body2" color="text.secondary">
                  Model training completed! You can now generate predictions.
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    onClick={() => {
                      setTrainingDialog(false)
                      fetchPredictions()
                    }}
                  >
                    Generate Predictions
                  </Button>
                </Box>
              </StepContent>
            </Step>
          </Stepper>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTrainingDialog(false)} disabled={training}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Predictions
