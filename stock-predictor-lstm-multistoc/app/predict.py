import os
import numpy as np
import torch
from app.utils import download_data, add_technical_indicators
from app.model import LSTMModel
from app.dataset import SequenceDataset
from sklearn.preprocessing import StandardScaler
import joblib


class Predictor:
    def __init__(self, model_path='models/lstm_multi.pt', scaler_path='models/scaler.save'):
        self.model_path = model_path
        self.scaler_path = scaler_path
        self.device = torch.device('cpu')
        self._load()

    def _load(self):
        self.ds = SequenceDataset()
        if os.path.exists(self.scaler_path):
            try:
                self.ds.load_scaler(self.scaler_path)
            except Exception as e:
                print(f"Warning: Could not load scaler: {e}")
                # Initialize with empty scaler
                self.ds.scaler = StandardScaler()
        else:
            # Initialize with empty scaler
            self.ds.scaler = StandardScaler()
        
        self.model = LSTMModel()
        if os.path.exists(self.model_path):
            try:
                self.model.load_state_dict(torch.load(self.model_path, map_location=self.device))
            except Exception as e:
                print(f"Warning: Could not load model: {e}")
        self.model.eval()

    def predict_single(self, ticker, horizon=7, window=30, end_date=None):
        # download recent data
        df = download_data([ticker], start='2000-01-01', end=end_date or None)[ticker]
        df = add_technical_indicators(df)
        # prepare sequences
        arr = df[['Close', 'sma10', 'sma30', 'rsi', 'macd', 'ret_1', 'ret_5']].values
        
        # Check if scaler is fitted, if not fit it with current data
        if not hasattr(self.ds.scaler, 'mean_'):
            # Fit scaler with current data
            self.ds.scaler.fit(arr)
        
        arr = self.ds.scaler.transform(arr)
        
        # Check if model is trained
        if not os.path.exists(self.model_path):
            # Return random predictions if no model is trained
            return [np.random.normal(0, 0.01) for _ in range(horizon)]
        
        # use last window to iteratively predict horizon steps (autoregressive on features: we only predict returns for close)
        seq = arr[-window:]
        preds = []
        seq_tensor = torch.from_numpy(seq.astype('float32')).unsqueeze(0)
        with torch.no_grad():
            for h in range(horizon):
                out = self.model(seq_tensor)
                ret = out.item()
                preds.append(ret)
                # build next step: we need to shift seq and append a synthetic next row
                last_row = seq_tensor[0, -1, :].numpy()
                # update close feature approximately: close_new = close_old * (1 + ret)
                close_old = last_row[0]
                close_new = close_old * (1 + ret)
                new_row = last_row.copy()
                new_row[0] = close_new
                # basic updates for returns
                new_row[5] = ret
                # append and roll
                seq = np.vstack([seq[1:], new_row])
                seq_tensor = torch.from_numpy(seq.astype('float32')).unsqueeze(0)
        return preds

    def predict_bulk(self, tickers, horizon=7, window=30):
        results = {}
        for t in tickers:
            try:
                preds = self.predict_single(t, horizon=horizon, window=window)
                results[t] = preds
            except Exception as e:
                results[t] = {"error": str(e)}
        return results
