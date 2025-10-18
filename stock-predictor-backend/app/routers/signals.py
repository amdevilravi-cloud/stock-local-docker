from fastapi import APIRouter
from app.services import data_fetcher, indicators
import pandas as pd

router = APIRouter(prefix="/signals", tags=["Signals"])

@router.get("/{symbol}")
def get_signals(symbol: str):
    data = data_fetcher.get_history(symbol, period="3mo")
    df = pd.DataFrame(data)
    df["Close"] = df["close"]
    ind = indicators.compute_indicators(df)
    signal = None
    if ind["RSI_14"] < 30:
        signal = "BUY (Oversold)"
    elif ind["RSI_14"] > 70:
        signal = "SELL (Overbought)"
    else:
        signal = "HOLD"

    return {"symbol": symbol.upper(), "signal": signal, "indicators": ind}
