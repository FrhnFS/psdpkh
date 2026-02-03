from fastapi import APIRouter

from app.api.schemas import SummaryResponse, SummarySeriesResponse
from app.api.utils import (
    apply_kabkota_filters,
    get_tables,
    normalize_tipe,
    parse_kabkota_codes,
    resolve_year,
    resolve_year_range,
)
from app.data.analysis.descriptive import compute_summary

router = APIRouter()


@router.get("", response_model=SummaryResponse)
def get_summary(
    year: int | None = None,
    tipe: str | None = None,
    kabkota: str | None = None,
) -> SummaryResponse:
    resolved_year = resolve_year(year)
    tipe = normalize_tipe(tipe)
    codes = parse_kabkota_codes(kabkota)
    tables = get_tables()

    df_pkh = apply_kabkota_filters(tables["fact_pkh"], tipe, codes)
    df_persen = apply_kabkota_filters(tables["fact_kemiskinan_persen"], tipe, codes)
    df_abs = apply_kabkota_filters(tables["fact_kemiskinan_abs"], tipe, codes)

    data = compute_summary(
        df_pkh=df_pkh,
        df_persen=df_persen,
        df_abs=df_abs,
        year=resolved_year,
    )

    return SummaryResponse(status="ok", year=resolved_year, data=data)


@router.get("/series", response_model=SummarySeriesResponse)
def get_summary_series(
    start: int | None = None,
    end: int | None = None,
    tipe: str | None = None,
    kabkota: str | None = None,
) -> SummarySeriesResponse:
    resolved_start, resolved_end = resolve_year_range(start, end)
    tipe = normalize_tipe(tipe)
    codes = parse_kabkota_codes(kabkota)
    tables = get_tables()

    df_pkh = apply_kabkota_filters(tables["fact_pkh"], tipe, codes)
    df_persen = apply_kabkota_filters(tables["fact_kemiskinan_persen"], tipe, codes)
    df_abs = apply_kabkota_filters(tables["fact_kemiskinan_abs"], tipe, codes)

    rows = []
    for year in range(resolved_start, resolved_end + 1):
        rows.append(
            compute_summary(
                df_pkh=df_pkh,
                df_persen=df_persen,
                df_abs=df_abs,
                year=year,
            )
        )

    return SummarySeriesResponse(status="ok", start=resolved_start, end=resolved_end, data=rows)
