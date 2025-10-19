# Stock Local Docker - Complete Stock Prediction System

A comprehensive microservices-based stock prediction system with real-time data, technical analysis, LSTM predictions, and interactive dashboard.

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend Layer                          │
│  ┌─────────────────┐    ┌─────────────────┐                   │
│  │ React Dashboard │────│  Nginx Proxy    │                   │
│  │   (Port 80)     │    │   (Port 80)     │                   │
│  └─────────────────┘    └─────────────────┘                   │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Backend Services                          │
│  ┌─────────────────┐              ┌─────────────────┐          │
│  │ Stock Backend   │              │ LSTM Predictor  │          │
│  │ API (Port 8000) │              │ (Port 8001)     │          │
│  │                 │              │                 │          │
│  │ • History       │              │ • Training      │          │
│  │ • Indicators    │              │ • Prediction    │          │
│  │ • Signals       │              │ • Backtesting   │          │
│  │ • Market Data   │              │                 │          │
│  └─────────────────┘              └─────────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Data Sources                              │
│  ┌─────────────────┐              ┌─────────────────┐          │
│  │   yfinance API  │              │   Market Data   │          │
│  │                 │              │                 │          │
│  │ • Real-time     │              │ • Historical    │          │
│  │ • Historical    │              │ • Technical     │          │
│  │ • Technical     │              │ • Indicators    │          │
│  └─────────────────┘              └─────────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ML Components                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ Training        │  │ Prediction      │  │ Backtesting     │ │
│  │ Pipeline        │  │ Engine          │  │ Engine          │ │
│  │                 │  │                 │  │                 │ │
│  │ • Data Prep     │  │ • LSTM Model    │  │ • Strategy      │ │
│  │ • Model Train   │  │ • Forecasting   │  │ • Performance   │ │
│  │ • Validation    │  │ • Multi-step    │  │ • Risk Analysis │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Model Storage                               │
│  ┌─────────────────┐              ┌─────────────────┐          │
│  │ Saved Models    │              │ Model Scalers   │          │
│  │ (.pt files)     │              │ (.save files)   │          │
│  └─────────────────┘              └─────────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 System Flow Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant N as Nginx
    participant B as Backend API
    participant L as LSTM Service
    participant Y as yfinance
    
    U->>F: Access Dashboard
    F->>N: Request Market Data
    N->>B: Proxy to /api/market-overview
    B->>Y: Fetch Stock Data
    Y-->>B: Return Data
    B-->>N: Market Overview
    N-->>F: Display Data
    
    U->>F: Request Predictions
    F->>L: POST /predict
    L->>Y: Fetch Historical Data
    Y-->>L: Return Data
    L->>L: Run LSTM Model
    L-->>F: Predictions
    
    U->>F: Request Training
    F->>L: POST /train
    L->>Y: Fetch Training Data
    Y-->>L: Return Data
    L->>L: Train LSTM Model
    L->>L: Save Model
    L-->>F: Training Results
```

## 📁 Project Structure

```
stock-local-docker/
├── 📁 stock-predictor-backend/          # Main API Service
│   ├── 📁 app/
│   │   ├── 📁 routers/                  # API Endpoints
│   │   │   ├── history.py              # Stock history data
│   │   │   ├── indicators.py           # Technical indicators
│   │   │   ├── signals.py              # Trading signals
│   │   │   └── market_overview.py      # Market overview
│   │   ├── 📁 services/                 # Business Logic
│   │   │   ├── data_fetcher.py         # Data fetching
│   │   │   ├── indicators.py           # Indicator calculations
│   │   │   └── signals.py              # Signal generation
│   │   └── main.py                     # FastAPI app
│   ├── Dockerfile
│   └── requirements.txt
│
├── 📁 stock-predictor-lstm-multistoc/   # ML Prediction Service
│   ├── 📁 app/
│   │   ├── main.py                     # LSTM API endpoints
│   │   ├── model.py                    # LSTM model definition
│   │   ├── train.py                    # Training pipeline
│   │   ├── predict.py                  # Prediction engine
│   │   ├── backtest.py                 # Backtesting
│   │   ├── dataset.py                  # Data preprocessing
│   │   └── utils.py                    # Utilities
│   ├── 📁 models/                      # Saved ML models
│   ├── Dockerfile
│   └── requirements.txt
│
├── 📁 stock-track-dashboard/            # React Frontend
│   ├── 📁 src/
│   │   ├── 📁 components/              # React components
│   │   │   ├── 📁 charts/              # Chart components
│   │   │   ├── 📁 layout/              # Layout components
│   │   │   ├── 📁 market/              # Market components
│   │   │   └── 📁 ui/                  # UI components
│   │   ├── 📁 pages/                   # Page components
│   │   ├── 📁 services/                # API services
│   │   ├── 📁 store/                   # State management
│   │   └── main.tsx                    # App entry point
│   ├── 📁 nginx/                       # Nginx configuration
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml                  # Orchestration
└── README.md                          # This file
```

## 🚀 Services & Endpoints

### 1. Stock Backend API (Port 8000)
**Base URL**: `http://localhost:8000`

| Endpoint | Method | Description | Parameters |
|----------|--------|-------------|------------|
| `/` | GET | Health check | - |
| `/api/history/{symbol}` | GET | Stock price history | `symbol`, `period`, `interval` |
| `/api/indicators/{symbol}` | GET | Technical indicators | `symbol`, `period`, `interval` |
| `/api/signals/{symbol}` | GET | Trading signals | `symbol` |
| `/api/market-overview` | GET | Market overview | - |

### 2. LSTM Predictor Service (Port 8001)
**Base URL**: `http://localhost:8001`

| Endpoint | Method | Description | Request Body |
|----------|--------|-------------|--------------|
| `/train` | POST | Train LSTM model | `tickers`, `start_date`, `end_date`, `window`, `epochs`, `batch_size` |
| `/predict` | POST | Get predictions | `tickers`, `horizon`, `window` |
| `/backtest` | POST | Run backtest | `tickers`, `start_date`, `end_date`, `initial_cash`, `threshold`, `window` |

### 3. React Dashboard (Port 80)
**URL**: `http://localhost`

- Interactive stock charts
- Market overview dashboard
- Real-time data display
- Technical indicators visualization

## 🛠️ How to Run Locally

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- Python 3.9+ (for local development)

### Option 1: Docker Compose (Recommended)

1. **Clone and navigate to project:**
   ```bash
   cd /Users/workspace/Desktop/workspace/stock-local-docker
   ```

2. **Start all services:**
   ```bash
   docker-compose up --build
   ```

3. **Access the applications:**
   - Dashboard: http://localhost
   - Backend API: http://localhost:8000
   - LSTM API: http://localhost:8001
   - API Docs: http://localhost:8000/docs

### Option 2: Local Development

#### Backend API
```bash
cd stock-predictor-backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

#### LSTM Service
```bash
cd stock-predictor-lstm-multistoc
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

#### Frontend Dashboard
```bash
cd stock-track-dashboard
npm install
npm run dev
```

## 🔧 Configuration

### Environment Variables
- `VITE_API_URL`: Frontend API base URL (default: `http://backend:8000`)
- `API_BASE_URL`: Backend API base URL (default: `/api`)

### Docker Services
- **backend**: Stock data and indicators API
- **lstm-predictor**: Machine learning predictions
- **frontend**: React dashboard with Nginx

## 📊 Features

### Backend API Features
- ✅ Real-time stock data fetching
- ✅ Technical indicators (RSI, MACD, SMA)
- ✅ Trading signals generation
- ✅ Market overview with top gainers/losers
- ✅ CORS enabled for frontend integration

### LSTM Service Features
- ✅ Multi-stock LSTM training
- ✅ Technical indicators integration
- ✅ Autoregressive predictions
- ✅ Backtesting with Backtrader
- ✅ Model persistence

### Frontend Features
- ✅ Interactive stock charts
- ✅ Real-time market data
- ✅ Responsive design
- ✅ Technical indicators display
- ✅ Market overview dashboard

## 🐛 Troubleshooting

### Common Issues

1. **Port conflicts:**
   ```bash
   # Check if ports are in use
   lsof -i :8000
   lsof -i :8001
   lsof -i :80
   ```

2. **Docker build failures:**
   ```bash
   # Clean and rebuild
   docker-compose down
   docker system prune -f
   docker-compose up --build
   ```

3. **API connection issues:**
   - Check if services are running: `docker-compose ps`
   - Check logs: `docker-compose logs [service-name]`
   - Verify network connectivity between services

4. **Frontend not loading data:**
   - Check browser console for CORS errors
   - Verify API endpoints are accessible
   - Check nginx proxy configuration

### Health Checks
- Backend: `curl http://localhost:8000/`
- LSTM: `curl http://localhost:8001/`
- Frontend: `curl http://localhost/`

## 📈 Performance Notes

- **Backend API**: Optimized for real-time data with caching
- **LSTM Service**: CPU-optimized, can be enhanced with GPU
- **Frontend**: Built with Vite for fast development and production builds
- **Nginx**: Configured for efficient static file serving and API proxying

## 🔒 Security Considerations

- CORS is enabled for development (restrict in production)
- No authentication implemented (add for production)
- API endpoints are public (implement rate limiting)
- Model files are stored locally (use secure storage in production)

## 📝 Next Steps

See `TODO.md` for detailed improvement tasks and endpoint integration fixes.
