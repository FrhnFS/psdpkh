import { useMemo, useState } from "react";

import Layout from "../components/Layout";
import FiltersBar from "../components/FiltersBar";
import PageHeader from "../components/PageHeader";
import { useDashboardData } from "../lib/useDashboardData";

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

function formatFloat(value: number, digits = 2) {
  return value.toFixed(digits);
}

export default function Analisis() {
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
    scatter,
    insights,
    correlation,
    regression,
  } = useDashboardData();

  const [scatterHover, setScatterHover] = useState<typeof scatter[number] | null>(null);

  const scatterX = scatter.map((row) => row.jumlah_penerima_manfaat);
  const scatterY = scatter.map((row) => row.persentase_penduduk_miskin);
  const scatterMinX = scatterX.length ? Math.min(...scatterX) : 0;
  const scatterMaxX = scatterX.length ? Math.max(...scatterX) : 1;
  const scatterMinY = scatterY.length ? Math.min(...scatterY) : 0;
  const scatterMaxY = scatterY.length ? Math.max(...scatterY) : 1;

  const correlationSummary = useMemo(() => {
    if (correlation?.r === null || correlation?.r === undefined) return null;
    const r = correlation.r;
    const abs = Math.abs(r);
    const strength =
      abs < 0.2
        ? "sangat lemah"
        : abs < 0.4
          ? "lemah"
          : abs < 0.6
            ? "sedang"
            : abs < 0.8
              ? "kuat"
              : "sangat kuat";
    const direction = r > 0 ? "positif" : r < 0 ? "negatif" : "netral";
    return { r, strength, direction };
  }, [correlation?.r]);

  const regressionSummary = useMemo(() => {
    if (regression?.r2 === null || regression?.r2 === undefined) return null;
    const r2 = regression.r2;
    const quality =
      r2 < 0.2
        ? "rendah"
        : r2 < 0.4
          ? "cukup"
          : r2 < 0.6
            ? "sedang"
            : r2 < 0.8
              ? "baik"
              : "sangat baik";
    const slopeNote =
      regression?.slope === null || regression?.slope === undefined
        ? null
        : regression.slope > 0
          ? "PKH naik -> kemiskinan cenderung naik"
          : regression.slope < 0
            ? "PKH naik -> kemiskinan cenderung turun"
            : "PKH naik -> kemiskinan relatif stabil";
    return { r2, quality, slopeNote };
  }, [regression?.r2, regression?.slope]);


  return (
    <Layout>
      <PageHeader
        title="Analisis Statistik"
        subtitle="Scatter, korelasi, regresi, dan insight otomatis untuk hubungan PKH dan kemiskinan."
        tag="Lanjutan"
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
      />

      <section className="hero">
        <div className="hero-card">
          <div className="kpi">
            <span className="kpi-label">Korelasi (r)</span>
            <div className="kpi-value">
              {correlation?.r !== null && correlation?.r !== undefined ? formatFloat(correlation.r, 3) : "-"}
            </div>
          </div>
        </div>
        <div className="hero-card">
          <div className="kpi">
            <span className="kpi-label">Regresi (r2)</span>
            <div className="kpi-value">
              {regression?.r2 !== null && regression?.r2 !== undefined ? formatFloat(regression.r2, 3) : "-"}
            </div>
          </div>
        </div>
        <div className="hero-card">
          <div className="kpi">
            <span className="kpi-label">Jumlah Titik</span>
            <div className="kpi-value">{scatter.length || "-"}</div>
          </div>
        </div>
      </section>

      <section className="section grid-2">
        <div className="card">
          <div className="section-title">
            <h3>Scatter PKH vs Kemiskinan</h3>
          </div>
          <div className="note">
            Setiap titik mewakili kab/kota. Sumbu X = jumlah penerima PKH, sumbu Y = persentase kemiskinan.
          </div>
          {scatter.length > 0 ? (
            <>
              <svg width="100%" height="240" viewBox="0 0 600 240">
                {scatter.map((row, idx) => {
                  const x =
                    40 +
                    ((row.jumlah_penerima_manfaat - scatterMinX) / (scatterMaxX - scatterMinX || 1)) * 520;
                  const y =
                    200 -
                    ((row.persentase_penduduk_miskin - scatterMinY) / (scatterMaxY - scatterMinY || 1)) * 150;
                  return (
                    <circle
                      key={idx}
                      cx={x}
                      cy={y}
                      r={5}
                      fill="#d46b2c"
                      opacity={0.85}
                      onMouseEnter={() => setScatterHover(row)}
                      onMouseLeave={() => setScatterHover(null)}
                    />
                  );
                })}
              </svg>
              <div className="legend">
                <span>PKH (X)</span>
                <span>Kemiskinan % (Y)</span>
              </div>
            </>
          ) : (
            <p>Data scatter belum tersedia.</p>
          )}
          {scatterHover && (
            <div className="tooltip">
              {scatterHover.nama_kabupaten_kota} | PKH: {formatNumber(Math.round(scatterHover.jumlah_penerima_manfaat))} |
              Kemiskinan: {formatFloat(scatterHover.persentase_penduduk_miskin, 2)}%
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-title">
            <h3>Insight Otomatis (2017-2024)</h3>
          </div>
          <div className="note">
            Ringkasan perubahan terbesar untuk membantu fokus wilayah prioritas.
          </div>
          {insights ? (
            <>
              <div className="grid-2">
                <div>
                  <strong>Top Perbaikan</strong>
                  <ul>
                    {(insights.top_improve || []).map((row) => (
                      <li key={row.kode_kabupaten_kota}>
                        {row.nama_kabupaten_kota} ({formatFloat(row.delta_kemiskinan, 2)}%)
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <strong>Top Memburuk</strong>
                  <ul>
                    {(insights.top_worsen || []).map((row) => (
                      <li key={row.kode_kabupaten_kota}>
                        {row.nama_kabupaten_kota} (+{formatFloat(row.delta_kemiskinan, 2)}%)
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                <strong>PKH Paling Naik</strong>
                <ul>
                  {(insights.top_pkh_increase || []).map((row) => (
                    <li key={row.kode_kabupaten_kota}>
                      {row.nama_kabupaten_kota} (+{formatNumber(Math.round(row.delta_pkh))})
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p>Insight belum tersedia.</p>
          )}
        </div>
      </section>

      <section className="section grid-2">
        <div className="card">
          <div className="section-title">
            <h3>Korelasi (PKH vs Kemiskinan)</h3>
          </div>
          <p>
            N = {correlation?.n ?? "-"} | r =
            {correlation?.r !== null && correlation?.r !== undefined ? formatFloat(correlation.r, 3) : "-"}
          </p>
          {correlationSummary ? (
            <div className="note">
              Hubungan {correlationSummary.direction} dengan kekuatan {correlationSummary.strength}. r mendekati 0
              berarti hubungan lemah.
            </div>
          ) : (
            <div className="note">r berada di rentang -1 sampai 1; semakin dekat ke 0, hubungan makin lemah.</div>
          )}
        </div>
        <div className="card">
          <div className="section-title">
            <h3>Regresi Linier</h3>
          </div>
          <p>
            slope =
            {regression?.slope !== null && regression?.slope !== undefined ? formatFloat(regression.slope, 6) : "-"} |
            r2 = {regression?.r2 !== null && regression?.r2 !== undefined ? formatFloat(regression.r2, 4) : "-"}
          </p>
          <p>
            p-value =
            {regression?.p_value !== null && regression?.p_value !== undefined
              ? formatFloat(regression.p_value, 6)
              : "-"}
          </p>
          {regressionSummary ? (
            <div className="note">
              Kualitas model {regressionSummary.quality}. {regressionSummary.slopeNote}
            </div>
          ) : (
            <div className="note">r2 mendekati 1 berarti model lebih baik menjelaskan variasi data.</div>
          )}
        </div>
      </section>


    </Layout>
  );
}
