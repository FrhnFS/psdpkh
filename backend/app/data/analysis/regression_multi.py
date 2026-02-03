from typing import Any

import pandas as pd
import statsmodels.api as sm


def compute_regression_multivariate(
    df_pkh: pd.DataFrame,
    df_persen: pd.DataFrame,
    df_pdrb: pd.DataFrame,
    df_pengangguran: pd.DataFrame,
    start: int,
    end: int,
) -> dict[str, Any]:
    pkh_range = df_pkh[(df_pkh["tahun"] >= start) & (df_pkh["tahun"] <= end)]
    persen_range = df_persen[(df_persen["tahun"] >= start) & (df_persen["tahun"] <= end)]
    pdrb_range = df_pdrb[(df_pdrb["tahun"] >= start) & (df_pdrb["tahun"] <= end)]
    peng_range = df_pengangguran[(df_pengangguran["tahun"] >= start) & (df_pengangguran["tahun"] <= end)]

    merged = (
        pkh_range.merge(
            persen_range,
            on=["kode_kabupaten_kota", "nama_kabupaten_kota", "tahun"],
            how="inner",
        )
        .merge(
            pdrb_range,
            on=["kode_kabupaten_kota", "nama_kabupaten_kota", "tahun"],
            how="inner",
        )
        .merge(
            peng_range,
            on=["kode_kabupaten_kota", "nama_kabupaten_kota", "tahun"],
            how="inner",
        )
        .dropna(
            subset=[
                "jumlah_penerima_manfaat",
                "persentase_penduduk_miskin",
                "laju_pertumbuhan_pdrb_adhk",
                "jumlah_pengangguran",
            ]
        )
    )

    if merged.empty:
        return {
            "n": 0,
            "r2": None,
            "adj_r2": None,
            "coefficients": None,
            "p_values": None,
        }

    x = merged[
        ["jumlah_penerima_manfaat", "laju_pertumbuhan_pdrb_adhk", "jumlah_pengangguran"]
    ].astype(float)
    y = merged["persentase_penduduk_miskin"].astype(float)
    x_const = sm.add_constant(x)

    model = sm.OLS(y, x_const).fit()

    return {
        "n": int(len(merged)),
        "r2": float(model.rsquared),
        "adj_r2": float(model.rsquared_adj),
        "coefficients": {
            "intercept": float(model.params.get("const")),
            "pkh": float(model.params.get("jumlah_penerima_manfaat")),
            "pdrb_growth": float(model.params.get("laju_pertumbuhan_pdrb_adhk")),
            "pengangguran": float(model.params.get("jumlah_pengangguran")),
        },
        "p_values": {
            "pkh": float(model.pvalues.get("jumlah_penerima_manfaat")),
            "pdrb_growth": float(model.pvalues.get("laju_pertumbuhan_pdrb_adhk")),
            "pengangguran": float(model.pvalues.get("jumlah_pengangguran")),
        },
    }
