from fastapi import APIRouter, HTTPException
from app.services import data_fetcher

router = APIRouter(prefix="/history", tags=["History"])

@router.get("/{symbol}")
def get_stock_history(symbol: str, period: str = "1mo", interval: str = "1d"):
    data = data_fetcher.get_history(symbol, period, interval)
    if not data:
        raise HTTPException(status_code=404, detail="No data found")
    return data
