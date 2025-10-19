import React, { forwardRef, useRef, useEffect } from 'react'
import { Box, BoxProps } from '@mui/material'

interface SafeScrollBoxProps extends BoxProps {
  children: React.ReactNode
}

const SafeScrollBox = forwardRef<HTMLDivElement, SafeScrollBoxProps>(
  ({ children, sx, ...props }, ref) => {
    const internalRef = useRef<HTMLDivElement>(null)
    const scrollRef = ref || internalRef

    useEffect(() => {
      const element = (scrollRef as React.RefObject<HTMLDivElement>).current
      if (!element) return

      // Add error handling for scroll events
      const handleScrollError = (event: Event) => {
        if (event.target === element) {
          event.stopPropagation()
        }
      }

      element.addEventListener('scroll', handleScrollError, { passive: true })
      
      return () => {
        element.removeEventListener('scroll', handleScrollError)
      }
    }, [scrollRef])

    return (
      <Box
        ref={scrollRef}
        sx={{
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '3px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: 'rgba(255,255,255,0.3)',
          },
          ...sx,
        }}
        {...props}
      >
        {children}
      </Box>
    )
  }
)

SafeScrollBox.displayName = 'SafeScrollBox'

export default SafeScrollBox
