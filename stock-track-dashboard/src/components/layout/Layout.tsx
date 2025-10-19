import React, { useState, useEffect } from 'react'
import {
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  IconButton,
  useTheme,
  useMediaQuery,
  Avatar,
  Chip,
  Badge,
  Tooltip,
  Divider,
  Switch,
  FormControlLabel,
} from '@mui/material'
import {
  Dashboard as DashboardIcon,
  TrendingUp as TrendingUpIcon,
  Analytics as AnalyticsIcon,
  Star as StarIcon,
  Menu as MenuIcon,
  Psychology as PsychologyIcon,
  Settings as SettingsIcon,
  Notifications as NotificationsIcon,
  AccountCircle as AccountCircleIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Timeline as TimelineIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material'
import { useNavigate, useLocation } from 'react-router-dom'
import ErrorBoundary from '../ErrorBoundary'
import SafeScrollBox from '../SafeScrollBox'

const drawerWidth = 280

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/', badge: null },
  { text: 'Market Overview', icon: <TrendingUpIcon />, path: '/market', badge: 'Live' },
  { text: 'Stock Analyzer', icon: <AnalyticsIcon />, path: '/analyzer', badge: null },
  { text: 'AI Predictions', icon: <PsychologyIcon />, path: '/predictions', badge: 'AI' },
  { text: 'My Watchlist', icon: <StarIcon />, path: '/watchlist', badge: null },
  { text: 'Portfolio', icon: <TimelineIcon />, path: '/portfolio', badge: null },
  { text: 'Reports', icon: <AssessmentIcon />, path: '/reports', badge: null },
]

interface LayoutProps {
  children: React.ReactNode
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleDarkModeToggle = () => {
    setDarkMode(!darkMode)
  }

  // Prevent scroll errors by adding global error handler
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (event.message && event.message.includes('scrollTop')) {
        console.warn('ScrollTop error prevented:', event.message)
        event.preventDefault()
        return false
      }
    }

    window.addEventListener('error', handleError)
    
    return () => {
      window.removeEventListener('error', handleError)
    }
  }, [])

  const drawer = (
    <Box sx={{ 
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <Box sx={{ p: 3, textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <Avatar
          sx={{
            width: 60,
            height: 60,
            mx: 'auto',
            mb: 2,
            background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
            fontSize: '1.5rem',
            fontWeight: 'bold'
          }}
        >
          ST
        </Avatar>
        <Typography variant="h5" sx={{ color: '#00d4ff', fontWeight: 700, mb: 0.5 }}>
          StockTrack Pro
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          AI-Powered Analytics
        </Typography>
      </Box>

      {/* Navigation */}
      <SafeScrollBox sx={{ flex: 1 }}>
        <List sx={{ px: 2, py: 1 }}>
        {menuItems.map((item) => (
          <ListItem
            key={item.text}
            selected={location.pathname === item.path}
            onClick={() => {
              navigate(item.path)
              if (isMobile) setMobileOpen(false)
            }}
            sx={{
              mb: 0.5,
              borderRadius: 2,
              cursor: 'pointer',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                backgroundColor: 'rgba(0, 212, 255, 0.1)',
                transform: 'translateX(4px)'
              },
              '&.Mui-selected': {
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
                '& .MuiListItemIcon-root': {
                  color: 'primary.contrastText'
                }
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.text} 
              primaryTypographyProps={{ 
                fontSize: '0.9rem',
                fontWeight: location.pathname === item.path ? 600 : 400
              }}
            />
            {item.badge && (
              <Chip
                label={item.badge}
                size="small"
                color={item.badge === 'AI' ? 'secondary' : 'success'}
                sx={{ 
                  height: 20, 
                  fontSize: '0.7rem',
                  fontWeight: 600
                }}
              />
            )}
          </ListItem>
        ))}
        </List>
      </SafeScrollBox>

      <Divider sx={{ mx: 2, my: 2 }} />

      {/* User Section */}
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ width: 40, height: 40, mr: 2, bgcolor: 'secondary.main' }}>
            <AccountCircleIcon />
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              John Doe
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Premium User
            </Typography>
          </Box>
        </Box>

        <FormControlLabel
          control={
            <Switch
              checked={darkMode}
              onChange={handleDarkModeToggle}
              size="small"
            />
          }
          label={
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {darkMode ? <DarkModeIcon fontSize="small" /> : <LightModeIcon fontSize="small" />}
              <Typography variant="body2" sx={{ ml: 1 }}>
                {darkMode ? 'Dark' : 'Light'} Mode
              </Typography>
            </Box>
          }
          sx={{ width: '100%', m: 0 }}
        />
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          backgroundColor: 'rgba(26, 26, 26, 0.8)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        }}
        elevation={0}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                Real-Time Stock Analytics
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Live market data & AI predictions
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Tooltip title="Notifications">
              <IconButton color="inherit">
                <Badge badgeContent={3} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Settings">
              <IconButton color="inherit" onClick={() => navigate('/settings')}>
                <SettingsIcon />
              </IconButton>
            </Tooltip>

            <Chip
              label="Live"
              color="success"
              size="small"
              sx={{ 
                animation: 'pulse 2s infinite',
                '@keyframes pulse': {
                  '0%': { opacity: 1 },
                  '50%': { opacity: 0.5 },
                  '100%': { opacity: 1 },
                }
              }}
            />
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
              backgroundColor: 'background.paper',
              borderRight: '1px solid #2a2a2a',
            },
          }}
        >
          <ErrorBoundary>
            {drawer}
          </ErrorBoundary>
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
              backgroundColor: 'background.paper',
              borderRight: '1px solid #2a2a2a',
            },
          }}
          open
        >
          <ErrorBoundary>
            {drawer}
          </ErrorBoundary>
        </Drawer>
      </Box>

      <SafeScrollBox
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)',
        }}
      >
        <Toolbar />
        {children}
      </SafeScrollBox>
    </Box>
  )
}

export default Layout
