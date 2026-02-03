from fastapi import APIRouter, HTTPException

from app.api.schemas import VariableResponse
from app.api.utils import apply_kabkota_filters, get_tables, normalize_tipe, parse_kabkota_codes, resolve_year

router = APIRouter()


@router.get("/pdrb-growth", response_model=VariableResponse)
def get_pdrb_growth(
    year: int | None = None,
    tipe: str | None = None,
    kabkota: str | None = None,
) -> VariableResponse:
    resolved_year = resolve_year(year)
    tipe = normalize_tipe(tipe)
    codes = parse_kabkota_codes(kabkota)
    tables = get_tables()

    df = apply_kabkota_filters(tables["fact_pdrb_growth"], tipe, codes)
    df_year = df[df["tahun"] == resolved_year]
    data = (
        df_year[["kode_kabupaten_kota", "nama_kabupaten_kota", "laju_pertumbuhan_pdrb_adhk"]]
        .rename(columns={"laju_pertumbuhan_pdrb_adhk": "value"})
        .sort_values("value", ascending=False)
        .to_dict(orient="records")
    )

    return VariableResponse(status="ok", year=resolved_year, metric="pdrb_growth", data=data)


@router.get("/pengangguran", response_model=VariableResponse)
def get_pengangguran(
    year: int | None = None,
    tipe: str | None = None,
    kabkota: str | None = None,
) -> VariableResponse:
    resolved_year = resolve_year(year)
    tipe = normalize_tipe(tipe)
    codes = parse_kabkota_codes(kabkota)
    tables = get_tables()

    df = apply_kabkota_filters(tables["fact_pengangguran"], tipe, codes)
    df_year = df[df["tahun"] == resolved_year]
    data = (
        df_year[["kode_kabupaten_kota", "nama_kabupaten_kota", "jumlah_pengangguran"]]
        .rename(columns={"jumlah_pengangguran": "value"})
        .sort_values("value", ascending=False)
        .to_dict(orient="records")
    )

    return VariableResponse(status="ok", year=resolved_year, metric="pengangguran", data=data)

