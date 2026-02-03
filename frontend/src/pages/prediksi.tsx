import { useEffect, useMemo, useState } from "react";

import Layout from "../components/Layout";
import PageHeader from "../components/PageHeader";
import { METRICS } from "../lib/constants";
import { KabkotaRow } from "../lib/useDashboardData";
import { apiGet } from "../services/api";

type PredictionRow = {
  tahun: number;
  kode_kabupaten_kota: number;
  nama_kabupaten_kota: string;
  value: number;
};

type PredictionResponse = {
  status: string;
  metric: string;
  horizon: number;
  start_year: number;
  end_year: number;
  method: string;
  export_path?: string | null;
  data: PredictionRow[] | { [key: string]: PredictionRow[] };
};


function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

function formatFloat(value: number, digits = 2) {
  return value.toFixed(digits);
}

function getMetricUnit(metric: string) {
  if (metric === "kemiskinan") return "poin persen";
  if (metric === "kemiskinan_abs") return "orang";
  return "penerima";
}

function formatMetricValue(metric: string, value: number, digits = 2) {
  if (metric === "kemiskinan") return formatFloat(value, digits);
  if (metric === "kemiskinan_abs") return formatNumber(Math.round(value * 1000));
  return formatNumber(Math.round(value));
}

export default function Prediksi() {
  const [metric, setMetric] = useState(METRICS[0].value);
  const [method, setMethod] = useState("linear");
  const [horizon] = useState(1);
  const [tipe, setTipe] = useState("all");
  const [kabkotaCode, setKabkotaCode] = useState<string | null>(null);
  const [kabkotaOptions, setKabkotaOptions] = useState<KabkotaRow[]>([]);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [evaluationResult, setEvaluationResult] = useState<any>(null);
  const [evaluationByMethod, setEvaluationByMethod] = useState<Record<string, any>>({});
  const [actualSummary, setActualSummary] = useState<{
    year: number;
    total_penerima_pkh: number;
    rata_persen_kemiskinan: number;
    total_penduduk_miskin_ribu: number;
  } | null>(null);
  const [loadingPrediction, setLoadingPrediction] = useState(false);
  const [errorPrediction, setErrorPrediction] = useState<string | null>(null);
  const [exportingPrediction, setExportingPrediction] = useState(false);
  const unitLabel = getMetricUnit(metric);
  const metricLabel = useMemo(() => METRICS.find((item) => item.value === metric)?.label ?? "-", [metric]);
  const selectedKabkota = useMemo(
    () => kabkotaOptions.find((row) => String(row.kode_kabupaten_kota) === String(kabkotaCode)) ?? null,
    [kabkotaOptions, kabkotaCode]
  );
  const scopeLabel = selectedKabkota
    ? selectedKabkota.nama_kabupaten_kota
    : tipe === "kota"
      ? "Semua Kota"
      : tipe === "kabupaten"
        ? "Semua Kabupaten"
        : "Semua Wilayah";

  useEffect(() => {
    apiGet(`/api/kabkota?year=2024&metric=kemiskinan`).then((res) => {
      const list = (res.data || []).sort((a: KabkotaRow, b: KabkotaRow) =>
        a.nama_kabupaten_kota.localeCompare(b.nama_kabupaten_kota)
      );
      setKabkotaOptions(list);
    });
  }, []);

  const filteredKabkota = useMemo(() => {
    if (tipe === "kota") {
      return kabkotaOptions.filter((row) => row.nama_kabupaten_kota.startsWith("KOTA "));
    }
    if (tipe === "kabupaten") {
      return kabkotaOptions.filter((row) => row.nama_kabupaten_kota.startsWith("KABUPATEN "));
    }
    return kabkotaOptions;
  }, [kabkotaOptions, tipe]);

  useEffect(() => {
    if (!kabkotaCode) return;
    const exists = filteredKabkota.some((row) => String(row.kode_kabupaten_kota) === String(kabkotaCode));
    if (!exists) {
      setKabkotaCode(null);
    }
  }, [filteredKabkota, kabkotaCode]);

  const filterParams = useMemo(() => {
    const params = [];
    if (tipe !== "all") params.push(`tipe=${tipe}`);
    if (kabkotaCode) params.push(`kabkota=${kabkotaCode}`);
    return params.length ? `&${params.join("&")}` : "";
  }, [tipe, kabkotaCode]);

  useEffect(() => {
    setLoadingPrediction(true);
    setErrorPrediction(null);
    apiGet(`/api/predict?metric=${metric}&horizon=${horizon}&method=${method}${filterParams}`)
      .then((res) => setPrediction(res))
      .catch((err) => {
        const message = err instanceof Error ? err.message : "Gagal memuat prediksi";
        setErrorPrediction(message);
      })
      .finally(() => setLoadingPrediction(false));
  }, [metric, horizon, method, filterParams]);

  useEffect(() => {
    apiGet(`/api/evaluation?metric=${metric}&year=2024&method=${method}${filterParams}`)
      .then((res) => setEvaluationResult(res?.data || null))
      .catch(() => setEvaluationResult(null));
  }, [metric, method, filterParams]);

  useEffect(() => {
    const methods = ["holt", "arima", "linear"];
    let cancelled = false;
    Promise.all(
      methods.map((m) =>
        apiGet(`/api/evaluation?metric=${metric}&year=2024&method=${m}${filterParams}`)
          .then((res) => ({ method: m, data: res?.data || null }))
          .catch(() => ({ method: m, data: null }))
      )
    ).then((rows) => {
      if (cancelled) return;
      const next: Record<string, any> = {};
      rows.forEach((row) => {
        next[row.method] = row.data;
      });
      setEvaluationByMethod(next);
    });
    return () => {
      cancelled = true;
    };
  }, [metric, filterParams]);

  useEffect(() => {
    if (!prediction?.start_year) return;
    const actualYear = prediction.start_year - 1;
    apiGet(`/api/summary?year=${actualYear}${filterParams}`)
      .then((res) => setActualSummary(res?.data || null))
      .catch(() => setActualSummary(null));
  }, [prediction?.start_year, filterParams]);

  const handleExportPrediction = () => {
    setExportingPrediction(true);
    apiGet(`/api/predict?metric=${metric}&horizon=${horizon}&method=${method}${filterParams}&export=true`)
      .then((res) => setPrediction(res))
      .catch(() => setPrediction(null))
      .finally(() => setExportingPrediction(false));
  };


  const predictionRows = useMemo(() => {
    if (!prediction) return [];
    if (Array.isArray(prediction.data)) {
      return prediction.data;
    }
    return prediction.data?.[metric] || [];
  }, [prediction, metric]);


  const perYear = useMemo(() => {
    const map = new Map<number, number[]>();
    predictionRows.forEach((row) => {
      if (!map.has(row.tahun)) map.set(row.tahun, []);
      map.get(row.tahun)?.push(row.value);
    });
    return Array.from(map.entries())
      .map(([tahun, values]) => ({
        tahun,
        value:
          metric === "kemiskinan"
            ? values.reduce((a, b) => a + b, 0) / values.length
            : values.reduce((a, b) => a + b, 0),
      }))
      .sort((a, b) => a.tahun - b.tahun);
  }, [predictionRows, metric]);



  const comparisonRow = useMemo(() => {
    if (!prediction || !actualSummary) return null;
    const nextYear = prediction.start_year;
    const predictedRow = perYear.find((row) => row.tahun === nextYear);
    if (!predictedRow) return null;

    const actualValue =
      metric === "pkh"
        ? actualSummary.total_penerima_pkh
        : metric === "kemiskinan"
          ? actualSummary.rata_persen_kemiskinan
          : actualSummary.total_penduduk_miskin_ribu;
    const predictedValue = predictedRow.value;
    const delta = predictedValue - actualValue;
    const label = delta > 0 ? "Prediksi naik" : delta < 0 ? "Prediksi turun" : "Prediksi stabil";

    return {
      actualYear: prediction.start_year - 1,
      nextYear,
      actualValue,
      predictedValue,
      delta,
      label,
    };
  }, [prediction, actualSummary, perYear, metric]);


  const topLatest = useMemo(() => {
    if (!predictionRows.length) return [];
    const lastYear = Math.max(...predictionRows.map((row) => row.tahun));
    return predictionRows
      .filter((row) => row.tahun === lastYear)
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [predictionRows]);

  const chartPoints = useMemo(() => {
    if (perYear.length < 2) return "";
    const min = Math.min(...perYear.map((p) => p.value));
    const max = Math.max(...perYear.map((p) => p.value));
    return perYear
      .map((p, i) => {
        const x = (i / (perYear.length - 1)) * 560 + 20;
        const y = 140 - ((p.value - min) / (max - min || 1)) * 100;
        return `${x},${y}`;
      })
      .join(" ");
  }, [perYear]);

  const chartStats = useMemo(() => {
    if (perYear.length < 1) return null;
    const min = Math.min(...perYear.map((p) => p.value));
    const max = Math.max(...perYear.map((p) => p.value));
    return { min, max };
  }, [perYear]);

  const trendSummary = useMemo(() => {
    if (perYear.length < 2) return null;
    const first = perYear[0];
    const last = perYear[perYear.length - 1];
    const delta = last.value - first.value;
    const direction = delta > 0 ? "naik" : delta < 0 ? "turun" : "stabil";
    const change = Math.abs(delta);
    const formattedChange = formatMetricValue(metric, change);
    return {
      startYear: first.tahun,
      endYear: last.tahun,
      direction,
      change: formattedChange,
      startValue: formatMetricValue(metric, first.value),
      endValue: formatMetricValue(metric, last.value),
    };
  }, [perYear, metric]);

  const methodLabel = useMemo(() => prediction?.method ?? method, [prediction?.method, method]);

  return (
    <Layout>
      <PageHeader
        title="Prediksi 1 Tahun"
        subtitle="Prediksi PKH dan kemiskinan per kabupaten/kota untuk 1 tahun ke depan, beserta evaluasi tahun 2024."
      />

      <section className="hero">
        <div className="hero-card">
          <div className="kpi">
            <span className="kpi-label">Metrik</span>
            <div className="kpi-value">{metricLabel}</div>
          </div>
        </div>
        <div className="hero-card">
          <div className="kpi">
            <span className="kpi-label">Horizon</span>
            <div className="kpi-value">{horizon} Tahun</div>
          </div>
        </div>
        <div className="hero-card">
          <div className="kpi">
            <span className="kpi-label">Cakupan</span>
            <div className="kpi-value">{scopeLabel}</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="panel">
          <div className="panel-header">
            <h3>Pengaturan Prediksi</h3>
            <div className="chip-group">
              <span className="chip">Dataset 2017-2024</span>
              <span className="chip">Forecast {horizon} tahun</span>
              <span className="chip">Evaluasi: 2024 (test)</span>
            </div>
          </div>
          <div className="note">
            Pilih indikator, metode, dan wilayah sesuai kebutuhan analisis.
          </div>
          <div className="note">Evaluasi model: MAE, RMSE, dan MAPE digunakan untuk menilai akurasi prediksi.</div>
          <div className="controls">
            <select value={metric} onChange={(e) => setMetric(e.target.value)}>
              {METRICS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="linear">Linear Trend</option>
              <option value="holt">Holt</option>
              <option value="arima">ARIMA</option>
            </select>
            <select value={tipe} onChange={(e) => setTipe(e.target.value)}>
              <option value="all">Semua Wilayah</option>
              <option value="kota">Kota</option>
              <option value="kabupaten">Kabupaten</option>
            </select>
            <select value={kabkotaCode || ""} onChange={(e) => setKabkotaCode(e.target.value || null)}>
              <option value="">Semua Kab/Kota</option>
              {filteredKabkota.map((row) => (
                <option key={row.kode_kabupaten_kota} value={row.kode_kabupaten_kota}>
                  {row.nama_kabupaten_kota}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="section grid-2">
        <div className="card chart-card">
          <div className="section-title">
            <h3>Rata-rata Prediksi</h3>
            <span className="pill">{prediction?.start_year ?? "-"} - {prediction?.end_year ?? "-"}</span>
          </div>
          {loadingPrediction ? (
            <p>Memuat prediksi...</p>
          ) : predictionRows.length > 0 ? (
            <>
              {trendSummary && (
                <div className="chart-summary">
                  {metric === "kemiskinan" ? "Rata-rata" : "Total"} {metricLabel} diprediksi {trendSummary.direction}{" "}
                  {trendSummary.change} {unitLabel}
                  dari {trendSummary.startYear} ke {trendSummary.endYear}.
                </div>
              )}
              {!trendSummary && perYear.length === 1 && (
                <div className="chart-summary">
                  Prediksi {metricLabel} untuk {perYear[0].tahun}: {formatMetricValue(metric, perYear[0].value)}{" "}
                  {unitLabel}.
                </div>
              )}
              <svg className="chart-svg" width="100%" height="200" viewBox="0 0 600 200">
                <line x1="20" y1="30" x2="20" y2="170" stroke="rgba(29, 26, 22, 0.12)" strokeWidth="2" />
                <line x1="20" y1="170" x2="580" y2="170" stroke="rgba(29, 26, 22, 0.12)" strokeWidth="2" />
                {perYear.length > 1 && (
                  <>
                    <polyline fill="none" stroke="#2b6a5b" strokeWidth="3" points={chartPoints} />
                    {perYear[0] && (
                      <circle
                        cx="20"
                        cy={
                          140 -
                          ((perYear[0].value - (chartStats?.min ?? 0)) /
                            ((chartStats?.max ?? 1) - (chartStats?.min ?? 0) || 1)) *
                            100
                        }
                        r="5"
                        fill="#2b6a5b"
                      />
                    )}
                    {perYear[perYear.length - 1] && (
                      <circle
                        cx="580"
                        cy={
                          140 -
                          ((perYear[perYear.length - 1].value - (chartStats?.min ?? 0)) /
                            ((chartStats?.max ?? 1) - (chartStats?.min ?? 0) || 1)) *
                            100
                        }
                        r="5"
                        fill="#2b6a5b"
                      />
                    )}
                  </>
                )}
                {perYear.length === 1 && perYear[0] && (
                  <>
                    <rect x="250" y="60" width="100" height="110" rx="10" fill="rgba(43, 106, 91, 0.16)" />
                    <rect
                      x="250"
                      y={
                        170 -
                        ((perYear[0].value - (chartStats?.min ?? 0)) /
                          ((chartStats?.max ?? 1) - (chartStats?.min ?? 0) || 1)) *
                          100
                      }
                      width="100"
                      height={
                        110 -
                        ((perYear[0].value - (chartStats?.min ?? 0)) /
                          ((chartStats?.max ?? 1) - (chartStats?.min ?? 0) || 1)) *
                          100
                      }
                      rx="10"
                      fill="#2b6a5b"
                    />
                    <text x="300" y="50" fontSize="12" fill="#2b6a5b" textAnchor="middle" fontWeight="600">
                      {formatMetricValue(metric, perYear[0].value)} {unitLabel}
                    </text>
                    <text x="300" y="188" fontSize="12" fill="#6f665c" textAnchor="middle">
                      {perYear[0].tahun}
                    </text>
                  </>
                )}
                {trendSummary && (
                  <>
                    <text x="20" y="188" fontSize="12" fill="#6f665c">
                      {trendSummary.startYear}
                    </text>
                    <text x="540" y="188" fontSize="12" fill="#6f665c">
                      {trendSummary.endYear}
                    </text>
                    <text x="20" y="20" fontSize="12" fill="#6f665c">
                      {chartStats ? formatMetricValue(metric, chartStats.max) : "-"} {unitLabel}
                    </text>
                    <text x="20" y="160" fontSize="12" fill="#6f665c">
                      {chartStats ? formatMetricValue(metric, chartStats.min) : "-"} {unitLabel}
                    </text>
                  </>
                )}
              </svg>
              <div className="legend">
                <span>{metric === "kemiskinan" ? "Rata-rata" : "Total"} nilai prediksi per tahun</span>
                <span>Metode: {methodLabel}</span>
              </div>
            </>
          ) : (
            <p>Belum ada data prediksi.</p>
          )}
          {errorPrediction && <div className="note">Prediksi gagal dimuat: {errorPrediction}</div>}
          <div className="controls tight">
            <button onClick={handleExportPrediction} disabled={exportingPrediction}>
              {exportingPrediction ? "Menyimpan..." : "Simpan CSV Prediksi"}
            </button>
          </div>
          {prediction?.export_path && (
            <div className="note">CSV tersimpan di: {prediction.export_path}</div>
          )}
        </div>

        <div className="card">
          <div className="section-title">
            <h3>Top 8 Kab/Kota (Tahun Terakhir)</h3>
          </div>
          <div className="note">Urutan berdasarkan nilai tahun terakhir. Satuan: {unitLabel}.</div>
          {topLatest.length > 0 ? (
            <div className="bar-list">
              {topLatest.map((row) => (
                <div className="bar-row" key={row.kode_kabupaten_kota}>
                  <span>{row.nama_kabupaten_kota}</span>
                  <div className="bar-track">
                    <div className="bar-fill pos" style={{ width: `${(row.value / topLatest[0].value) * 100}%` }} />
                  </div>
                  <span className="bar-value">{formatMetricValue(metric, row.value)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p>Belum ada data top kab/kota.</p>
          )}
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h3>Perbandingan Aktual vs Prediksi (Tahun Berikutnya)</h3>
        </div>
        <div className="card">
          {comparisonRow ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Indikator</th>
                    <th>{comparisonRow.actualYear} (Aktual)</th>
                    <th>{comparisonRow.nextYear} (Prediksi)</th>
                    <th>Perubahan</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{metricLabel}</td>
                    <td>{formatMetricValue(metric, comparisonRow.actualValue)}</td>
                    <td>{formatMetricValue(metric, comparisonRow.predictedValue)}</td>
                    <td>
                      {formatMetricValue(metric, comparisonRow.delta)} ({comparisonRow.label})
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">Data perbandingan belum tersedia.</div>
          )}
          <div className="note">Perbandingan menggunakan nilai rata-rata seluruh kab/kota.</div>
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h3>Evaluasi Prediksi (Tahun 2024)</h3>
        </div>
        <div className="card">
          <div className="note">
            Model dilatih dengan data sebelum 2024, lalu memprediksi 2024. Hasil dibandingkan dengan data aktual.
          </div>
          {evaluationResult ? (
            <div className="grid-2">
                <div className="panel">
                  <strong>Aktual 2024</strong>
                  <div className="kpi-value">
                    {metric === "kemiskinan"
                      ? evaluationResult.actual_mean !== null && evaluationResult.actual_mean !== undefined
                        ? formatMetricValue(metric, evaluationResult.actual_mean)
                        : "-"
                      : evaluationResult.actual_total !== null && evaluationResult.actual_total !== undefined
                        ? formatMetricValue(metric, evaluationResult.actual_total)
                        : "-"}
                  </div>
                  <div className="note">{metricLabel}</div>
                </div>
                <div className="panel">
                  <strong>Prediksi 2024</strong>
                  <div className="kpi-value">
                    {metric === "kemiskinan"
                      ? evaluationResult.pred_mean !== null && evaluationResult.pred_mean !== undefined
                        ? formatMetricValue(metric, evaluationResult.pred_mean)
                        : "-"
                      : evaluationResult.pred_total !== null && evaluationResult.pred_total !== undefined
                        ? formatMetricValue(metric, evaluationResult.pred_total)
                        : "-"}
                  </div>
                  <div className="note">Metode: {methodLabel}</div>
                </div>
                <div className="panel">
                  <strong>{metric === "kemiskinan" ? "Selisih Rata-rata" : "Selisih Total"}</strong>
                  <div className="kpi-value">
                    {metric === "kemiskinan"
                      ? evaluationResult.delta_mean !== null && evaluationResult.delta_mean !== undefined
                        ? `${evaluationResult.delta_mean >= 0 ? "+" : ""}${formatMetricValue(metric, evaluationResult.delta_mean)}`
                        : "-"
                      : evaluationResult.delta_total !== null && evaluationResult.delta_total !== undefined
                        ? `${evaluationResult.delta_total >= 0 ? "+" : ""}${formatMetricValue(metric, evaluationResult.delta_total)}`
                        : "-"}
                  </div>
                  <div className="note">N = {evaluationResult.n ?? 0} kab/kota</div>
                </div>
            </div>
          ) : (
            <div className="empty-state">Data evaluasi belum tersedia.</div>
          )}
          {evaluationResult && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>MAE</th>
                    <th>RMSE</th>
                    <th>MAPE</th>
                    <th>Jumlah Seri</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{evaluationResult.mae !== null ? formatMetricValue(metric, evaluationResult.mae, 3) : "-"}</td>
                    <td>{evaluationResult.rmse !== null ? formatMetricValue(metric, evaluationResult.rmse, 3) : "-"}</td>
                    <td>{evaluationResult.mape !== null ? `${formatFloat(evaluationResult.mape, 2)}%` : "-"}</td>
                    <td>{evaluationResult.n ?? 0}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
          <div className="section-title" style={{ marginTop: 16 }}>
            <h4>Evaluasi per Metode</h4>
          </div>
          <div className="table-wrap">
            <table className="table table-small">
              <thead>
                <tr>
                  <th>Metode</th>
                  <th>MAE</th>
                  <th>RMSE</th>
                  <th>MAPE</th>
                  <th>Jumlah Seri</th>
                </tr>
              </thead>
              <tbody>
                {["auto", "holt", "arima", "linear"].map((m) => {
                  const row = evaluationByMethod[m];
                  return (
                    <tr key={m}>
                      <td>{m.toUpperCase()}</td>
                      <td>{row?.mae !== null && row?.mae !== undefined ? formatMetricValue(metric, row.mae, 3) : "-"}</td>
                      <td>{row?.rmse !== null && row?.rmse !== undefined ? formatMetricValue(metric, row.rmse, 3) : "-"}</td>
                      <td>{row?.mape !== null && row?.mape !== undefined ? `${formatFloat(row.mape, 2)}%` : "-"}</td>
                      <td>{row?.n ?? 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>



    </Layout>
  );
}
