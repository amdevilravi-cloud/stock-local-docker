import yfinance as yf
import pandas as pd
from datetime import datetime, timedelta

def get_history(symbol: str, period: str = "1mo", interval: str = "1d"):
    """
    Fetch historical OHLCV data for a given symbol using yfinance.
    """
    ticker = yf.Ticker(symbol)
    df = ticker.history(period=period, interval=interval)
    if df.empty:
        return []
    df.reset_index(inplace=True)
    df.rename(columns={"Date": "date"}, inplace=True)
    df["date"] = pd.to_datetime(df["date"])
    records = [
        {
            "time": int(row.date.timestamp()),
            "open": round(row.Open, 2),
            "high": round(row.High, 2),
            "low": round(row.Low, 2),
            "close": round(row.Close, 2),
            "volume": int(row.Volume),
        }
        for row in df.itertuples()
    ]
    return records
