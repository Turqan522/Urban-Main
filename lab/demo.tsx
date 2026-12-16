import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Activity, ArrowUpRight } from "lucide-react";
import RouteLab from "../components/route-lab";
import type { Language } from "../lib/i18n";
function Demo() {
  const [lang, setLang] = useState<Language>("az");
  const az = lang === "az";
  return (
    <>
      <header>
        <div className="uc-head">
          <div className="uc-logo">
            <Activity size={36} /> Urban Crisis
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
        <RouteLab lang={lang} />
        <footer>
          <span>
            {az
              ? "Simulyasiya · Real SOS göndərilmir"
              : "Simulation · No real SOS is sent"}
          </span>
          <a href="https://fhn.gov.az/az/elaqe/112-zeng-merkezi">
            {az ? "FHN · 112 haqqında" : "Emergency service · 112"}
          </a>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("app")!).render(<Demo />);
