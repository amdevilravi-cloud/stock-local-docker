import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { marketAPI } from '@/services/api'

interface StocksState {
  loading: boolean
  marketOverview: any | null
}

const initialState: StocksState = {
  loading: false,
  marketOverview: null,
}

export const fetchMarketOverview = createAsyncThunk(
  'stocks/fetchMarketOverview',
  async () => {
    const res = await marketAPI.getMarketOverview()
    return res.data
  }
)

const stocksSlice = createSlice({
  name: 'stocks',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMarketOverview.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchMarketOverview.fulfilled, (state, action) => {
        state.loading = false
        state.marketOverview = action.payload
      })
      .addCase(fetchMarketOverview.rejected, (state) => {
        state.loading = false
      })
  },
})

export const { setLoading } = stocksSlice.actions
export default stocksSlice.reducer
