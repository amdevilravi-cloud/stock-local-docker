
from fastapi import APIRouter, HTTPException
import yfinance as yf
from typing import List, Dict, Any
import asyncio
from concurrent.futures import ThreadPoolExecutor

router = APIRouter()
executor = ThreadPoolExecutor(max_workers=4)

def get_stock_info(symbol: str) -> Dict[str, Any]:
    try:
        ticker = yf.Ticker(symbol)
        info = ticker.info
        return {
            "symbol": symbol,
            "price": info.get("regularMarketPrice", 0),
            "change": info.get("regularMarketChange", 0),
            "volume": info.get("regularMarketVolume", 0),
            "percentChange": info.get("regularMarketChangePercent", 0),
            "dayHigh": info.get("dayHigh", 0),
            "dayLow": info.get("dayLow", 0),
        }
    except Exception as e:
        print(f"Error fetching {symbol}: {str(e)}")
        return None

async def get_multi_stock_info(symbols: List[str]) -> List[Dict[str, Any]]:
    loop = asyncio.get_event_loop()
    tasks = []
    for symbol in symbols:
        task = loop.run_in_executor(executor, get_stock_info, symbol)
        tasks.append(task)
    
    results = await asyncio.gather(*tasks)
    return [r for r in results if r is not None]

# Common stock lists
TECH_STOCKS = ["AAPL", "MSFT", "GOOGL", "AMZN", "META", "NVDA", "TSLA"]
POPULAR_ETFS = ["SPY", "QQQ", "IWM", "VTI", "VOO", "DIA", "XLK"]
CRYPTO_SYMBOLS = ["BTC-USD", "ETH-USD", "USDT-USD", "BNB-USD", "SOL-USD"]

@router.get("/market-overview")
async def get_market_overview():
    try:
        # Fetch data for different categories in parallel
        tech_data = await get_multi_stock_info(TECH_STOCKS)
        etf_data = await get_multi_stock_info(POPULAR_ETFS)
        crypto_data = await get_multi_stock_info(CRYPTO_SYMBOLS)
        
        # Sort each category by percent change
        tech_data.sort(key=lambda x: x["percentChange"], reverse=True)
        etf_data.sort(key=lambda x: x["percentChange"], reverse=True)
        crypto_data.sort(key=lambda x: x["percentChange"], reverse=True)
        
        # Find top gainers and losers across all stocks
        all_stocks = tech_data + etf_data + crypto_data
        gainers = sorted(all_stocks, key=lambda x: x["percentChange"], reverse=True)[:10]
        losers = sorted(all_stocks, key=lambda x: x["percentChange"])[:10]
        
        return {
            "tech_stocks": tech_data,
            "etfs": etf_data,
            "crypto": crypto_data,
            "top_gainers": gainers,
            "top_losers": losers
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch market data: {str(e)}")
