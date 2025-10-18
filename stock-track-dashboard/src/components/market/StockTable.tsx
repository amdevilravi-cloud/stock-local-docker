import React, { useEffect, useState } from 'react'
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, TableFooter, TablePagination, Box } from '@mui/material'
import { marketAPI } from '@/services/api'

interface StockTableProps {
  stocks?: any[]
  onSelect?: (symbol: string) => void
  selectedSymbol?: string
}

const StockTable: React.FC<StockTableProps> = ({ stocks = [], onSelect, selectedSymbol }) => {
  const [rows, setRows] = useState<any[]>(stocks)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadCounter, setReloadCounter] = useState(0)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  useEffect(() => {
    let mounted = true
    async function load() {
      if (stocks && stocks.length > 0) {
        setRows(stocks)
        return
      }
      setError(null)
      setLoading(true)
      try {
        const res = await marketAPI.getMarketOverview()
        // combine categories into a single list
        const body = res.data || {}
        const all = [
          ...(body.tech_stocks || []),
          ...(body.etfs || []),
          ...(body.crypto || []),
        ]
        if (mounted) setRows(all)
      } catch (e: any) {
        console.error('Failed to load market overview for table', e)
        if (mounted) setError(e?.message || 'Failed to load market overview')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [stocks, reloadCounter])

  return (
    <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell>Symbol</TableCell>
            <TableCell>Name</TableCell>
            <TableCell align="right">Price</TableCell>
            <TableCell align="right">Change</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={4}><Typography>Loading...</Typography></TableCell>
            </TableRow>
          ) : error ? (
              <TableRow>
                <TableCell colSpan={4}>
                  <Typography color="error">{error}</Typography>
                  <Typography sx={{ mt: 1, cursor: 'pointer', color: 'primary.main' }} onClick={() => { setError(null); setReloadCounter(c => c + 1); }}>Retry</Typography>
                </TableCell>
              </TableRow>
          ) : (
              (rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)).map((s) => (
                <TableRow
                  key={s.symbol}
                  hover
                  selected={selectedSymbol === s.symbol}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => onSelect?.(s.symbol)}
                >
                  <TableCell>{s.symbol}</TableCell>
                  <TableCell>{s.name || s.symbol}</TableCell>
                  <TableCell align="right">{s.price}</TableCell>
                  <TableCell align="right">{(s.percentChange||0).toFixed(2)}%</TableCell>
                </TableRow>
              ))
            )}
        </TableBody>
          <TableFooter>
            <TableRow>
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                count={rows.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(_e, newPage) => setPage(newPage)}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0) }}
                component="div"
              />
            </TableRow>
          </TableFooter>
      </Table>
    </TableContainer>
  )
}

export default StockTable
