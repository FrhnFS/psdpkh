import Layout from "../components/Layout";
import PageHeader from "../components/PageHeader";

export default function Metodologi() {
  return (
    <Layout>
      <PageHeader
        title="Metodologi & Dataset"
        subtitle="Ringkasan proses data mining prediktif, cakupan data, dan tahapan analisis."
        tag="Dokumentasi"
      />

      <section className="section">
        <div className="card">
          <div className="section-title">
            <h3>Tahapan Data Mining (KDD)</h3>
          </div>
          <div className="note">Alur KDD yang digunakan pada proyek ini.</div>
          <div className="flow-diagram" role="img" aria-label="Tahapan KDD dari selection hingga presentation">
            <div className="flow-step">Selection</div>
            <div className="flow-arrow">-&gt;</div>
            <div className="flow-step">Cleaning</div>
            <div className="flow-arrow">-&gt;</div>
            <div className="flow-step">Transformation</div>
            <div className="flow-arrow">-&gt;</div>
            <div className="flow-step">Data Mining</div>
            <div className="flow-arrow">-&gt;</div>
            <div className="flow-step">Evaluation</div>
            <div className="flow-arrow">-&gt;</div>
            <div className="flow-step">Presentation</div>
          </div>
          <div className="method-grid">
            <div className="method-card">
              <div className="method-title">1. Selection</div>
              <p>Memilih data PKH dan kemiskinan (2017-2024) dari sumber resmi.</p>
            </div>
            <div className="method-card">
              <div className="method-title">2. Cleaning</div>
              <p>Normalisasi nama wilayah, cek data hilang, dan konsistensi format.</p>
            </div>
            <div className="method-card">
              <div className="method-title">3. Transformation</div>
              <p>Agregasi per tahun dan per kab/kota agar siap dianalisis.</p>
            </div>
            <div className="method-card">
              <div className="method-title">4. Data Mining</div>
              <p>Korelasi, regresi, dan pemodelan prediksi berbasis data historis.</p>
            </div>
            <div className="method-card">
              <div className="method-title">5. Evaluation</div>
              <p>Evaluasi akurasi menggunakan MAE, RMSE, dan MAPE.</p>
            </div>
            <div className="method-card">
              <div className="method-title">6. Presentation</div>
              <p>Hasil disajikan dalam dashboard untuk interpretasi dan keputusan.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="card">
          <div className="section-title">
            <h3>Cakupan Dataset</h3>
          </div>
          <div className="note">Periode dan cakupan wilayah yang dianalisis.</div>
          <div className="dataset-grid">
            <div className="panel">
              <strong>Periode</strong>
              <p>2017 - 2024</p>
              <strong>Wilayah</strong>
              <p>Jawa Barat (kabupaten/kota)</p>
            </div>
            <div className="panel">
              <strong>Variabel Utama</strong>
              <ul>
                <li>Jumlah penerima PKH</li>
                <li>Persentase penduduk miskin</li>
                <li>Jumlah penduduk miskin</li>
              </ul>
            </div>
          </div>
          <div className="note">
            Sumber data utama berasal dari Open Data Jabar dan data spasial batas administrasi.
          </div>
          <div className="dataset-cards">
            <div className="dataset-card">
              <div>
                <div className="dataset-title">Jumlah penerima PKH per kab/kota</div>
                <div className="dataset-meta">Open Data Jabar</div>
              </div>
              <a
                className="dataset-button"
                href="https://opendata.jabarprov.go.id/id/dataset/jumlah-penerima-bantuan-program-keluarga-harapan-pkh-berdasarkan-kabupatenkota-di-jawa-barat"
                target="_blank"
                rel="noreferrer"
              >
                Buka Dataset
              </a>
            </div>
            <div className="dataset-card">
              <div>
                <div className="dataset-title">Persentase penduduk miskin per kab/kota</div>
                <div className="dataset-meta">Open Data Jabar</div>
              </div>
              <a
                className="dataset-button"
                href="https://opendata.jabarprov.go.id/id/dataset/persentase-penduduk-miskin-berdasarkan-kabupatenkota-di-jawa-barat"
                target="_blank"
                rel="noreferrer"
              >
                Buka Dataset
              </a>
            </div>
            <div className="dataset-card">
              <div>
                <div className="dataset-title">Jumlah penduduk miskin per kab/kota</div>
                <div className="dataset-meta">Open Data Jabar</div>
              </div>
              <a
                className="dataset-button"
                href="https://opendata.jabarprov.go.id/id/dataset/jumlah-penduduk-miskin-berdasarkan-kabupatenkota-di-jawa-barat"
                target="_blank"
                rel="noreferrer"
              >
                Buka Dataset
              </a>
            </div>
            <div className="dataset-card">
              <div>
                <div className="dataset-title">Batas administrasi kab/kota Jawa Barat</div>
                <div className="dataset-meta">GeoJSON</div>
              </div>
              <span className="dataset-chip">Data lokal</span>
            </div>
          </div>
          <div className="note">
            Data mentah berada di folder <strong>data/raw</strong>, sedangkan hasil olahan berada di <strong>data/processed</strong>.
          </div>
        </div>
      </section>
    </Layout>
  );
}
