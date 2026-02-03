import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";

const mainLinks = [
  {
    href: "/",
    label: "Ringkasan",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4 12l8-8 8 8v7a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-7z"
          fill="currentColor"
          opacity="0.9"
        />
      </svg>
    ),
  },
  {
    href: "/prediksi",
    label: "Prediksi",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 16l5-6 4 4 5-7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="5" cy="16" r="1.6" fill="currentColor" />
        <circle cx="10" cy="10" r="1.6" fill="currentColor" />
        <circle cx="14" cy="14" r="1.6" fill="currentColor" />
        <circle cx="19" cy="7" r="1.6" fill="currentColor" />
      </svg>
    ),
  },
  {
    href: "/analisis",
    label: "Analisis",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 4h12v16H6z" fill="currentColor" opacity="0.18" />
        <path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/metodologi",
    label: "Metodologi",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
          fill="currentColor"
          opacity="0.18"
        />
        <path d="M9 8h6M9 12h6M9 16h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

const advancedLinks = [
  {
    href: "/peta",
    label: "Peta",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 6l6-2 4 2 6-2v14l-6 2-4-2-6 2V6z" fill="currentColor" opacity="0.9" />
      </svg>
    ),
  },
  {
    href: "/perbandingan",
    label: "Perbandingan",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 7h6M11 11h6M7 15h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

type SidebarProps = {
  isOpen: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
};

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6l-12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Sidebar({ isOpen, onToggle, onNavigate }: SidebarProps) {
  const router = useRouter();
  const [openAdvanced, setOpenAdvanced] = useState(false);
  return (
    <aside className={`sidebar ${isOpen ? "open" : "collapsed"}`}>
      <div className="sidebar-inner">
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-mark">PKH</div>
            <div>
              <div className="sidebar-title">PKH Dashboard</div>
              <div className="sidebar-subtitle">Jawa Barat 2017-2024</div>
            </div>
          </div>
          <button
            className="sidebar-toggle"
            type="button"
            onClick={onToggle}
            aria-label={isOpen ? "Tutup menu" : "Buka menu"}
            title={isOpen ? "Tutup menu" : "Buka menu"}
          >
            {isOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
        <div className="nav-groups">
          <div className="nav-section">
            <span className="nav-section-icon" aria-hidden="true">
              ★
            </span>
            <div>
              <div className="nav-section-label">Fitur Utama</div>
              <div className="nav-section-note">Inti data mining & prediksi</div>
            </div>
          </div>
          <nav className="sidebar-nav">
            {mainLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => {
                  setOpenAdvanced(false);
                  onNavigate?.();
                }}
                className={router.pathname === link.href ? "active" : ""}
              >
                <span className="nav-icon" aria-hidden="true">
                  {link.icon}
                </span>
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>
          <div className="nav-section">
            <span className="nav-section-icon" aria-hidden="true">
              ✦
            </span>
            <div>
              <div className="nav-section-label">Fitur Pendukung</div>
              <div className="nav-section-note">Visualisasi & komparasi</div>
            </div>
          </div>
          <div className={`nav-dropdown ${openAdvanced ? "open" : ""}`}>
            <button
              type="button"
              className="nav-trigger"
              aria-haspopup="true"
              aria-expanded={openAdvanced}
              onClick={() => setOpenAdvanced((prev) => !prev)}
            >
              Analitik
              <span className="chevron" aria-hidden="true">
                v
              </span>
            </button>
            <div className="nav-menu" role="menu">
              {advancedLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    setOpenAdvanced(false);
                    onNavigate?.();
                  }}
                  className={router.pathname === link.href ? "active" : ""}
                >
                  <span className="nav-icon" aria-hidden="true">
                    {link.icon}
                  </span>
                  <span>{link.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="sidebar-foot">
          <div className="foot-label">Status</div>
          <div className="foot-value">Data terverifikasi</div>
        </div>
      </div>
    </aside>
  );
}
