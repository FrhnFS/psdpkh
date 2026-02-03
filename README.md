PKH Dashboard

Web dashboard to analyze PKH and poverty data for West Java (2017-2024), with prediction and evaluation features.

Structure
- backend: FastAPI app, data pipeline, analysis endpoints
- frontend: Next.js app (dashboard UI)
- data: raw, processed, cache, predictions
- docs: Colab pipeline notebook and notes

Quickstart (backend)
1) Create venv and install deps
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r backend\requirements.txt
2) Run API
   uvicorn app.main:app --reload --app-dir backend

Quickstart (frontend)
1) Install deps
   cd frontend
   npm install
2) Run dev server
   npm run dev

Data Sources (raw)
- PKH recipients per kab/kota
  data\raw\dinsos-od_20731_jml_penerima_bantuan_program_keluarga_harapan_pkh__v2_*.csv
- Poverty percentage per kab/kota
  data\raw\bps-od_17058_persentase_penduduk_miskin__kabupatenkota_data.csv
- Poverty absolute per kab/kota
  data\raw\bps-od_16425_jumlah_penduduk_miskin_berdasarkan_kabupatenkota_data.csv

Processed Tables
- data\processed\fact_pkh.csv
- data\processed\fact_kemiskinan_persen.csv
- data\processed\fact_kemiskinan_abs.csv

Prediction
- Default method: Linear Trend
- Horizon: 1 year
- Evaluation year: 2024 (train 2017-2023)
