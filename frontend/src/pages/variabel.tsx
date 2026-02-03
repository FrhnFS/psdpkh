import { useEffect, useMemo, useState } from "react";

import Layout from "../components/Layout";
import FiltersBar from "../components/FiltersBar";
import PageHeader from "../components/PageHeader";
import { useDashboardData } from "../lib/useDashboardData";
import { apiGet } from "../services/api";

type VariableRow = {
  kode_kabupaten_kota: number;
  nama_kabupaten_kota: string;
  value: number;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

function formatFloat(value: number, digits = 2) {
  return value.toFixed(digits);
}

export default function VariabelTambahan() {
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
  } = useDashboardData();

  const [pdrbRows, setPdrbRows] = useState<VariableRow[]>([]);
  const [pengRows, setPengRows] = useState<VariableRow[]>([]);

  useEffect(() => {
    apiGet(`/api/variables/pdrb-growth?year=${year}&tipe=${tipe}&kabkota=${kabkotaCode ?? ""}`)
      .then((res) => setPdrbRows(res?.data || []))
      .catch(() => setPdrbRows([]));
  }, [year, tipe, kabkotaCode]);

  useEffect(() => {
    apiGet(`/api/variables/pengangguran?year=${year}&tipe=${tipe}&kabkota=${kabkotaCode ?? ""}`)
      .then((res) => setPengRows(res?.data || []))
      .catch(() => setPengRows([]));
  }, [year, tipe, kabkotaCode]);

  const pdrbAvg = useMemo(() => {
    if (!pdrbRows.length) return null;
    return pdrbRows.reduce((a, b) => a + b.value, 0) / pdrbRows.length;
  }, [pdrbRows]);

  const pengTotal = useMemo(() => {
    if (!pengRows.length) return null;
    return pengRows.reduce((a, b) => a + b.value, 0);
  }, [pengRows]);

  return (
    <Layout>
      <PageHeader
        title="Variabel Tambahan"
        subtitle="Menampilkan PDRB Growth dan Pengangguran sebagai variabel kontrol."
        tag="Tambahan"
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
            <span className="kpi-label">Rata-rata PDRB Growth</span>
            <div className="kpi-value">{pdrbAvg !== null ? `${formatFloat(pdrbAvg, 2)}%` : "-"}</div>
          </div>
        </div>
        <div className="hero-card">
          <div className="kpi">
            <span className="kpi-label">Total Pengangguran</span>
            <div className="kpi-value">{pengTotal !== null ? formatNumber(Math.round(pengTotal)) : "-"}</div>
          </div>
        </div>
        <div className="hero-card">
          <div className="kpi">
            <span className="kpi-label">Tahun</span>
            <div className="kpi-value">{year}</div>
          </div>
        </div>
      </section>

      <section className="section grid-2">
        <div className="card">
          <div className="section-title">
            <h3>PDRB Growth (%)</h3>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Kab/Kota</th>
                  <th>Nilai (%)</th>
                </tr>
              </thead>
              <tbody>
                {pdrbRows.length === 0 ? (
                  <tr>
                    <td colSpan={2}>Data belum tersedia.</td>
                  </tr>
                ) : (
                  pdrbRows.slice(0, 12).map((row) => (
                    <tr key={row.kode_kabupaten_kota}>
                      <td>{row.nama_kabupaten_kota}</td>
                      <td>{formatFloat(row.value, 2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="note">Menampilkan 12 wilayah dengan PDRB growth tertinggi.</div>
        </div>

        <div className="card">
          <div className="section-title">
            <h3>Pengangguran (orang)</h3>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Kab/Kota</th>
                  <th>Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {pengRows.length === 0 ? (
                  <tr>
                    <td colSpan={2}>Data belum tersedia.</td>
                  </tr>
                ) : (
                  pengRows.slice(0, 12).map((row) => (
                    <tr key={row.kode_kabupaten_kota}>
                      <td>{row.nama_kabupaten_kota}</td>
                      <td>{formatNumber(Math.round(row.value))}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="note">Menampilkan 12 wilayah dengan pengangguran tertinggi.</div>
        </div>
      </section>
    </Layout>
  );
}
