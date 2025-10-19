from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List
import uvicorn
from app.train import Trainer
from app.predict import Predictor
from app.backtest import Backtester

app = FastAPI(title="Stock Predictor LSTM (Multi-stock + indicators + backtest)")

# single global trainer/predictor instances (simple for demo)
trainer = Trainer()
predictor = Predictor()
backtester = Backtester()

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

@app.post('/train')
def train(req: TrainRequest):
    try:
        result = trainer.run_training(
            tickers=req.tickers,
            start=req.start_date,
            end=req.end_date,
            window=req.window,
            epochs=req.epochs,
            batch_size=req.batch_size,
        )
        return {"status": "ok", "trained_on": req.tickers, "metrics": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post('/predict')
def predict(req: PredictRequest):
    try:
        preds = predictor.predict_bulk(tickers=req.tickers, horizon=req.horizon, window=req.window)
        return {"status": "ok", "predictions": preds}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post('/backtest')
def run_backtest(req: BacktestRequest):
    try:
        report = backtester.run(
            tickers=req.tickers,
            start=req.start_date,
            end=req.end_date,
            initial_cash=req.initial_cash,
            threshold=req.threshold,
            window=req.window,
        )
        return {"status": "ok", "report": report}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get('/')
def root():
    return {"message": "LSTM Stock Predictor Service is running 🚀", "status": "healthy"}

if __name__ == '__main__':
    uvicorn.run(app, host='0.0.0.0', port=8000)
