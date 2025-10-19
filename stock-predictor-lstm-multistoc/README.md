# Stock Predictor LSTM Multi-stock

This project provides a complete pipeline to train an LSTM model over multiple stock tickers with technical indicators, expose a FastAPI with endpoints for training/prediction, and includes backtesting functionality using Backtrader.

## Features

- **Multi-stock LSTM Model**: Train on multiple tickers simultaneously
- **Technical Indicators**: SMA, RSI, MACD, and return features
- **FastAPI Endpoints**: `/train`, `/predict`, `/backtest`
- **Backtesting**: Simple strategy based on predicted returns
- **Docker Support**: Containerized for easy deployment

## Project Structure

```
stock-predictor-lstm-multistoc/
├── app/
│   ├── __init__.py
│   ├── main.py          # FastAPI application
│   ├── utils.py         # Data download and technical indicators
│   ├── dataset.py       # Sequence building and scaling
│   ├── model.py         # LSTM model definition
│   ├── train.py         # Training pipeline
│   ├── predict.py       # Prediction functionality
│   └── backtest.py      # Backtesting with Backtrader
├── models/              # Saved models and scalers
├── requirements.txt     # Python dependencies
├── Dockerfile          # Container configuration
└── README.md           # This file
```

## Quick Start

### Option 1: Docker (Recommended)

1. **Build and run with Docker Compose:**
   ```bash
   cd /Users/workspace/Desktop/workspace/stock-local-docker
   docker-compose up --build lstm-predictor
   ```

2. **Access the API:**
   - API will be available at `http://localhost:8001`
   - Interactive docs at `http://localhost:8001/docs`

### Option 2: Local Development

1. **Create virtual environment:**
   ```bash
   cd stock-predictor-lstm-multistoc
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application:**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

## API Usage

### 1. Train the Model

```bash
curl -X POST "http://localhost:8001/train" \
  -H "Content-Type: application/json" \
  -d '{
    "tickers": ["AAPL", "GOOGL", "MSFT"],
    "start_date": "2020-01-01",
    "end_date": "2023-12-31",
    "window": 30,
    "epochs": 20,
    "batch_size": 64
  }'
```

### 2. Make Predictions

```bash
curl -X POST "http://localhost:8001/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "tickers": ["AAPL", "GOOGL"],
    "horizon": 7,
    "window": 30
  }'
```

### 3. Run Backtest

```bash
curl -X POST "http://localhost:8001/backtest" \
  -H "Content-Type: application/json" \
  -d '{
    "tickers": ["AAPL", "GOOGL"],
    "start_date": "2023-01-01",
    "end_date": "2023-12-31",
    "initial_cash": 100000,
    "threshold": 0.001,
    "window": 30
  }'
```

## Model Architecture

- **Input Features**: Close price, SMA(10), SMA(30), RSI(14), MACD, 1-day return, 5-day return
- **LSTM Layers**: 2 layers with 64 hidden units each
- **Dropout**: 0.1 for regularization
- **Output**: Next-day return prediction

## Technical Indicators

- **SMA(10)**: 10-day Simple Moving Average
- **SMA(30)**: 30-day Simple Moving Average  
- **RSI(14)**: 14-day Relative Strength Index
- **MACD**: Moving Average Convergence Divergence
- **Returns**: 1-day and 5-day percentage returns

## Backtesting Strategy

The backtesting uses a simple strategy:
- **Buy**: When predicted return > threshold
- **Sell**: When predicted return < -threshold
- **Position Sizing**: Uses all available cash

## Important Notes

⚠️ **This is an educational project. For production use:**

- Add realistic transaction costs and slippage
- Implement more sophisticated risk management
- Use proper time-series cross-validation
- Add model persistence and versioning
- Consider GPU acceleration for training
- Implement more robust backtesting strategies

## Dependencies

- **FastAPI**: Web framework
- **PyTorch**: Deep learning framework
- **yfinance**: Stock data download
- **pandas/numpy**: Data manipulation
- **scikit-learn**: Data preprocessing
- **backtrader**: Backtesting framework
- **ta**: Technical analysis library

## Troubleshooting

1. **Memory Issues**: Reduce batch_size or window size
2. **No Data**: Check ticker symbols and date ranges
3. **Model Not Found**: Train the model first before predicting
4. **Docker Issues**: Ensure Docker is running and ports are available

## Next Steps

- [ ] Add GPU support for training
- [ ] Implement multi-asset portfolio backtesting
- [ ] Add prediction confidence intervals
- [ ] Create web UI for model management
- [ ] Add more technical indicators
- [ ] Implement model ensemble methods
