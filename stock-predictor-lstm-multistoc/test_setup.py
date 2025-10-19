#!/usr/bin/env python3
"""
Simple test script to verify the LSTM stock predictor setup
"""

import sys
import os

def test_imports():
    """Test if all required modules can be imported"""
    try:
        import fastapi
        import uvicorn
        import yfinance
        import pandas
        import numpy
        import sklearn
        import torch
        import joblib
        import backtrader
        import matplotlib
        import ta
        import requests
        print("✅ All required packages imported successfully")
        return True
    except ImportError as e:
        print(f"❌ Import error: {e}")
        return False

def test_app_structure():
    """Test if all app modules can be imported"""
    try:
        sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))
        from app.utils import download_data, add_technical_indicators
        from app.dataset import SequenceDataset
        from app.model import LSTMModel
        from app.train import Trainer
        from app.predict import Predictor
        from app.backtest import Backtester
        print("✅ All app modules imported successfully")
        return True
    except ImportError as e:
        print(f"❌ App module import error: {e}")
        return False

def test_data_download():
    """Test basic data download functionality"""
    try:
        sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))
        from app.utils import download_data, add_technical_indicators
        
        # Test with a simple ticker
        data = download_data(['AAPL'], '2023-01-01', '2023-01-31')
        if 'AAPL' in data and not data['AAPL'].empty:
            df = add_technical_indicators(data['AAPL'])
            print("✅ Data download and technical indicators working")
            return True
        else:
            print("❌ No data downloaded")
            return False
    except Exception as e:
        print(f"❌ Data download test failed: {e}")
        return False

def main():
    """Run all tests"""
    print("🧪 Testing LSTM Stock Predictor Setup...")
    print("=" * 50)
    
    tests = [
        test_imports,
        test_app_structure,
        test_data_download
    ]
    
    passed = 0
    for test in tests:
        if test():
            passed += 1
        print()
    
    print("=" * 50)
    print(f"Tests passed: {passed}/{len(tests)}")
    
    if passed == len(tests):
        print("🎉 All tests passed! Setup is ready.")
        print("\nNext steps:")
        print("1. Run: docker-compose up --build lstm-predictor")
        print("2. Visit: http://localhost:8001/docs")
        print("3. Try training with: curl -X POST 'http://localhost:8001/train' -H 'Content-Type: application/json' -d '{\"tickers\":[\"AAPL\"],\"start_date\":\"2023-01-01\",\"end_date\":\"2023-12-31\"}'")
    else:
        print("❌ Some tests failed. Please check the errors above.")
        sys.exit(1)

if __name__ == "__main__":
    main()
