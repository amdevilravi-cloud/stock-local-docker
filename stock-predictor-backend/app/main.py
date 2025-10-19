from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import history, indicators, signals, market_overview, lstm

app = FastAPI(
    title="Stock Predictor Backend",
    description="Backend for stock data, indicators, and alerts.",
    version="0.1.0"
)

# Allow frontend (React) to access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes

# Expose backend routes under /api so frontend can proxy requests to /api/*
app.include_router(history.router, prefix="/api")
app.include_router(indicators.router, prefix="/api")
app.include_router(signals.router, prefix="/api")
app.include_router(market_overview.router, prefix="/api")
app.include_router(lstm.router, prefix="/api")

@app.get("/")
def root():
    return {"message": "Stock Predictor Backend is running 🚀"}
