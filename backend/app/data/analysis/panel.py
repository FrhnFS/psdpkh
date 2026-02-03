from typing import Any

import pandas as pd
import statsmodels.api as sm


def _regress(x: pd.Series, y: pd.Series) -> dict[str, Any]:
    x = x.astype(float)
    y = y.astype(float)
    x_const = sm.add_constant(x)
    model = sm.OLS(y, x_const).fit()
    return {
        "n": int(len(x)),
        "intercept": float(model.params["const"]),
        "slope": float(model.params[x.name]),
        "r2": float(model.rsquared),
        "p_value": float(model.pvalues[x.name]),
    }


def compute_panel_series(
    df_pkh: pd.DataFrame,
    df_persen: pd.DataFrame,
    start: int,
    end: int,
    max_lag: int,
) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []

    for lag in range(max_lag + 1):
        pkh_range = df_pkh[(df_pkh["tahun"] >= start) & (df_pkh["tahun"] <= end)]
        persen_range = df_persen[(df_persen["tahun"] >= start + lag) & (df_persen["tahun"] <= end + lag)]

        persen_lag = persen_range.copy()
        persen_lag["tahun"] = persen_lag["tahun"] - lag

        merged = pkh_range.merge(
            persen_lag,
            on=["kode_kabupaten_kota", "nama_kabupaten_kota", "tahun"],
            how="inner",
        ).dropna(subset=["jumlah_penerima_manfaat", "persentase_penduduk_miskin"])

        if merged.empty:
            rows.append(
                {
                    "lag": lag,
                    "n": 0,
                    "intercept": None,
                    "slope": None,
                    "r2": None,
                    "p_value": None,
                }
            )
            continue

        x = merged["jumlah_penerima_manfaat"]
        y = merged["persentase_penduduk_miskin"]
        result = _regress(x, y)
        result["lag"] = lag
        rows.append(result)

    return rows
