import React, { useState, useEffect } from 'react'
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  IconButton,
  Chip,
  Avatar,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Alert,
  Skeleton,
  Fade,
  Zoom,
  Tooltip,
} from '@mui/material'
import {
  Star,
  StarBorder,
  Add,
  Delete,
  TrendingUp,
  TrendingDown,
  Refresh,
  Settings,
  Download,
  Share,
  Search,
} from '@mui/icons-material'
import { marketAPI } from '@/services/api'

interface WatchlistItem {
  symbol: string
  price: number
  change: number
  percentChange: number
  volume: number
  dayHigh: number
  dayLow: number
}

const Watchlist: React.FC = () => {
  const [watchlist, setWatchlist] = useState<string[]>(['AAPL', 'GOOGL', 'MSFT', 'TSLA'])
  const [watchlistData, setWatchlistData] = useState<WatchlistItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [addDialog, setAddDialog] = useState(false)
  const [newSymbol, setNewSymbol] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const fetchWatchlistData = async () => {
    if (watchlist.length === 0) {
      setWatchlistData([])
      return
    }

    try {
      setLoading(true)
      setError('')
      
      const marketData = await marketAPI.getMarketOverview()
      const allStocks = [
        ...(marketData.tech_stocks || []),
        ...(marketData.etfs || []),
        ...(marketData.crypto || [])
      ]
      
      const watchlistStocks = watchlist
        .map(symbol => allStocks.find(stock => stock.symbol.toUpperCase() === symbol.toUpperCase()))
        .filter(Boolean) as WatchlistItem[]
      
      setWatchlistData(watchlistStocks)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch watchlist data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWatchlistData()
    
    const interval = setInterval(fetchWatchlistData, 30000)
    return () => clearInterval(interval)
  }, [watchlist])

  const addToWatchlist = () => {
    if (newSymbol.trim() && !watchlist.includes(newSymbol.toUpperCase())) {
      setWatchlist(prev => [...prev, newSymbol.toUpperCase()])
      setNewSymbol('')
      setAddDialog(false)
    }
  }

  const removeFromWatchlist = (symbol: string) => {
    setWatchlist(prev => prev.filter(s => s !== symbol))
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

  const filteredData = watchlistData.filter(stock =>
    stock.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalGainers = watchlistData.filter(stock => stock.percentChange > 0).length
  const totalLosers = watchlistData.filter(stock => stock.percentChange < 0).length
  const avgChange = watchlistData.length > 0 
    ? watchlistData.reduce((sum, stock) => sum + stock.percentChange, 0) / watchlistData.length 
    : 0

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, background: 'linear-gradient(135deg, #ffb800 0%, #ff8c00 100%)', backgroundClip: 'text', color: 'transparent' }}>
          My Watchlist
        </Typography>
        <Typography variant="h6" sx={{ color: 'text.secondary', mb: 3 }}>
          Track your favorite stocks and monitor their performance
        </Typography>

        {/* Controls */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search watchlist..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            InputProps={{
              startAdornment: (
                <Search sx={{ mr: 1, color: 'text.secondary' }} />
              ),
            }}
            sx={{ minWidth: 250 }}
          />
          
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setAddDialog(true)}
            sx={{ borderRadius: 2 }}
          >
            Add Stock
          </Button>

          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={fetchWatchlistData}
            disabled={loading}
            sx={{ borderRadius: 2 }}
          >
            Refresh
          </Button>

          <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
            <Tooltip title="Export">
              <IconButton>
                <Download />
              </IconButton>
            </Tooltip>
            <Tooltip title="Share">
              <IconButton>
                <Share />
              </IconButton>
            </Tooltip>
            <Tooltip title="Settings">
              <IconButton>
                <Settings />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Watchlist Stats */}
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
                    {loading ? <Skeleton width={60} /> : totalGainers}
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
                    {loading ? <Skeleton width={60} /> : totalLosers}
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
                    Total Stocks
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
                  <Settings />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: getChangeColor(avgChange) }}>
                    {loading ? <Skeleton width={60} /> : formatPercent(avgChange)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Avg Change
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Watchlist Content */}
      {watchlist.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <StarBorder sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" sx={{ mb: 2 }}>
              Your Watchlist is Empty
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Add stocks to your watchlist to track their performance
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setAddDialog(true)}
              size="large"
            >
              Add Your First Stock
            </Button>
          </CardContent>
        </Card>
      ) : (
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
          ) : filteredData.length > 0 ? (
            filteredData.map((stock, index) => (
              <Grid item xs={12} sm={6} md={4} key={stock.symbol}>
                <Zoom in timeout={300 + index * 100}>
                  <Card sx={{ height: '100%', position: 'relative' }}>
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
                          onClick={() => removeFromWatchlist(stock.symbol)}
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      </Box>
                      
                      <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                        {formatPrice(stock.price)}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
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
          ) : (
            <Grid item xs={12}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                  <Search sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    No stocks found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Try adjusting your search term
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}

      {/* Add Stock Dialog */}
      <Dialog open={addDialog} onClose={() => setAddDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Stock to Watchlist</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Stock Symbol"
            placeholder="e.g., AAPL, GOOGL, MSFT"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
            fullWidth
            variant="outlined"
            sx={{ mt: 2 }}
          />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Enter the stock symbol you want to add to your watchlist
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialog(false)}>Cancel</Button>
          <Button onClick={addToWatchlist} variant="contained" disabled={!newSymbol.trim()}>
            Add Stock
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Watchlist
