import React, { useState } from 'react'
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Avatar,
} from '@mui/material'
import {
  Settings as SettingsIcon,
  Notifications,
  Palette,
  Security,
  DataUsage,
  Refresh,
  Save,
  Delete,
  Info,
  Warning,
  CheckCircle,
} from '@mui/icons-material'

const Settings: React.FC = () => {
  const [settings, setSettings] = useState({
    // Display Settings
    darkMode: true,
    autoRefresh: true,
    refreshInterval: 30,
    showAnimations: true,
    compactMode: false,
    
    // Notification Settings
    priceAlerts: true,
    emailNotifications: false,
    pushNotifications: true,
    soundAlerts: true,
    
    // Data Settings
    dataSource: 'yfinance',
    cacheEnabled: true,
    cacheDuration: 60,
    maxHistoryDays: 365,
    
    // AI Settings
    aiPredictions: true,
    predictionHorizon: 7,
    confidenceThreshold: 0.7,
    autoRetrain: false,
    
    // Security Settings
    sessionTimeout: 30,
    twoFactorAuth: false,
    dataEncryption: true,
  })

  const [saveDialog, setSaveDialog] = useState(false)
  const [resetDialog, setResetDialog] = useState(false)

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const handleSave = () => {
    // Save settings to localStorage or API
    localStorage.setItem('stockTrackerSettings', JSON.stringify(settings))
    setSaveDialog(true)
  }

  const handleReset = () => {
    // Reset to default settings
    const defaultSettings = {
      darkMode: true,
      autoRefresh: true,
      refreshInterval: 30,
      showAnimations: true,
      compactMode: false,
      priceAlerts: true,
      emailNotifications: false,
      pushNotifications: true,
      soundAlerts: true,
      dataSource: 'yfinance',
      cacheEnabled: true,
      cacheDuration: 60,
      maxHistoryDays: 365,
      aiPredictions: true,
      predictionHorizon: 7,
      confidenceThreshold: 0.7,
      autoRetrain: false,
      sessionTimeout: 30,
      twoFactorAuth: false,
      dataEncryption: true,
    }
    setSettings(defaultSettings)
    setResetDialog(false)
  }

  const settingSections = [
    {
      title: 'Display & Appearance',
      icon: <Palette />,
      settings: [
        {
          key: 'darkMode',
          label: 'Dark Mode',
          description: 'Use dark theme for better viewing in low light',
          type: 'switch',
        },
        {
          key: 'showAnimations',
          label: 'Show Animations',
          description: 'Enable smooth transitions and animations',
          type: 'switch',
        },
        {
          key: 'compactMode',
          label: 'Compact Mode',
          description: 'Reduce spacing for more content on screen',
          type: 'switch',
        },
      ],
    },
    {
      title: 'Data & Refresh',
      icon: <DataUsage />,
      settings: [
        {
          key: 'autoRefresh',
          label: 'Auto Refresh',
          description: 'Automatically refresh market data',
          type: 'switch',
        },
        {
          key: 'refreshInterval',
          label: 'Refresh Interval',
          description: 'How often to refresh data (seconds)',
          type: 'slider',
          min: 10,
          max: 300,
          step: 10,
        },
        {
          key: 'dataSource',
          label: 'Data Source',
          description: 'Primary data source for market data',
          type: 'select',
          options: [
            { value: 'yfinance', label: 'Yahoo Finance' },
            { value: 'alpha_vantage', label: 'Alpha Vantage' },
            { value: 'iex', label: 'IEX Cloud' },
          ],
        },
        {
          key: 'cacheEnabled',
          label: 'Enable Caching',
          description: 'Cache data to improve performance',
          type: 'switch',
        },
        {
          key: 'cacheDuration',
          label: 'Cache Duration',
          description: 'How long to cache data (minutes)',
          type: 'slider',
          min: 5,
          max: 120,
          step: 5,
        },
      ],
    },
    {
      title: 'Notifications',
      icon: <Notifications />,
      settings: [
        {
          key: 'priceAlerts',
          label: 'Price Alerts',
          description: 'Get notified when stocks reach target prices',
          type: 'switch',
        },
        {
          key: 'pushNotifications',
          label: 'Push Notifications',
          description: 'Receive browser push notifications',
          type: 'switch',
        },
        {
          key: 'emailNotifications',
          label: 'Email Notifications',
          description: 'Receive notifications via email',
          type: 'switch',
        },
        {
          key: 'soundAlerts',
          label: 'Sound Alerts',
          description: 'Play sound for important notifications',
          type: 'switch',
        },
      ],
    },
    {
      title: 'AI & Predictions',
      icon: <SettingsIcon />,
      settings: [
        {
          key: 'aiPredictions',
          label: 'AI Predictions',
          description: 'Enable LSTM-based stock predictions',
          type: 'switch',
        },
        {
          key: 'predictionHorizon',
          label: 'Prediction Horizon',
          description: 'Number of days to predict ahead',
          type: 'slider',
          min: 1,
          max: 30,
          step: 1,
        },
        {
          key: 'confidenceThreshold',
          label: 'Confidence Threshold',
          description: 'Minimum confidence level for predictions',
          type: 'slider',
          min: 0.1,
          max: 1.0,
          step: 0.1,
        },
        {
          key: 'autoRetrain',
          label: 'Auto Retrain',
          description: 'Automatically retrain models with new data',
          type: 'switch',
        },
      ],
    },
    {
      title: 'Security & Privacy',
      icon: <Security />,
      settings: [
        {
          key: 'sessionTimeout',
          label: 'Session Timeout',
          description: 'Auto-logout after inactivity (minutes)',
          type: 'slider',
          min: 5,
          max: 120,
          step: 5,
        },
        {
          key: 'dataEncryption',
          label: 'Data Encryption',
          description: 'Encrypt sensitive data in storage',
          type: 'switch',
        },
        {
          key: 'twoFactorAuth',
          label: 'Two-Factor Authentication',
          description: 'Add extra security to your account',
          type: 'switch',
        },
      ],
    },
  ]

  const renderSetting = (setting: any) => {
    switch (setting.type) {
      case 'switch':
        return (
          <FormControlLabel
            control={
              <Switch
                checked={settings[setting.key as keyof typeof settings] as boolean}
                onChange={(e) => handleSettingChange(setting.key, e.target.checked)}
              />
            }
            label={setting.label}
          />
        )
      
      case 'slider':
        return (
          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              {setting.label}: {settings[setting.key as keyof typeof settings]}
              {setting.key === 'refreshInterval' && ' seconds'}
              {setting.key === 'cacheDuration' && ' minutes'}
              {setting.key === 'predictionHorizon' && ' days'}
              {setting.key === 'confidenceThreshold' && '%'}
              {setting.key === 'sessionTimeout' && ' minutes'}
            </Typography>
            <Slider
              value={settings[setting.key as keyof typeof settings] as number}
              onChange={(_, value) => handleSettingChange(setting.key, value)}
              min={setting.min}
              max={setting.max}
              step={setting.step}
              marks={[
                { value: setting.min, label: setting.min.toString() },
                { value: setting.max, label: setting.max.toString() },
              ]}
            />
          </Box>
        )
      
      case 'select':
        return (
          <FormControl fullWidth size="small">
            <InputLabel>{setting.label}</InputLabel>
            <Select
              value={settings[setting.key as keyof typeof settings]}
              onChange={(e) => handleSettingChange(setting.key, e.target.value)}
              label={setting.label}
            >
              {setting.options.map((option: any) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )
      
      default:
        return null
    }
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, background: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)', backgroundClip: 'text', color: 'transparent' }}>
          Settings
        </Typography>
        <Typography variant="h6" sx={{ color: 'text.secondary', mb: 3 }}>
          Customize your trading experience and preferences
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Button
            variant="contained"
            startIcon={<Save />}
            onClick={handleSave}
            sx={{ borderRadius: 2 }}
          >
            Save Settings
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => setResetDialog(true)}
            sx={{ borderRadius: 2 }}
          >
            Reset to Defaults
          </Button>

          <Chip
            icon={<CheckCircle />}
            label="Settings Saved"
            color="success"
            variant="outlined"
            sx={{ ml: 'auto' }}
          />
        </Box>
      </Box>

      {/* Settings Sections */}
      <Grid container spacing={3}>
        {settingSections.map((section, sectionIndex) => (
          <Grid item xs={12} md={6} key={section.title}>
            <Card sx={{ height: '100%' }}>
              <CardHeader
                avatar={
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    {section.icon}
                  </Avatar>
                }
                title={section.title}
                subheader={`Configure ${section.title.toLowerCase()} preferences`}
              />
              <CardContent>
                <List dense>
                  {section.settings.map((setting, index) => (
                    <React.Fragment key={setting.key}>
                      <ListItem sx={{ flexDirection: 'column', alignItems: 'flex-start', py: 2 }}>
                        <Box sx={{ width: '100%' }}>
                          {renderSetting(setting)}
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {setting.description}
                          </Typography>
                        </Box>
                      </ListItem>
                      {index < section.settings.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Advanced Settings */}
      <Card sx={{ mt: 3 }}>
        <CardHeader
          title="Advanced Settings"
          subheader="Expert configuration options"
          avatar={
            <Avatar sx={{ bgcolor: 'warning.main' }}>
              <SettingsIcon />
            </Avatar>
          }
        />
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Data Source:</strong> Currently using {settings.dataSource}. 
                  Consider switching to a premium data source for better reliability and speed.
                </Typography>
              </Alert>
              
              <Alert severity="warning" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Cache Settings:</strong> Caching is enabled for {settings.cacheDuration} minutes. 
                  Increase duration for better performance but less real-time data.
                </Typography>
              </Alert>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Alert severity="success" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>AI Predictions:</strong> LSTM model is {settings.aiPredictions ? 'enabled' : 'disabled'}. 
                  Predictions are generated for {settings.predictionHorizon} days ahead.
                </Typography>
              </Alert>
              
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Security:</strong> Session timeout is set to {settings.sessionTimeout} minutes. 
                  Data encryption is {settings.dataEncryption ? 'enabled' : 'disabled'}.
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Save Confirmation Dialog */}
      <Dialog open={saveDialog} onClose={() => setSaveDialog(false)}>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CheckCircle sx={{ mr: 2, color: 'success.main' }} />
            Settings Saved
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            Your settings have been saved successfully. Some changes may require a page refresh to take effect.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSaveDialog(false)} variant="contained">
            OK
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reset Confirmation Dialog */}
      <Dialog open={resetDialog} onClose={() => setResetDialog(false)}>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Warning sx={{ mr: 2, color: 'warning.main' }} />
            Reset Settings
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to reset all settings to their default values? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialog(false)}>
            Cancel
          </Button>
          <Button onClick={handleReset} variant="contained" color="error">
            Reset
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Settings
