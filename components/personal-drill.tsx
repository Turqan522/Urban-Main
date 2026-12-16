"use client";
import { useState } from "react";
import {
  MapPin,
  Route,
  Construction,
  Users,
  Check,
  Star,
  RotateCcw,
  Accessibility,
  ClipboardCheck,
  Navigation,
} from "lucide-react";
import { campus as city } from "../lib/crisis/drill";
import { routes } from "../lib/crisis/engine";
import { placeName, type Language } from "../lib/i18n";

const points = city.nodes.map((n, i) => ({
  id: n.id,
  x: 108 + (i % 4) * 127 + Math.floor(i / 4) * 36,
  y: 329 - Math.floor(i / 4) * 80 - (i % 4) * 15,
}));
const xy = (id: string) => points.find((p) => p.id === id)!;
const coords = (id: string) => xy(id).x + "," + xy(id).y;
const storageKey = "urban-route-lab-v1";
type Preferences = { stars: string[]; tasks: number[] };
const defaults: Preferences = { stars: [], tasks: [] };

export default function RouteLab({ lang }: { lang: Language }) {
  const tr = (az: string, en: string) => (lang === "az" ? az : en);
  const name = (v: string) => placeName(lang, v);
  const [start, setStart] = useState("n5");
  const [stepFree, setStepFree] = useState(false);
  const [scenario, setScenario] = useState(0);
  const [sort, setSort] = useState(false);
  const [pick, setPick] = useState("");
  const [initial] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "null");
      const prefs: Preferences = stored
        ? {
            stars: city.nodes
              .filter(
                (n) =>
                  Array.isArray(stored.stars) && stored.stars.includes(n.id),
              )
              .map((n) => n.id),
            tasks: [0, 1, 2, 3].filter(
              (i) => Array.isArray(stored.tasks) && stored.tasks.includes(i),
            ),
          }
        : defaults;
      return { prefs, temporary: false };
    } catch {
      return { prefs: defaults, temporary: true };
    }
  });
  const [prefs, setPrefs] = useState(initial.prefs);
  const [temporary, setTemporary] = useState(initial.temporary);
  function save(next: Preferences) {
    setPrefs(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  function change(id: string) {
    setStart(id);
    setPick("");
  }
  const origin = city.nodes.find((n) => n.id === start)!;
  const travel = (network: typeof city) =>
    routes(network, origin, stepFree).map((route) =>
      route.meters === 0 ? { ...route, minutes: 0 } : route,
    );
  const normal = travel(city);
  const first = normal[0];
  const block = scenario === 1 ? first?.roadIds[0] : undefined;
  const state = {
    ...city,
    roads: city.roads.map((r) => (r.id === block ? { ...r, closed: true } : r)),
    shelters: city.shelters.map((sh) =>
      scenario === 2 && sh.id === first?.shelter.id
        ? { ...sh, occupied: sh.capacity }
        : sh,
    ),
  };
  const ranked = travel(state);
  const fastest = ranked[0];
  if (sort)
    ranked.sort((a, b) => a.occupancy - b.occupancy || a.minutes - b.minutes);
  const selected = ranked.find((r) => r.shelter.id === pick) ?? ranked[0];
  const marked = prefs.stars.includes(start);
  const labels = [
    tr("Adi şərait", "Baseline"),
    tr("Yol bağlanır", "Road closure"),
    tr("Məntəqə dolur", "Full shelter"),
  ];
  const tasks = [
    tr("Görüş yerini razılaşdırın", "Agree on a meeting point"),
    tr("Əlaqə planını yoxlayın", "Review the contact plan"),
    tr("Alternativ məntəqə seçin", "Choose a backup shelter"),
    tr("Maneəsiz yolu sınaqdan keçirin", "Test a step-free route"),
  ];
  const minute = tr("dəq", "min");
  const road = state.roads.find((r) => r.id === block);
  return (
    <section
      className="uc-lab"
      aria-label={tr("Təxliyə məşqi", "Evacuation drill")}
    >
      <div className="uc-intro">
        <div>
          <b className="uc-kicker">
            BAKU / 01 &nbsp; · &nbsp; {tr("TƏLİM", "TRAINING")}
          </b>
          <h2>{tr("Təxliyə məşqi", "Evacuation drill")}</h2>
          <p>
            {tr(
              "Başlanğıc nöqtəsini və ssenarini seçin. Bütün məlumatlar nümunədir. Real naviqasiya üçün istifadə etməyin.",
              "Choose a starting point and a scenario. All data is simulated. Do not use for navigation.",
            )}
          </p>
        </div>
        <button
          className="uc-reset"
          onClick={() => {
            change("n5");
            setScenario(0);
            setStepFree(false);
            setSort(false);
          }}
        >
          <RotateCcw size={15} />
          {tr("Sıfırla", "Reset")}
        </button>
      </div>
      <div className="uc-tools">
        <div className="uc-location">
          <MapPin size={18} />
          <select
            aria-label={tr("Başlanğıc", "Start")}
            value={start}
            onChange={(e) => change(e.target.value)}
          >
            {city.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.zone} · {name(n.label)}
              </option>
            ))}
          </select>
          <button
            aria-label={tr("Seçilmişlərə əlavə et", "Favourite")}
            aria-pressed={marked}
            onClick={() =>
              save({
                ...prefs,
                stars: marked
                  ? prefs.stars.filter((id) => id !== start)
                  : [...prefs.stars, start],
              })
            }
          >
            <Star size={18} fill={marked ? "currentColor" : "none"} />
          </button>
        </div>
        <div className="uc-scenarios">
          {[Route, Construction, Users].map((Icon, i) => (
            <button
              key={i}
              aria-pressed={scenario === i}
              onClick={() => {
                setScenario(i);
                setPick("");
              }}
            >
              <Icon size={17} />
              {labels[i]}
            </button>
          ))}
        </div>
        <button
          className="uc-access"
          aria-pressed={stepFree}
          onClick={() => {
            setStepFree(!stepFree);
            setPick("");
          }}
        >
          <Accessibility size={18} />
          {tr("Maneəsiz", "Step-free")}
          {stepFree && <Check size={15} />}
        </button>
      </div>
      {prefs.stars.length > 0 && (
        <div className="uc-stars">
          <Star size={15} />
          {prefs.stars.map((id) => (
            <button
              key={id}
              aria-pressed={id === start}
              onClick={() => change(id)}
            >
              {name(city.nodes.find((n) => n.id === id)!.label)}
            </button>
          ))}
        </div>
      )}
      <div className="uc-deck">
        <div className="uc-map">
          <div className="uc-maphead">
            <span>
              <Navigation size={15} />{" "}
              {tr("Bakı · Yol sxemi", "Baku · Road diagram")}
            </span>
            <b>DEMO</b>
          </div>
          <svg
            viewBox="0 0 700 390"
            role="img"
            aria-label={tr("Seçilmiş yolun sxemi", "Selected route diagram")}
          >
            <defs>
              <pattern
                id="ucBlocks"
                width="42"
                height="32"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(-10) skewX(-14)"
              >
                <path
                  fill="#193d50"
                  d="M1 1h22v13H1zM26 1h14v26H26zM1 17h22v10H1z"
                />
              </pattern>
              <filter id="ucGlow" x="-70%" y="-70%" width="240%" height="240%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
            </defs>
            <path
              fill="url(#ucBlocks)"
              d="M0 0H700V194Q610 194 592 257T458 342Q364 340 302 390H0Z"
            />
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                transform={"translate(" + i * 9 + " " + i * 9 + ")"}
                d="M700 194Q610 194 592 257T458 342Q364 340 302 390"
                fill="none"
                stroke="#25647a"
                strokeWidth={i === 0 ? 3 : 1}
              />
            ))}
            <text
              x="575"
              y="366"
              fill="#85bacc"
              fontSize="15"
              letterSpacing="4"
            >
              {tr("XƏZƏR", "CASPIAN")}
            </text>
            {state.roads.map((r) => (
              <polyline
                key={r.id}
                points={coords(r.a) + " " + coords(r.b)}
                stroke={
                  r.closed
                    ? "#ff9166"
                    : stepFree && !r.accessible
                      ? "#425263"
                      : "#648696"
                }
                strokeWidth={r.closed ? 6 : 3}
                strokeDasharray={
                  r.closed || (stepFree && !r.accessible) ? "7 6" : undefined
                }
              />
            ))}
            {points.map((p) => (
              <circle
                key={p.id}
                cx={p.x}
                cy={p.y}
                r="5"
                stroke="#a3bbc9"
                strokeWidth="2"
                fill="#19394a"
              />
            ))}
            {selected && selected.nodeIds.length > 1 && (
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                {[16, 7, 3].map((w, i) => (
                  <polyline
                    key={w}
                    points={selected.nodeIds.map(coords).join(" ")}
                    stroke={i === 2 ? "white" : "#27ecc8"}
                    strokeWidth={w}
                    filter={i === 0 ? "url(#ucGlow)" : undefined}
                    className={i === 2 ? "uc-flow" : ""}
                  />
                ))}
              </g>
            )}
            {ranked.map((r, i) => {
              const p = xy(r.shelter.node);
              const active = r === selected;
              return (
                <g
                  key={r.shelter.id}
                  transform={"translate(" + p.x + " " + p.y + ")"}
                >
                  <circle
                    r="18"
                    fill={active ? "#54f6ce" : "#123449"}
                    stroke={active ? "white" : "#8bb5ca"}
                    strokeWidth="2"
                  />
                  <text
                    y="6"
                    fontSize="18"
                    fontWeight="bold"
                    textAnchor="middle"
                    fill={active ? "#0d293e" : "white"}
                  >
                    {i + 1}
                  </text>
                </g>
              );
            })}
            {scenario === 2 && first && (
              <text
                x={xy(first.shelter.node).x}
                y={xy(first.shelter.node).y - 17}
                fill="#ffac83"
                textAnchor="middle"
                fontWeight="bold"
                fontSize="18"
              >
                100%
              </text>
            )}
            <g transform={"translate(" + coords(start) + ")"}>
              <circle
                r="26"
                stroke="#ffb85c"
                fill="#ffb85c22"
                strokeWidth="2"
              />
              {!ranked.some((r) => r.shelter.node === start) && (
                <circle r="10" fill="#ffb85c" stroke="white" strokeWidth="3" />
              )}
            </g>
          </svg>
          <div className="uc-key">
            <span>{tr("Başlanğıc", "Start")}</span>
            <span>{tr("Marşrut", "Route")}</span>
            <span>{tr("Məntəqə", "Shelter")}</span>
          </div>
          <div className="uc-readout" aria-live="polite">
            <b>{selected ? selected.minutes + " " + minute : "—"}</b>
            <div>
              {selected
                ? name(selected.shelter.name)
                : tr("Marşrut yoxdur", "No route")}
              <small>
                {selected &&
                  (selected.meters / 1000).toFixed(2) +
                    " km · " +
                    selected.nodeIds
                      .map((id) =>
                        name(city.nodes.find((n) => n.id === id)!.label),
                      )
                      .join(" → ")}
              </small>
            </div>
          </div>
        </div>
        <div className="uc-options">
          <h3>{tr("Məntəqələri müqayisə et", "Compare shelters")}</h3>
          <div className="uc-sort">
            {[
              tr("Vaxta görə", "By time"),
              tr("Doluluğa görə", "By occupancy"),
            ].map((v, i) => (
              <button
                key={i}
                aria-pressed={sort === !!i}
                onClick={() => {
                  setSort(!!i);
                  setPick("");
                }}
              >
                {v}
              </button>
            ))}
          </div>
          {ranked.map((r, i) => (
            <button
              className="uc-choice"
              key={r.shelter.id}
              aria-pressed={selected === r}
              onClick={() => setPick(r.shelter.id)}
            >
              <span>{i + 1}</span>
              <div>
                <strong>{name(r.shelter.name)}</strong>
                <small>
                  {r.occupancy}% {tr("dolu", "full")} ·{" "}
                  {r.shelter.capacity - r.shelter.occupied}{" "}
                  {tr("boş yer", "free")}
                </small>
                <i>
                  <i style={{ width: r.occupancy + "%" }} />
                </i>
              </div>
              <b>
                {r.minutes} {minute}
              </b>
            </button>
          ))}
          <div className="uc-impact" role="status">
            {scenario === 1
              ? road
                ? tr("Bağlı yol", "Closed road") + " · " + name(road.name)
                : tr(
                    "Artıq məntəqədəsiniz. Başqa başlanğıc seçin.",
                    "Already at a shelter. Choose another start.",
                  )
              : scenario === 2 && first
                ? name(first.shelter.name) + " · 100%"
                : tr(
                    "Marşrutlar vaxt, sıxlıq və məntəqə tutumuna əsaslanır.",
                    "Routes reflect travel time, congestion and shelter capacity.",
                  )}
            {scenario !== 0 && fastest && first && (
              <strong>
                {first.minutes === fastest.minutes
                  ? tr("Ən qısa vaxt dəyişmədi ·", "Fastest time unchanged ·")
                  : tr("Ən qısa vaxt", "Fastest time") +
                    " · " +
                    first.minutes +
                    " →"}{" "}
                {fastest.minutes} {minute}
              </strong>
            )}
          </div>
        </div>
      </div>
      <details className="uc-tasks">
        <summary>
          <ClipboardCheck size={20} />
          {tr("Ailə məşq planı", "Family drill plan")}{" "}
          <b>{prefs.tasks.length} / 4</b>
        </summary>
        <p>
          {tr(
            "Seçilmiş nöqtələr və işarələr bu brauzerdə saxlanılır.",
            "Favourites and check marks are stored in this browser.",
          )}
        </p>
        {tasks.map((t, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={prefs.tasks.includes(i)}
              onChange={(e) =>
                save({
                  ...prefs,
                  tasks: e.target.checked
                    ? [...prefs.tasks, i]
                    : prefs.tasks.filter((v) => v !== i),
                })
              }
            />
            {t}
          </label>
        ))}
        <button className="uc-reset" onClick={() => save(defaults)}>
          {tr("Seçilmişləri və işarələri sil", "Clear favourites and checks")}
        </button>
      </details>
      {temporary && (
        <p role="status">
          {tr(
            "Yaddaş əlçatan deyil. Seçimlər müvəqqətidir.",
            "Storage unavailable. Changes are temporary.",
          )}
        </p>
      )}
    </section>
  );
}
