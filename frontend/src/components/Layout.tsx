import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";

type LayoutProps = {
  children: ReactNode;
};

export default function Layout({ children }: LayoutProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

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

  const handleNavigate = () => {
    if (isMobile) {
      setIsOpen(false);
    }
  };
  return (
    <main className={`layout ${isOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Sidebar isOpen={isOpen} onToggle={() => setIsOpen((open) => !open)} onNavigate={handleNavigate} />
      <div
        className={`sidebar-overlay ${isOpen ? "show" : ""}`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />
      <section className="content">
        {children}
      </section>
    </main>
  );
}
