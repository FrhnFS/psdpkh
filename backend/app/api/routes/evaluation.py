from fastapi import APIRouter, HTTPException

from app.api.schemas import EvaluationResponse
from app.api.utils import (
    VALID_PREDICT_METHODS,
    VALID_PREDICT_METRICS,
    apply_kabkota_filters,
    get_tables,
    normalize_tipe,
    parse_kabkota_codes,
)
from app.data.analysis.evaluation import evaluate_year

router = APIRouter()


@router.get("", response_model=EvaluationResponse)
def get_evaluation(
    metric: str = "kemiskinan",
    year: int | None = None,
    method: str = "auto",
    tipe: str | None = None,
    kabkota: str | None = None,
) -> EvaluationResponse:
    metric = metric.strip().lower()
    if metric not in VALID_PREDICT_METRICS or metric == "all":
        raise HTTPException(status_code=400, detail="metric must be kemiskinan, pkh, or kemiskinan_abs")
    method = method.strip().lower()
    if method not in VALID_PREDICT_METHODS:
        raise HTTPException(status_code=400, detail=f"Invalid method: {method}")
    if year is None:
        raise HTTPException(status_code=400, detail="year is required")

    tipe = normalize_tipe(tipe)
    codes = parse_kabkota_codes(kabkota)
    tables = get_tables()

    df_pkh = apply_kabkota_filters(tables["fact_pkh"], tipe, codes)
    df_persen = apply_kabkota_filters(tables["fact_kemiskinan_persen"], tipe, codes)
    df_abs = apply_kabkota_filters(tables["fact_kemiskinan_abs"], tipe, codes)

    if metric == "pkh":
        data = evaluate_year(
            df_pkh,
            "jumlah_penerima_manfaat",
            year,
            method,
            clip_min=0.0,
        )
    elif metric == "kemiskinan_abs":
        data = evaluate_year(
            df_abs,
            "jumlah_penduduk_miskin",
            year,
            method,
            clip_min=0.0,
        )
    else:
        data = evaluate_year(
            df_persen,
            "persentase_penduduk_miskin",
            year,
            method,
            clip_min=0.0,
            clip_max=100.0,
        )

    return EvaluationResponse(
        status="ok",
        metric=metric,
        year=year,
        method=method,
        data=data,
    )
