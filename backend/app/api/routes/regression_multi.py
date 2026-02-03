from fastapi import APIRouter

from app.api.schemas import RegressionMultiResponse
from app.api.utils import (
    apply_kabkota_filters,
    get_tables,
    normalize_tipe,
    parse_kabkota_codes,
    resolve_year_range,
)
from app.data.analysis.regression_multi import compute_regression_multivariate

router = APIRouter()


@router.get("", response_model=RegressionMultiResponse)
def get_regression_multivariate(
    start: int | None = None,
    end: int | None = None,
    tipe: str | None = None,
    kabkota: str | None = None,
) -> RegressionMultiResponse:
    resolved_start, resolved_end = resolve_year_range(start, end)
    tipe = normalize_tipe(tipe)
    codes = parse_kabkota_codes(kabkota)
    tables = get_tables()

    df_pkh = apply_kabkota_filters(tables["fact_pkh"], tipe, codes)
    df_persen = apply_kabkota_filters(tables["fact_kemiskinan_persen"], tipe, codes)
    df_pdrb = apply_kabkota_filters(tables["fact_pdrb_growth"], tipe, codes)
    df_peng = apply_kabkota_filters(tables["fact_pengangguran"], tipe, codes)

    data = compute_regression_multivariate(
        df_pkh=df_pkh,
        df_persen=df_persen,
        df_pdrb=df_pdrb,
        df_pengangguran=df_peng,
        start=resolved_start,
        end=resolved_end,
    )

    return RegressionMultiResponse(status="ok", start=resolved_start, end=resolved_end, data=data)
