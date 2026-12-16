import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import { Activity, ArrowUpRight } from "lucide-react";
import RouteLab from "../components/route-lab";
import type { Language } from "../lib/i18n";
function Demo() {
  const [lang, setLang] = useState<Language>("az");
  const az = lang === "az";
  const [offlineReady, setOfflineReady] = useState(false);
  const [connected, setConnected] = useState(true);
  useEffect(() => {
    const sync = () => setConnected(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker
        .register("./offline.js", { scope: "./" })
        .then(() => navigator.serviceWorker.ready)
        .then(async (reg) => {
          if (reg.scope !== new URL("./", location.href).href) return;
          const ready = await Promise.all(
            ["./", "demo.js", "../app/urban.css", "../app/campus.css"].map(
              (path) => caches.match(new URL(path, location.href).href),
            ),
          );
          setOfflineReady(ready.every(Boolean));
        })
        .catch(() => {
          /* The online drill works without storage permission. */
        });
    }
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  return (
    <>
      <header>
        <div className="uc-head">
          <div className="uc-logo">
            <Activity size={36} /> <h1>Urban Crisis</h1>
          </div>
          <button
            onClick={() => {
              document.documentElement.lang = az ? "en" : "az";
              setLang(az ? "en" : "az");
            }}
          >
            {az ? "EN" : "AZ"}
          </button>
          <a href="https://urban-main.turqan522.workers.dev/">
            {az ? "Əsas tətbiq" : "Main app"}
            <ArrowUpRight size={16} />
          </a>
        </div>
      </header>
      <main>
        {!connected && (
          <p className="dc-offline" role="status">
            {az
              ? "İnternet bağlantısı yoxdur. Məşq bu cihazda davam edir."
              : "Offline. The drill continues on this device."}
          </p>
        )}
        <RouteLab lang={lang} />
        <footer>
          <span>
            {az
              ? "Simulyasiya · Real SOS göndərilmir"
              : "Simulation · No real SOS is sent"}
          </span>
          {offlineReady && (
            <span>
              {az
                ? "Bu cihazda oflayn məşq hazırdır"
                : "Offline drill available on this device"}
            </span>
          )}
          <a href="https://fhn.gov.az/az/elaqe/112-zeng-merkezi">
            {az ? "FHN · 112 haqqında" : "Emergency service · 112"}
          </a>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("app")!).render(<Demo />);
