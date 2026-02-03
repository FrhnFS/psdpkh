import Layout from "../components/Layout";
import FiltersBar from "../components/FiltersBar";
import PageHeader from "../components/PageHeader";
import { useDashboardData } from "../lib/useDashboardData";

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

function formatFloat(value: number, digits = 3) {
  return value.toFixed(digits);
}

function ratioClass(ratio: number | null | undefined) {
  if (ratio === null || ratio === undefined) return "";
  if (ratio < 0) return "text-pos";
  if (ratio > 0) return "text-neg";
  return "text-neutral";
}

export default function Efektivitas() {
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
    effectiveness,
  } = useDashboardData();

  const ratioValues = effectiveness
    .map((row) => row.ratio)
    .filter((value): value is number => value !== null && value !== undefined);
  const ratioNonZero = ratioValues.filter((value) => value !== 0);
  const avgRatio =
    ratioNonZero.length > 0 ? ratioNonZero.reduce((a, b) => a + b, 0) / ratioNonZero.length : null;
  const dominantDirection = ratioNonZero.length
    ? ratioNonZero.filter((value) => value < 0).length >= ratioNonZero.filter((value) => value > 0).length
      ? "Cenderung membaik"
      : "Cenderung memburuk"
    : "-";
  const minRatio = ratioNonZero.length ? Math.min(...ratioNonZero) : null;
  const maxRatio = ratioNonZero.length ? Math.max(...ratioNonZero) : null;

  return (
    <Layout>
      <PageHeader
        title="Efektivitas"
        subtitle="Rasio perubahan kemiskinan terhadap perubahan penerima PKH per tahun."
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
            <span className="kpi-label">Rata-rata Rasio</span>
            <div className="kpi-value">{avgRatio !== null ? formatFloat(avgRatio, 4) : "-"}</div>
            <span className="note">
              Valid: {ratioNonZero.length} dari {effectiveness.length || 0}
            </span>
          </div>
        </div>
        <div className="hero-card">
          <div className="kpi">
            <span className="kpi-label">Arah Dominan</span>
            <div className="kpi-value">{dominantDirection}</div>
            <span className="note">
              Min: {minRatio !== null ? formatFloat(minRatio, 4) : "-"} | Max:{" "}
              {maxRatio !== null ? formatFloat(maxRatio, 4) : "-"}
            </span>
          </div>
        </div>
        <div className="hero-card">
          <div className="kpi">
            <span className="kpi-label">Jumlah Tahun</span>
            <div className="kpi-value">{effectiveness.length || "-"}</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h3>Efektivitas (Delta Kemiskinan / Delta PKH)</h3>
        </div>
        <div className="card">
          <div className="note">
            Cara baca:
            <br />- Delta PKH: perubahan jumlah penerima PKH dibanding tahun sebelumnya (positif = naik).
            <br />- Delta Kemiskinan: perubahan % kemiskinan dibanding tahun sebelumnya (negatif = kemiskinan turun).
            <br />- Rasio = Delta Kemiskinan / Delta PKH.
            <br />Interpretasi cepat:
            <br />- Rasio negatif + Delta PKH positif = indikasi PKH naik bersamaan dengan kemiskinan turun.
            <br />- Rasio positif + Delta PKH positif = kemiskinan naik walau PKH naik (indikasi belum efektif / ada faktor lain).
            <br />Catatan: ini indikator arah, bukan bukti sebab-akibat.
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Tahun</th>
                  <th>Delta PKH</th>
                  <th>Delta Kemiskinan</th>
                  <th>Rasio</th>
                </tr>
              </thead>
              <tbody>
                {effectiveness.map((row) => (
                  <tr key={row.tahun}>
                    <td>{row.tahun}</td>
                    <td>
                      {row.delta_pkh !== null && row.delta_pkh !== undefined ? formatNumber(Math.round(row.delta_pkh)) : "-"}
                    </td>
                    <td>
                      {row.delta_kemiskinan !== null && row.delta_kemiskinan !== undefined
                        ? formatFloat(row.delta_kemiskinan)
                        : "-"}
                    </td>
                    <td className={ratioClass(row.ratio)}>
                      {row.ratio !== null && row.ratio !== undefined ? formatFloat(row.ratio, 6) : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </Layout>
  );
}
