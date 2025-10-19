import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Provider } from 'react-redux'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { CssBaseline, Box } from '@mui/material'
import { store } from './store'
import Layout from './components/layout/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import Dashboard from './pages/Dashboard'
import MarketOverview from './pages/MarketOverview'
import StockAnalyzer from './pages/StockAnalyzer'
import Watchlist from './pages/Watchlist'
import Predictions from './pages/Predictions'
import Settings from './pages/Settings'

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { 
      main: '#00d4ff',
      light: '#33ddff',
      dark: '#0099cc',
      contrastText: '#000000'
    },
    secondary: { 
      main: '#ff6b6b',
      light: '#ff8a8a',
      dark: '#e53e3e',
      contrastText: '#ffffff'
    },
    success: { main: '#00ff88' },
    warning: { main: '#ffb800' },
    error: { main: '#ff4757' },
    info: { main: '#3742fa' },
    background: { 
      default: '#0a0a0a', 
      paper: '#1a1a1a'
    },
    text: {
      primary: '#ffffff',
      secondary: '#b0b0b0'
    }
  },
  typography: { 
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 700, fontSize: '2.5rem' },
    h2: { fontWeight: 600, fontSize: '2rem' },
    h3: { fontWeight: 600, fontSize: '1.75rem' },
    h4: { fontWeight: 600, fontSize: '1.5rem' },
    h5: { fontWeight: 500, fontSize: '1.25rem' },
    h6: { fontWeight: 500, fontSize: '1rem' },
    body1: { fontSize: '0.95rem', lineHeight: 1.6 },
    body2: { fontSize: '0.85rem', lineHeight: 1.5 }
  },
  shape: {
    borderRadius: 12
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
          padding: '8px 24px'
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500
        }
      }
    }
  }
})

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Layout>
            <ErrorBoundary>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/market" element={<MarketOverview />} />
                <Route path="/analyzer" element={<StockAnalyzer />} />
                <Route path="/watchlist" element={<Watchlist />} />
                <Route path="/predictions" element={<Predictions />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </ErrorBoundary>
          </Layout>
        </Router>
      </ThemeProvider>
    </Provider>
  )
}

export default App
