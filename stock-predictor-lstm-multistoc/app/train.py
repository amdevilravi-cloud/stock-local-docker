import os
import numpy as np
import torch
from torch.utils.data import DataLoader, TensorDataset
from app.utils import download_data, add_technical_indicators
from app.dataset import SequenceDataset
from app.model import LSTMModel


class Trainer:
    def __init__(self, model_path='models/lstm_multi.pt', scaler_path='models/scaler.save'):
        os.makedirs('models', exist_ok=True)
        self.model_path = model_path
        self.scaler_path = scaler_path

    def run_training(self, tickers, start, end, window=30, epochs=20, batch_size=64, lr=1e-3):
        # Download and prepare data
        raw = download_data(tickers, start, end)
        dfs = {}
        for t, df in raw.items():
            dfs[t] = add_technical_indicators(df)

        # Dataset
        ds = SequenceDataset(window=window)
        X, y, meta = ds.fit_transform(dfs)
        ds.save_scaler(self.scaler_path)

        # Train/val split
        idx = int(0.9 * len(X))
        X_train, X_val = X[:idx], X[idx:]
        y_train, y_val = y[:idx], y[idx:]

        train_loader = DataLoader(TensorDataset(torch.from_numpy(X_train), torch.from_numpy(y_train)), batch_size=batch_size, shuffle=True)
        val_loader = DataLoader(TensorDataset(torch.from_numpy(X_val), torch.from_numpy(y_val)), batch_size=batch_size, shuffle=False)

        model = LSTMModel(input_size=X.shape[2])
        optimizer = torch.optim.Adam(model.parameters(), lr=lr)
        loss_fn = torch.nn.MSELoss()

        best_loss = float('inf')
        for ep in range(epochs):
            model.train()
            train_losses = []
            for xb, yb in train_loader:
                optimizer.zero_grad()
                out = model(xb)
                loss = loss_fn(out, yb)
                loss.backward()
                optimizer.step()
                train_losses.append(loss.item())

            model.eval()
            val_losses = []
            with torch.no_grad():
                for xb, yb in val_loader:
                    out = model(xb)
                    loss = loss_fn(out, yb)
                    val_losses.append(loss.item())

            avg_train = float(np.mean(train_losses))
            avg_val = float(np.mean(val_losses))
            print(f"Epoch {ep+1}/{epochs} — train_loss={avg_train:.6f} val_loss={avg_val:.6f}")

            if avg_val < best_loss:
                best_loss = avg_val
                torch.save(model.state_dict(), self.model_path)

        return {"best_val_loss": best_loss, "trained_epochs": epochs, "samples_trained": len(X_train)}
