"use client";
import { useEffect, useState } from "react";
import { Users, Footprints } from "lucide-react";
import Personal from "./personal-drill";
import Campus from "./campus";
import DrillTour from "./drill-tour";
import type { Language } from "../lib/i18n";

export default function RouteLab({ lang }: { lang: Language }) {
  const [group, setGroup] = useState(true);
  const az = lang === "az";
  useEffect(() => {
    const onHash = () => {
      if (location.hash.startsWith("#drill=")) setGroup(true);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return (
    <div className="uc-lab uc-workbench">
      <nav className="dc-tabs" aria-label={az ? "Məşq növü" : "Drill type"}>
        <button aria-pressed={group} onClick={() => setGroup(true)}>
          <Users size={16} />
          {az ? "Qrup məşqi" : "Group drill"}
        </button>
        <button aria-pressed={!group} onClick={() => setGroup(false)}>
          <Footprints size={16} />
          {az ? "Fərdi marşrut" : "Personal route"}
        </button>
        <DrillTour lang={lang} />
      </nav>
      <div hidden={!group}>
        <Campus lang={lang} />
      </div>
      {!group && <Personal lang={lang} />}
    </div>
  );
}
