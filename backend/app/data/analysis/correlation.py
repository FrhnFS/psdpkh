from typing import Any

import pandas as pd


def compute_correlation(
    df_pkh: pd.DataFrame,
    df_persen: pd.DataFrame,
    year: int,
    df_pdrb: pd.DataFrame | None = None,
    df_pengangguran: pd.DataFrame | None = None,
) -> dict[str, Any]:
    pkh_year = df_pkh[df_pkh["tahun"] == year]
    persen_year = df_persen[df_persen["tahun"] == year]

    merged = pkh_year.merge(
        persen_year,
        on=["kode_kabupaten_kota", "nama_kabupaten_kota", "tahun"],
        how="inner",
    )

    if df_pdrb is not None:
        pdrb_year = df_pdrb[df_pdrb["tahun"] == year]
        merged = merged.merge(
            pdrb_year,
            on=["kode_kabupaten_kota", "nama_kabupaten_kota", "tahun"],
            how="inner",
        )

    if df_pengangguran is not None:
        peng_year = df_pengangguran[df_pengangguran["tahun"] == year]
        merged = merged.merge(
            peng_year,
            on=["kode_kabupaten_kota", "nama_kabupaten_kota", "tahun"],
            how="inner",
        )

    if merged.empty:
        return {"n": 0, "r": None, "matrix": None}

    corr_df = merged[
        [
            "jumlah_penerima_manfaat",
            "persentase_penduduk_miskin",
            "laju_pertumbuhan_pdrb_adhk",
            "jumlah_pengangguran",
        ]
    ].corr()

    r_value = merged["jumlah_penerima_manfaat"].corr(merged["persentase_penduduk_miskin"])
    return {"n": int(len(merged)), "r": float(r_value), "matrix": corr_df.to_dict()}
