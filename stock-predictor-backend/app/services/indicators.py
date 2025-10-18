import pandas as pd

def sma(series, period=14):
    return series.rolling(window=period).mean()

def rsi(series, period=14):
    delta = series.diff()
    gain = delta.where(delta > 0, 0.0)
    loss = -delta.where(delta < 0, 0.0)
    avg_gain = gain.rolling(period).mean()
    avg_loss = loss.rolling(period).mean()
    rs = avg_gain / avg_loss
    return 100 - (100 / (1 + rs))

def macd(series, fast=12, slow=26, signal=9):
    ema_fast = series.ewm(span=fast, adjust=False).mean()
    ema_slow = series.ewm(span=slow, adjust=False).mean()
    macd_line = ema_fast - ema_slow
    signal_line = macd_line.ewm(span=signal, adjust=False).mean()
    return macd_line, signal_line

def compute_indicators(df: pd.DataFrame):
    df = df.copy()
    df["SMA_14"] = sma(df["Close"], 14)
    df["RSI_14"] = rsi(df["Close"], 14)
    df["MACD"], df["MACD_Signal"] = macd(df["Close"])
    latest = df.iloc[-1]
    return {
        "SMA_14": round(latest.SMA_14, 2),
        "RSI_14": round(latest.RSI_14, 2),
        "MACD": round(latest.MACD, 2),
        "MACD_Signal": round(latest.MACD_Signal, 2),
    }
