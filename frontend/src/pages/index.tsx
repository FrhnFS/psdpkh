import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import FiltersBar from "../components/FiltersBar";
import PageHeader from "../components/PageHeader";
import { useDashboardData } from "../lib/useDashboardData";
import { apiGet } from "../services/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

function formatFloat(value: number, digits = 2) {
  return value.toFixed(digits);
}

function formatRibuToOrang(valueRibu: number) {
  return formatNumber(Math.round(valueRibu * 1000));
}

export default function Home() {
  const {
    year,
    setYear,
    metric,
    setMetric,
    tipe,
    setTipe,
    kabkotaCode,
    setKabkotaCode,
    kabkotaOptions,
    summary,
    summarySeries,
    trend,
  } = useDashboardData();
  const [prediction, setPrediction] = useState<any>(null);

  const exportParams = useMemo(() => {
    const params = [];
    if (tipe !== "all") params.push(`tipe=${tipe}`);
    if (kabkotaCode) params.push(`kabkota=${kabkotaCode}`);
    return params.length ? `&${params.join("&")}` : "";
  }, [tipe, kabkotaCode]);

  const summaryRows = useMemo(() => {
    if (!summarySeries.length) return [];
    return [...summarySeries].sort((a, b) => a.year - b.year);
  }, [summarySeries]);

  const summaryRowsWithYoy = useMemo(() => {
    if (!summaryRows.length) return [];
    return summaryRows.map((row, idx) => {
      const prev = idx > 0 ? summaryRows[idx - 1] : null;
      const yoyPKH = prev ? row.total_penerima_pkh - prev.total_penerima_pkh : null;
      const yoyKemiskinan = prev ? row.rata_persen_kemiskinan - prev.rata_persen_kemiskinan : null;
      const yoyAbs = prev ? row.total_penduduk_miskin_ribu - prev.total_penduduk_miskin_ribu : null;
      return {
        ...row,
        yoyPKH,
        yoyKemiskinan,
        yoyAbs,
      };
    });
  }, [summaryRows]);

  useEffect(() => {
    apiGet(`/api/predict?metric=all&horizon=5&method=auto`)
      .then((res) => setPrediction(res))
      .catch(() => setPrediction(null));
  }, []);

  const predictionRows = useMemo(() => {
    if (!prediction?.data) return { pkh: [], kemiskinan_abs: [], kemiskinan: [] };
    return prediction.data;
  }, [prediction]);

  const predictionSummary = useMemo(() => {
    const aggAvg = (rows: Array<{ tahun: number; value: number }>) => {
      const map = new Map<number, number[]>();
      rows.forEach((row) => {
        if (!map.has(row.tahun)) map.set(row.tahun, []);
        map.get(row.tahun)?.push(row.value);
      });
      return Array.from(map.entries())
        .map(([tahun, values]) => ({
          tahun,
          value: values.reduce((a, b) => a + b, 0) / values.length,
        }))
        .sort((a, b) => a.tahun - b.tahun);
    };

    const aggSum = (rows: Array<{ tahun: number; value: number }>) => {
      const map = new Map<number, number[]>();
      rows.forEach((row) => {
        if (!map.has(row.tahun)) map.set(row.tahun, []);
        map.get(row.tahun)?.push(row.value);
      });
      return Array.from(map.entries())
        .map(([tahun, values]) => ({
          tahun,
          value: values.reduce((a, b) => a + b, 0),
        }))
        .sort((a, b) => a.tahun - b.tahun);
    };

    return {
      pkh: aggSum(predictionRows.pkh || []),
      kemiskinan_abs: aggSum(predictionRows.kemiskinan_abs || []),
      kemiskinan: aggAvg(predictionRows.kemiskinan || []),
    };
  }, [predictionRows]);

  const trendInfo = useMemo(() => {
    if (!trend.length) return null;
    const first = trend[0];
    const last = trend[trend.length - 1];
    const delta = last.value - first.value;
    return {
      startYear: first.tahun,
      endYear: last.tahun,
      startValue: first.value,
      endValue: last.value,
      delta,
    };
  }, [trend]);

  const trendRows = useMemo(() => {
    if (!trend.length) return [];
    return trend.map((row, idx) => {
      const prev = idx > 0 ? trend[idx - 1].value : null;
      const change = prev !== null ? row.value - prev : null;
      return {
        tahun: row.tahun,
        value: row.value,
        change,
      };
    });
  }, [trend]);

  const barChartData = useMemo(() => {
    if (!summaryRows.length) return [];
    return summaryRows.map((row) => ({
      year: row.year,
      pkh: row.total_penerima_pkh,
      kemiskinan: row.rata_persen_kemiskinan,
      miskin: row.total_penduduk_miskin_ribu * 1000,
    }));
  }, [summaryRows]);

  const compareNextYear = useMemo(() => {
    if (!summary) return null;
    const nextYear = summary.year + 1;
    const predPKH = predictionSummary.pkh.find((row) => row.tahun === nextYear)?.value ?? null;
    const predKemiskinan = predictionSummary.kemiskinan.find((row) => row.tahun === nextYear)?.value ?? null;
    const predAbs = predictionSummary.kemiskinan_abs.find((row) => row.tahun === nextYear)?.value ?? null;

    const label = (pred: number | null, actual: number) => {
      if (pred === null || Number.isNaN(pred)) return "Tidak tersedia";
      if (pred > actual) return "Prediksi naik";
      if (pred < actual) return "Prediksi turun";
      return "Prediksi stabil";
    };

    return {
      year: summary.year,
      nextYear,
      actualPKH: summary.total_penerima_pkh,
      actualKemiskinan: summary.rata_persen_kemiskinan,
      actualAbs: summary.total_penduduk_miskin_ribu,
      predPKH,
      predKemiskinan,
      predAbs,
      labelPKH: label(predPKH, summary.total_penerima_pkh),
      labelKemiskinan: label(predKemiskinan, summary.rata_persen_kemiskinan),
      labelAbs: label(predAbs, summary.total_penduduk_miskin_ribu),
    };
  }, [summary, predictionSummary]);


  return (
    <Layout>
      <PageHeader
        title="Ringkasan Program PKH"
        subtitle="Gambaran umum kemiskinan dan penerima PKH di Jawa Barat pada periode 2017-2024."
      />
      <FiltersBar
        year={year}
        setYear={setYear}
        metric={metric}
        setMetric={setMetric}
        tipe={tipe}
        setTipe={setTipe}
        kabkotaCode={kabkotaCode}
        setKabkotaCode={setKabkotaCode}
        kabkotaOptions={kabkotaOptions}
        showMetric={false}
        showExport
        exportUrl={`${API_BASE}/api/report/summary?start=2017&end=2024${exportParams}`}
      />

      <section className="hero">
        <div className="hero-card">
          <div className="kpi">
            <span className="badge">Total Penerima PKH</span>
            <div className="kpi-value">{summary ? formatNumber(summary.total_penerima_pkh) : "-"}</div>
          </div>
        </div>
        <div className="hero-card">
          <div className="kpi">
            <span className="badge">Rata Kemiskinan (%)</span>
            <div className="kpi-value">{summary ? formatFloat(summary.rata_persen_kemiskinan, 2) : "-"}</div>
          </div>
        </div>
        <div className="hero-card">
          <div className="kpi">
            <span className="badge">Total Miskin (orang)</span>
            <div className="kpi-value">
              {summary ? formatRibuToOrang(summary.total_penduduk_miskin_ribu) : "-"}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h3>Tren Kemiskinan (Rata-rata)</h3>
        </div>
        <div className="card">
          <svg width="100%" height="160" viewBox="0 0 600 160">
            {trend.length > 1 && (
              <polyline
                fill="none"
                stroke="#2b6a5b"
                strokeWidth="3"
                points={trend
                  .map((p, i) => {
                    const x = (i / (trend.length - 1)) * 560 + 20;
                    const min = Math.min(...trend.map((t) => t.value));
                    const max = Math.max(...trend.map((t) => t.value));
                    const y = 130 - ((p.value - min) / (max - min || 1)) * 100;
                    return `${x},${y}`;
                  })
                  .join(" ")}
              />
            )}
            {trend.map((p, i) => {
              if (trend.length > 8 && i % 2 !== 0) return null;
              const x = (i / (trend.length - 1 || 1)) * 560 + 20;
              return (
                <text key={p.tahun} x={x} y={150} textAnchor="middle" fontSize="10" fill="#6f665c">
                  {p.tahun}
                </text>
              );
            })}
          </svg>
          {trendInfo ? (
            <div className="legend">
              <span>
                {trendInfo.startYear} -> {trendInfo.endYear}: {formatFloat(trendInfo.startValue, 2)}% ->{" "}
                {formatFloat(trendInfo.endValue, 2)}% (
                {trendInfo.delta >= 0 ? "+" : ""}
                {formatFloat(trendInfo.delta, 2)} poin)
              </span>
              <span>Garis menunjukkan rata-rata % kemiskinan per tahun.</span>
            </div>
          ) : (
            <div className="legend">
              <span>Garis menunjukkan rata-rata % kemiskinan per tahun.</span>
            </div>
          )}
          {trendRows.length > 0 && (
            <div className="table-wrap">
              <table className="table table-small">
                <thead>
                  <tr>
                    <th>Tahun</th>
                    <th>Nilai (%)</th>
                    <th>Perubahan</th>
                  </tr>
                </thead>
                <tbody>
                  {trendRows.map((row) => (
                    <tr key={row.tahun}>
                      <td>{row.tahun}</td>
                      <td>{formatFloat(row.value, 2)}%</td>
                      <td>
                        {row.change === null
                          ? "-"
                          : `${row.change >= 0 ? "Naik" : "Turun"} ${formatFloat(Math.abs(row.change), 2)} poin`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h3>Ringkasan per Tahun</h3>
        </div>
        <div className="card">
          {barChartData.length === 0 ? (
            <div className="empty-state">Data ringkasan belum tersedia.</div>
          ) : (
            <div className="bar-grid">
              <div className="bar-card">
                <div className="bar-card-title">PKH</div>
                <div className="mini-bar-chart">
                  {barChartData.map((row) => {
                    const maxPKH = Math.max(...barChartData.map((d) => d.pkh));
                    const pkhHeight = Math.round((row.pkh / (maxPKH || 1)) * 100);
                    return (
                      <div key={row.year} className="bar-group">
                        <div className="bar-stack">
                          <span
                            className="bar bar-pkh"
                            style={{ height: `${pkhHeight}px` }}
                            data-tooltip={`PKH ${row.year}: ${formatNumber(row.pkh)}`}
                          />
                        </div>
                        <div className="bar-label">{row.year}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="bar-card">
                <div className="bar-card-title">Kemiskinan %</div>
                <div className="mini-bar-chart">
                  {barChartData.map((row) => {
                    const maxKemiskinan = Math.max(...barChartData.map((d) => d.kemiskinan));
                    const kemHeight = Math.round((row.kemiskinan / (maxKemiskinan || 1)) * 100);
                    return (
                      <div key={row.year} className="bar-group">
                        <div className="bar-stack">
                          <span
                            className="bar bar-kem"
                            style={{ height: `${kemHeight}px` }}
                            data-tooltip={`Kemiskinan ${row.year}: ${formatFloat(row.kemiskinan, 2)}%`}
                          />
                        </div>
                        <div className="bar-label">{row.year}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="bar-card">
                <div className="bar-card-title">Miskin (orang)</div>
                <div className="mini-bar-chart">
                  {barChartData.map((row) => {
                    const maxMiskin = Math.max(...barChartData.map((d) => d.miskin));
                    const miskinHeight = Math.round((row.miskin / (maxMiskin || 1)) * 100);
                    return (
                      <div key={row.year} className="bar-group">
                        <div className="bar-stack">
                          <span
                            className="bar bar-miskin"
                            style={{ height: `${miskinHeight}px` }}
                            data-tooltip={`Miskin ${row.year}: ${formatNumber(Math.round(row.miskin))}`}
                          />
                        </div>
                        <div className="bar-label">{row.year}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Tahun</th>
                  <th>PKH</th>
                  <th>Perubahan</th>
                  <th>Kemiskinan %</th>
                  <th>Perubahan</th>
                  <th>Miskin (orang)</th>
                  <th>Perubahan</th>
                </tr>
              </thead>
              <tbody>
                {summaryRowsWithYoy.length === 0 ? (
                  <tr>
                    <td colSpan={7}>Data belum tersedia.</td>
                  </tr>
                ) : (
                  summaryRowsWithYoy.map((row) => (
                    <tr key={row.year}>
                      <td>{row.year}</td>
                      <td>{formatNumber(row.total_penerima_pkh)}</td>
                      <td className={row.yoyPKH === null ? "" : row.yoyPKH >= 0 ? "text-neg" : "text-pos"}>
                        {row.yoyPKH === null
                          ? "-"
                          : `${row.yoyPKH >= 0 ? "+" : ""}${formatNumber(Math.round(row.yoyPKH))}`}
                      </td>
                      <td>{formatFloat(row.rata_persen_kemiskinan, 2)}</td>
                      <td className={row.yoyKemiskinan === null ? "" : row.yoyKemiskinan >= 0 ? "text-neg" : "text-pos"}>
                        {row.yoyKemiskinan === null
                          ? "-"
                          : `${row.yoyKemiskinan >= 0 ? "+" : ""}${formatFloat(row.yoyKemiskinan, 2)}`}
                      </td>
                      <td>{formatRibuToOrang(row.total_penduduk_miskin_ribu)}</td>
                      <td className={row.yoyAbs === null ? "" : row.yoyAbs >= 0 ? "text-neg" : "text-pos"}>
                        {row.yoyAbs === null
                          ? "-"
                          : `${row.yoyAbs >= 0 ? "+" : ""}${formatRibuToOrang(row.yoyAbs)}`}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h3>Perbandingan Aktual vs Prediksi (Tahun Berikutnya)</h3>
        </div>
        <div className="card">
          {compareNextYear && compareNextYear.predPKH !== null ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Indikator</th>
                    <th>{compareNextYear.year} (Aktual)</th>
                    <th>{compareNextYear.nextYear} (Prediksi)</th>
                    <th>Perubahan</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>PKH (penerima)</td>
                    <td>{formatNumber(compareNextYear.actualPKH)}</td>
                    <td>{formatNumber(Math.round(compareNextYear.predPKH))}</td>
                    <td>
                      {formatNumber(Math.round(compareNextYear.predPKH - compareNextYear.actualPKH))} (
                      {compareNextYear.labelPKH})
                    </td>
                  </tr>
                  <tr>
                    <td>Kemiskinan (%)</td>
                    <td>{formatFloat(compareNextYear.actualKemiskinan, 2)}%</td>
                    <td>{formatFloat(compareNextYear.predKemiskinan ?? 0, 2)}%</td>
                    <td>
                      {formatFloat((compareNextYear.predKemiskinan ?? 0) - compareNextYear.actualKemiskinan, 2)} (
                      {compareNextYear.labelKemiskinan})
                    </td>
                  </tr>
                  <tr>
                    <td>Miskin (orang)</td>
                    <td>{formatRibuToOrang(compareNextYear.actualAbs)}</td>
                    <td>{formatRibuToOrang(compareNextYear.predAbs ?? 0)}</td>
                    <td>
                      {formatRibuToOrang((compareNextYear.predAbs ?? 0) - compareNextYear.actualAbs)} (
                      {compareNextYear.labelAbs})
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p>Data perbandingan belum tersedia.</p>
          )}
          <div className="note">
            Prediksi menggunakan metode otomatis dari data historis. Detail metode tersedia di halaman Prediksi.
          </div>
        </div>
      </section>

    </Layout>
  );
}
