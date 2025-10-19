import pandas as pd
import numpy as np
import yfinance as yf
from ta.momentum import RSIIndicator
from ta.trend import SMAIndicator, MACD


def download_data(tickers, start, end):
    all_data = {}
    for t in tickers:
        df = yf.download(t, start=start, end=end, progress=False)
        if df.empty:
            raise ValueError(f"No data for {t} in range {start} to {end}")
        df = df[['Open', 'High', 'Low', 'Close', 'Volume']].copy()
        df.dropna(inplace=True)
        all_data[t] = df
    return all_data


def add_technical_indicators(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    # Simple Moving Average 10
    sma10 = SMAIndicator(df['Close'], window=10).sma_indicator()
    sma30 = SMAIndicator(df['Close'], window=30).sma_indicator()
    rsi = RSIIndicator(df['Close'], window=14).rsi()
    macd = MACD(df['Close']).macd()

    df['sma10'] = sma10
    df['sma30'] = sma30
    df['rsi'] = rsi
    df['macd'] = macd

    # Percent change returns
    df['ret_1'] = df['Close'].pct_change(1)
    df['ret_5'] = df['Close'].pct_change(5)

    df = df.bfill().ffill()
    return df
