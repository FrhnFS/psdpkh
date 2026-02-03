from typing import Any

import numpy as np
import pandas as pd

from app.data.analysis.predictive import _clip, _predict_series


def evaluate_year(
    df: pd.DataFrame,
    value_col: str,
    year: int,
    method: str,
    clip_min: float | None = None,
    clip_max: float | None = None,
) -> dict[str, Any]:
    if df.empty:
        return {
            "n": 0,
            "actual_total": None,
            "pred_total": None,
            "delta_total": None,
            "actual_mean": None,
            "pred_mean": None,
            "delta_mean": None,
            "mae": None,
            "rmse": None,
            "mape": None,
        }

    actuals: list[float] = []
    preds: list[float] = []

    for _, group in df.groupby(["kode_kabupaten_kota", "nama_kabupaten_kota"]):
        group = group.sort_values("tahun")
        train = group[group["tahun"] < year]
        test = group[group["tahun"] == year]
        if train.empty or test.empty or len(train) < 3:
            continue

        actual = float(test[value_col].iloc[0])
        y_pred = _predict_series(train[value_col], 1, method)[0]
        y_pred = _clip([y_pred], clip_min, clip_max)[0]
        if not np.isfinite(actual) or not np.isfinite(y_pred):
            continue

        actuals.append(actual)
        preds.append(y_pred)

    if not actuals:
        return {
            "n": 0,
            "actual_total": None,
            "pred_total": None,
            "delta_total": None,
            "actual_mean": None,
            "pred_mean": None,
            "delta_mean": None,
            "mae": None,
            "rmse": None,
            "mape": None,
        }

    actual_arr = np.array(actuals, dtype=float)
    pred_arr = np.array(preds, dtype=float)
    diff = pred_arr - actual_arr

    mae = float(np.mean(np.abs(diff)))
    rmse = float(np.sqrt(np.mean(diff**2)))
    denom = np.where(actual_arr == 0, 1.0, actual_arr)
    mape = float(np.mean(np.abs(diff) / denom) * 100)

    return {
        "n": int(len(actuals)),
        "actual_total": float(np.sum(actual_arr)),
        "pred_total": float(np.sum(pred_arr)),
        "delta_total": float(np.sum(diff)),
        "actual_mean": float(np.mean(actual_arr)),
        "pred_mean": float(np.mean(pred_arr)),
        "delta_mean": float(np.mean(diff)),
        "mae": mae,
        "rmse": rmse,
        "mape": mape,
    }
