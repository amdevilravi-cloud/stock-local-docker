import React from 'react'
import { Paper, Typography, Box } from '@mui/material'

interface SectionCardProps {
  title: string
  subtitle?: string
  icon?: React.ReactNode
  metric?: React.ReactNode
  sx?: any
  children?: React.ReactNode
}

const SectionCard: React.FC<SectionCardProps> = ({ title, subtitle, icon, metric, sx, children }) => {
  return (
    <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', ...sx }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {icon}
          <Box>
            <Typography variant="subtitle1">{title}</Typography>
            {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
          </Box>
        </Box>
        {metric && <Box>{metric}</Box>}
      </Box>
      <Box sx={{ flex: 1, minHeight: 0 }}>{children}</Box>
    </Paper>
  )
}

export default SectionCard
