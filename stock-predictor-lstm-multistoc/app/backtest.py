import backtrader as bt
import pandas as pd
from app.utils import download_data, add_technical_indicators
from app.predict import Predictor


class PredStrategy(bt.Strategy):
    params = (('preds', {}), ('threshold', 0.001),)

    def __init__(self):
        self.preds = self.p.preds

    def next(self):
        # this simple strategy checks prediction for next day for current data index
        dt = self.datas[0].datetime.date(0)
        # for multi-asset backtest, use only one data (Backtrader multi-data demand more extensive code)
        # we assume preds keyed by date string or handled externally
        pass


class Backtester:
    def __init__(self):
        self.predictor = Predictor()

    def run(self, tickers, start, end, initial_cash=100000, threshold=0.001, window=30):
        # Download data
        raw = download_data(tickers, start, end)
        # For simplicity, we will run backtest per-ticker and aggregate results
        reports = {}
        for t, df in raw.items():
            df = add_technical_indicators(df)
            # run simple prediction-based strategy
            preds = self.predictor.predict_single(ticker=t, horizon=1, window=window, end_date=end)
            # preds is a list, take first item as predicted next-day return for the last day in df
            predicted_ret = preds[0] if isinstance(preds, list) and len(preds) > 0 else 0.0

            cerebro = bt.Cerebro()
            cerebro.broker.setcash(initial_cash)

            # create a bt feed from df
            data = bt.feeds.PandasData(dataname=df)
            cerebro.adddata(data)

            # attach a simple strategy implemented below
            class SimplePredStrategy(bt.Strategy):
                params = (('pred', predicted_ret), ('threshold', threshold),)
                def __init__(self):
                    pass
                def next(self):
                    # if not invested and predicted return > threshold -> buy
                    if not self.position:
                        if self.p.pred > self.p.threshold:
                            size = int(self.broker.getcash() / self.data.close[0])
                            if size > 0:
                                self.buy(size=size)
                    else:
                        # simple exit: if predicted ret < -threshold then sell
                        if self.p.pred < -self.p.threshold:
                            self.close()

            cerebro.addstrategy(SimplePredStrategy)
            cerebro.addsizer(bt.sizers.FixedSize, stake=1)
            start_val = cerebro.broker.getvalue()
            cerebro.run()
            end_val = cerebro.broker.getvalue()
            reports[t] = {'start_value': start_val, 'end_value': end_val, 'return': (end_val-start_val)/start_val}
        return reports
