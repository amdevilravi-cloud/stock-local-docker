import numpy as np
from sklearn.preprocessing import StandardScaler
import joblib


class SequenceDataset:
    """
    Builds sequences for multi-stock model.
    Each sequence: window x n_features
    Labels: next-day return (or horizon return) for the stock
    """
    def __init__(self, window=30):
        self.window = window
        self.scaler = StandardScaler()

    def fit_transform(self, dfs: dict):
        # dfs: {ticker: pd.DataFrame}
        # concatenate features across tickers for scaler fit
        frames = []
        for t, df in dfs.items():
            features = df[['Close', 'sma10', 'sma30', 'rsi', 'macd', 'ret_1', 'ret_5']].values
            frames.append(features)
        allx = np.vstack(frames)
        self.scaler.fit(allx)

        X, y, meta = self._build_sequences(dfs)
        return X, y, meta

    def transform(self, dfs: dict):
        X, y, meta = self._build_sequences(dfs)
        return X, y, meta

    def _build_sequences(self, dfs: dict):
        X_list = []
        y_list = []
        meta = []
        for t, df in dfs.items():
            arr = df[['Close', 'sma10', 'sma30', 'rsi', 'macd', 'ret_1', 'ret_5']].values
            arr = self.scaler.transform(arr)
            for i in range(self.window, len(arr)-1):
                seq = arr[i-self.window:i]
                # label: next-day return (close_{i+1}/close_i - 1)
                next_ret = (arr[i+1, 0] - arr[i, 0]) / (abs(arr[i, 0]) + 1e-9)
                X_list.append(seq)
                y_list.append(next_ret)
                meta.append({'ticker': t, 'index': i})
        X = np.stack(X_list)
        y = np.array(y_list).reshape(-1, 1)
        return X.astype('float32'), y.astype('float32'), meta

    def save_scaler(self, path='scaler.save'):
        joblib.dump(self.scaler, path)

    def load_scaler(self, path='scaler.save'):
        self.scaler = joblib.load(path)
