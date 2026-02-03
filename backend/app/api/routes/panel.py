from fastapi import APIRouter

from app.api.schemas import PanelResponse
from app.api.utils import (
    apply_kabkota_filters,
    get_tables,
    normalize_tipe,
    parse_kabkota_codes,
    resolve_year_range,
)
from app.data.analysis.panel import compute_panel_series

router = APIRouter()


@router.get("", response_model=PanelResponse)
def get_panel_series(
    start: int | None = None,
    end: int | None = None,
    max_lag: int = 2,
    tipe: str | None = None,
    kabkota: str | None = None,
) -> PanelResponse:
    resolved_start, resolved_end = resolve_year_range(start, end)
    tipe = normalize_tipe(tipe)
    codes = parse_kabkota_codes(kabkota)
    tables = get_tables()

    df_pkh = apply_kabkota_filters(tables["fact_pkh"], tipe, codes)
    df_persen = apply_kabkota_filters(tables["fact_kemiskinan_persen"], tipe, codes)

    safe_max_lag = max(0, min(max_lag, 5))
    data = compute_panel_series(
        df_pkh=df_pkh,
        df_persen=df_persen,
        start=resolved_start,
        end=resolved_end,
        max_lag=safe_max_lag,
    )

    return PanelResponse(
        status="ok",
        start=resolved_start,
        end=resolved_end,
        max_lag=safe_max_lag,
        data=data,
    )
