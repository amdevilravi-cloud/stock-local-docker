from fastapi import APIRouter, HTTPException
from app.services import data_fetcher, indicators
import pandas as pd

router = APIRouter(prefix="/indicators", tags=["Indicators"])

@router.get("/{symbol}")
def get_indicators(symbol: str, period: str = "3mo", interval: str = "1d"):
    data = data_fetcher.get_history(symbol, period, interval)
    if not data:
        raise HTTPException(status_code=404, detail="No data found")
    df = pd.DataFrame(data)
    df["Close"] = df["close"]
    result = indicators.compute_indicators(df)
    return result
