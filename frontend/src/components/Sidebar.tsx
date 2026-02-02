import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";

const mainLinks = [
  { href: "/", label: "Ringkasan" },
  { href: "/peta", label: "Peta" },
  { href: "/efektivitas", label: "Uji Efektivitas" },
  { href: "/prediksi", label: "Prediksi" },
];

const advancedLinks = [
  { href: "/analisis", label: "Analisis" },
  { href: "/perbandingan", label: "Perbandingan" },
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
          <div className="sidebar-title">PKH Dashboard</div>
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
                {link.label}
              </Link>
            ))}
          </nav>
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
                ▼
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
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
