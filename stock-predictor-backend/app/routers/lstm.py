from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
import httpx
import asyncio

router = APIRouter(prefix="/lstm", tags=["LSTM Predictions"])

# LSTM service URL (when running in Docker)
LSTM_SERVICE_URL = "http://lstm-predictor:8000"

class TrainRequest(BaseModel):
    tickers: List[str]
    start_date: str
    end_date: str
    window: int = 30
    epochs: int = 20
    batch_size: int = 64

class PredictRequest(BaseModel):
    tickers: List[str]
    horizon: int = 7
    window: int = 30

class BacktestRequest(BaseModel):
    tickers: List[str]
    start_date: str
    end_date: str
    initial_cash: float = 100000
    threshold: float = 0.001
    window: int = 30

async def call_lstm_service(endpoint: str, data: dict) -> dict:
    """Helper function to call LSTM service"""
    try:
        async with httpx.AsyncClient(timeout=300.0) as client:
            response = await client.post(f"{LSTM_SERVICE_URL}{endpoint}", json=data)
            response.raise_for_status()
            return response.json()
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="LSTM service timeout")
    except httpx.ConnectError:
        raise HTTPException(status_code=503, detail="LSTM service unavailable")
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=f"LSTM service error: {e.response.text}")

@router.post("/train")
async def train_model(request: TrainRequest):
    """Train LSTM model on multiple stocks"""
    try:
        result = await call_lstm_service("/train", request.dict())
        return {
            "status": "success",
            "message": "Model training completed",
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")

@router.post("/predict")
async def predict_stocks(request: PredictRequest):
    """Get stock predictions from LSTM model"""
    try:
        result = await call_lstm_service("/predict", request.dict())
        return {
            "status": "success",
            "message": "Predictions generated",
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@router.post("/backtest")
async def run_backtest(request: BacktestRequest):
    """Run backtest using LSTM predictions"""
    try:
        result = await call_lstm_service("/backtest", request.dict())
        return {
            "status": "success",
            "message": "Backtest completed",
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backtest failed: {str(e)}")

@router.get("/health")
async def lstm_health_check():
    """Check LSTM service health"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{LSTM_SERVICE_URL}/")
            response.raise_for_status()
            return {"status": "healthy", "lstm_service": "available"}
    except Exception as e:
        return {"status": "unhealthy", "lstm_service": "unavailable", "error": str(e)}
