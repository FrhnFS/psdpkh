import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Sidebar from "./Sidebar";

type LayoutProps = {
  children: ReactNode;
};

export default function Layout({ children }: LayoutProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [theme, setTheme] = useState<"default" | "alt">("default");
  const [clock, setClock] = useState("--:--");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(max-width: 900px)");
    const update = () => setIsMobile(media.matches);
    update();
    if (media.addEventListener) {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }
    media.addListener(update);
    return () => media.removeListener(update);
  }, []);

  useEffect(() => {
    if (isMobile) {
      setIsOpen(false);
    }
  }, [isMobile]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("pkh-theme");
    if (saved === "alt") {
      setTheme("alt");
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-theme", theme);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("pkh-theme", theme);
    }
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const update = () =>
      setClock(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    update();
    const id = window.setInterval(update, 60000);
    return () => window.clearInterval(id);
  }, []);

  const handleNavigate = () => {
    if (isMobile) {
      setIsOpen(false);
    }
  };
  const routeLabel = router.pathname === "/"
    ? "Ringkasan"
    : `${router.pathname.replace("/", "").charAt(0).toUpperCase()}${router.pathname.replace("/", "").slice(1)}`;

  return (
    <main className={`layout ${isOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Sidebar isOpen={isOpen} onToggle={() => setIsOpen((open) => !open)} onNavigate={handleNavigate} />
      <div
        className={`sidebar-overlay ${isOpen ? "show" : ""}`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />
      <section className="content">
        <div className="content-inner">
          <div className="topbar">
            <div className="topbar-left">
              <div className="status-pill">
                <span className="status-dot" aria-hidden="true" />
                Realtime
              </div>
              <span className="status-time">Updated {clock}</span>
              <span className="status-route">{routeLabel}</span>
            </div>
            <div className="topbar-right">
              <button
                type="button"
                className="ghost"
                onClick={() => setTheme((prev) => (prev === "alt" ? "default" : "alt"))}
              >
                Tema {theme === "alt" ? "Ocean" : "Modern"}
              </button>
            </div>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
