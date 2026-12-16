"use client";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, X } from "lucide-react";
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  ArrowRight,
  Users,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  ChartNoAxesColumn,
  ClipboardList,
  Printer,
  Check,
  Link2,
  Layers,
  Construction,
  Building2,
  Info,
  Accessibility,
  Download,
  ChevronDown,
} from "lucide-react";
import { placeName, type Language } from "../lib/i18n";
import {
  campus,
  simulate,
  initialExercise,
  exerciseTypes,
  encodeExercise,
  decodeExercise,
  arrivedAt,
  presetGroups,
  maxPeople,
  type Exercise,
  type Outcome,
} from "../lib/crisis/drill";
import DrillCity from "./drill-city";

const key = "urban-training-v2";
type Note = { task: string; role: string; date: string };
type RecordData = { config: Exercise; note: Note; at: number };
const emptyNote = { task: "", role: "", date: "" };
const letter = (i: number) => String.fromCharCode(65 + i);
function readRecords(): RecordData[] {
  const v: unknown = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(v)) return [];
  return v
    .filter(
      (r) =>
        r &&
        typeof r.at === "number" &&
        Number.isFinite(new Date(r.at).getTime()) &&
        typeof r.note?.task === "string" &&
        typeof r.note?.role === "string" &&
        typeof r.note?.date === "string" &&
        r.config &&
        decodeExercise(encodeExercise(r.config)),
    )
    .slice(0, 8);
}
function Playback({
  data,
  lang,
  focus,
}: {
  data: Outcome;
  lang: Language;
  focus: string;
}) {
  const [running, setPlaying] = useState(false);
  const [tick, setTick] = useState(0);
  const playing = running && tick < 100;
  const az = lang === "az";
  const minute = (tick / 100) * data.duration;
  const arrived = arrivedAt(data, minute);
  useEffect(() => {
    if (!playing) return;
    let id = 0,
      previous = performance.now();
    const animate = (now: number) => {
      if (now - previous >= 45) {
        const delta = (now - previous) / 70;
        previous = now;
        setTick((x) => Math.min(100, x + delta));
      }
      id = requestAnimationFrame(animate);
    };
    id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  return (
    <div className="dc-map">
      <div className="dc-mapline">
        <strong>
          <Layers size={16} />
          {az ? "Bakı · Təlim sxemi" : "Baku · Training map"}
        </strong>
        <span>{az ? "SİMULYASİYA" : "SIMULATION"}</span>
      </div>
      <DrillCity lang={lang} data={data} minute={minute} focus={focus} />
      <div className="dc-key">
        <span>{az ? "Başlanğıc" : "Start"}</span>
        <span>{az ? "Marşrut" : "Route"}</span>
        <span>{az ? "A–E · Ayrılan yerlər" : "A–E · Assigned seats"}</span>
      </div>
      <div className="dc-play">
        <button
          className="dc-start"
          disabled={!data.duration}
          onClick={() => {
            if (tick >= 100) setTick(0);
            setPlaying(!playing);
          }}
          aria-label={
            playing ? (az ? "Dayandır" : "Pause") : az ? "Oynat" : "Play"
          }
        >
          {playing ? (
            <Pause size={18} />
          ) : tick >= 100 ? (
            <RotateCcw size={18} />
          ) : (
            <Play size={18} fill="currentColor" />
          )}
        </button>
        <div>
          <div className="dc-time">
            <span>
              {Math.floor(minute)} / {data.duration} {az ? "dəq" : "min"}
            </span>
            <span>
              {az ? "Cəmi çatan" : "Total arrivals"} · {arrived} /{" "}
              {data.input.people}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="any"
            aria-valuetext={
              Math.floor(minute) +
              " / " +
              data.duration +
              (az ? " dəq" : " min")
            }
            value={tick}
            disabled={!data.duration}
            onChange={(e) => {
              setPlaying(false);
              setTick(Number(e.target.value));
            }}
            aria-label={az ? "Məşqin gedişi" : "Playback progress"}
          />
        </div>
      </div>
    </div>
  );
}

function compare(a: number, b: number) {
  return (b > a ? "+" : "") + String(b - a);
}
function Brief({
  data,
  normal,
  lang,
}: {
  data: Outcome;
  normal: Outcome;
  lang: Language;
}) {
  const az = lang === "az";
  return (
    <div className="dc-diff">
      <h3>
        <ChartNoAxesColumn size={19} />
        {az ? "Adi şəraitlə müqayisə" : "Baseline comparison"}
      </h3>
      <table>
        <thead>
          <tr>
            <th>{az ? "Göstərici" : "Metric"}</th>
            <th>{az ? "Əvvəl" : "Base"}</th>
            <th>{az ? "İndi" : "Now"}</th>
            <th>{az ? "Fərq" : "Change"}</th>
          </tr>
        </thead>
        <tbody>
          {[
            [az ? "Yer ayrılıb" : "Assigned", normal.assigned, data.assigned],
            [az ? "Yer çatmır" : "Unassigned", normal.missing, data.missing],
            [
              az ? "O cümlədən maneəsiz yer çatmır" : "Of which step-free",
              normal.missingAccessible,
              data.missingAccessible,
            ],
            [
              az ? "Son çatma (dəq)" : "Last arrival (min)",
              normal.duration,
              data.duration,
            ],
          ].map(([t, a, b]) => (
            <tr key={t}>
              <th scope="row">{t}</th>
              <td>{a}</td>
              <td>{b}</td>
              <td>{compare(Number(a), Number(b))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {az
          ? "Son çatma yalnız yer ayrılan qrup üçündür. Vaxt yol uzunluğuna əsaslanan təxmindir."
          : "Last arrival covers assigned participants only. Time is an estimate based on route lengths."}
      </p>
    </div>
  );
}

export default function Campus({ lang }: { lang: Language }) {
  const tr = (az: string, en: string) => (lang === "az" ? az : en);
  const name = (value: string) => placeName(lang, value);
  const [config, setConfig] = useState<Exercise>(initialExercise);
  const [focus, setFocus] = useState("");
  const [msg, setMsg] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState<Note>(emptyNote);
  const [initialArchive] = useState(() => {
    try {
      return { records: readRecords(), error: false };
    } catch {
      return { records: [], error: true };
    }
  });
  const [saved, setSaved] = useState<RecordData[]>(initialArchive.records);
  const [report, setReport] = useState(false);
  const [at, setAt] = useState(0);
  const [storageError, setStorageError] = useState(initialArchive.error);
  const reportRef = useRef<HTMLElement>(null);
  const [peopleText, setPeopleText] = useState(String(initialExercise.people));
  const [freeText, setFreeText] = useState(String(initialExercise.stepFree));
  const data = useMemo(() => simulate(config), [config]);
  const normal = useMemo(
    () => simulate({ ...config, reserve: false, event: "normal" }),
    [config],
  );
  const alternative = useMemo(
    () => simulate({ ...config, reserve: !config.reserve }),
    [config],
  );
  const code = encodeExercise(config);
  const link = "https://turqan522.github.io/Urban-Main/lab/#drill=" + code;
  const invalid =
    !/^\d+$/.test(peopleText) ||
    !/^\d+$/.test(freeText) ||
    +peopleText < 1 ||
    +peopleText > maxPeople ||
    +freeText > +peopleText;
  const modes = [
    tr("Adi şərait", "Baseline"),
    tr("Bağlı yol", "Closed road"),
    tr("Dolu məntəqə", "Full shelter"),
  ];
  const title = modes[exerciseTypes.indexOf(config.event)];
  const reserveGain = Math.abs(alternative.missing - data.missing);
  const capacityInfo =
    tr("Qəbul həddi", "Admission limit") + " · " + data.limit + "%";
  const elapsed = tr("dəq", "min");
  const apply = useCallback((next: Exercise) => {
    if (
      location.hash.startsWith("#drill=") &&
      location.hash !== "#drill=" + encodeExercise(next)
    ) {
      try {
        history.replaceState(
          null,
          "",
          location.pathname +
            location.search +
            "#drill=" +
            encodeExercise(next),
        );
      } catch {
        /* Sandbox may restrict address changes. */
      }
    }
    setConfig(next);
    setFocus("");
    setMsg("");
    setCopied(false);
    setAt(0);
    setReport(false);
  }, []);
  const load = useCallback(
    (next: Exercise, values: Note = emptyNote) => {
      setPeopleText(String(next.people));
      setFreeText(String(next.stepFree));
      setNote(values);
      apply(next);
    },
    [apply],
  );
  useEffect(() => {
    const fromLink = () => {
      const hash = location.hash;
      if (!hash.startsWith("#drill=")) return;
      const item = decodeExercise(hash.slice(7));
      dialogRef.current?.close();
      if (item) load(item);
      else
        setMsg(
          document.documentElement.lang === "az"
            ? "Ssenari linki yararsızdır."
            : "Invalid scenario link.",
        );
    };
    fromLink();
    window.addEventListener("hashchange", fromLink);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key && event.key !== null) return;
      try {
        setSaved(readRecords());
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("hashchange", fromLink);
      window.removeEventListener("storage", onStorage);
    };
  }, [load]);
  function changeSize(total: string, free: string) {
    setReport(false);
    setMsg("");
    setPeopleText(total);
    setFreeText(free);
    if (
      /^\d+$/.test(total) &&
      /^\d+$/.test(free) &&
      +total >= 1 &&
      +total <= maxPeople &&
      +free <= +total
    )
      apply({ ...config, people: +total, stepFree: +free });
  }
  function storeRecords(items: RecordData[]) {
    try {
      localStorage.setItem(key, JSON.stringify(items));
      setSaved(items);
      setStorageError(false);
      return true;
    } catch {
      setStorageError(true);
      return false;
    }
  }
  function archive() {
    const time = Date.now();
    if (storeRecords([{ config, note, at: time }, ...saved].slice(0, 8))) {
      setAt(time);
      setMsg(
        tr("Hesabat bu brauzerdə saxlanıldı.", "Report saved in this browser."),
      );
    }
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      dialogRef.current?.querySelector("input")?.select();
    }
  }
  function exportCSV() {
    const rows = [
      [
        tr("Simulyasiya", "Simulation"),
        tr("Ssenari", "Scenario"),
        tr("Başlanğıc", "Origin"),
        tr("İştirakçı", "Participants"),
        tr("Maneəsiz yol tələbi", "Step-free demand"),
        tr("Ehtiyat açıqdır", "Reserve open"),
        tr("Qəbul həddi (%)", "Admission limit (%)"),
        tr("Məntəqə", "Shelter"),
        tr("Qəbul imkanı", "Slots"),
        tr("Ayrılıb", "Assigned"),
        tr("Maneəsiz", "Step-free"),
        tr("Son çatma (dəq)", "Last arrival (min)"),
        tr("Qrup üzrə yer çatışmazlığı", "Total unassigned"),
        tr("Maneəsiz yer çatışmazlığı", "Unassigned step-free"),
        "UTC",
      ],
      ...data.rows.map((r) => [
        code,
        title,
        name(data.origin.label),
        config.people,
        config.stepFree,
        Number(config.reserve),
        data.limit,
        name(r.shelter.name),
        r.slots,
        r.allocated,
        r.stepFree,
        r.allocated ? r.minutes : "",
        data.missing,
        data.missingAccessible,
        new Date(at).toISOString(),
      ]),
    ];
    const blob = new Blob(
      [
        "\uFEFF" +
          rows
            .map((row) =>
              row
                .map((x) => '"' + String(x).replaceAll('"', '""') + '"')
                .join(","),
            )
            .join("\r\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Urban-Crisis-" + code + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function showReport() {
    setAt(Date.now());
    setReport(true);
    requestAnimationFrame(() => {
      reportRef.current?.focus();
      reportRef.current?.scrollIntoView({ block: "start" });
    });
  }
  return (
    <section className="dc" aria-label={tr("Qrup məşqi", "Group drill")}>
      <div className="dc-intro">
        <div>
          <h2>{tr("Qrup üzrə təxliyə məşqi", "Group evacuation drill")}</h2>
          <p>
            {tr(
              "Qrupu məntəqələr arasında bölün, ehtiyat yerlərin təsirini müqayisə edin.",
              "See how a group splits when shelters fill up. Uses sample data.",
            )}
          </p>
        </div>
        <div className="dc-tools">
          <button
            aria-label={tr("Nümunəni bərpa et", "Restore example")}
            title={tr("Nümunəni bərpa et", "Restore example")}
            onClick={() => load(initialExercise)}
          >
            <RotateCcw size={17} />
          </button>
          <button
            disabled={invalid}
            onClick={() => {
              setCopied(false);
              dialogRef.current?.showModal();
            }}
          >
            <QrCode size={17} />
            {tr("Paylaş", "Share")}
          </button>
          <button
            disabled={invalid}
            className="dc-primary"
            onClick={showReport}
          >
            <ClipboardList size={17} />
            {tr("Hesabat", "Report")}
          </button>
        </div>
      </div>
      <dialog className="dc-qr" ref={dialogRef} aria-labelledby="dc-qr-name">
        <div className="dc-heading">
          <h3 id="dc-qr-name">{tr("Məşqi paylaş", "Share drill")}</h3>
          <button
            className="dc-x"
            onClick={() => dialogRef.current?.close()}
            aria-label={tr("Bağla", "Close")}
          >
            <X size={18} />
          </button>
        </div>
        <QRCodeSVG
          title={tr("Məşqin QR kodu", "Drill QR code")}
          size={272}
          value={link}
          marginSize={4}
          level="M"
          fgColor="#071c2d"
        />
        <strong>
          {title} · {config.people} {tr("nəfər", "participants")}
        </strong>
        <p>
          {tr(
            "Eyni parametrlərlə ayrıca məşq açılır. Qeydlər paylaşılmır, dəyişikliklər sinxronlaşmır.",
            "Opens an independent copy of these settings. Notes stay private and changes do not sync.",
          )}
        </p>
        <input
          className="dc-fallback"
          value={link}
          onFocus={(e) => e.target.select()}
          aria-label={tr("Ssenari linki", "Scenario link")}
          readOnly
        />
        <button className="dc-primary" onClick={share}>
          {copied ? <Check size={17} /> : <Link2 size={17} />}
          {copied
            ? tr("Kopyalandı", "Copied")
            : tr("Linki kopyala", "Copy link")}
        </button>
      </dialog>
      {!report && msg && <p role="status">{msg}</p>}
      <div className="dc-inputs">
        <label>
          <span>
            <MapPin size={15} />
            {tr("Başlanğıc", "Start")}
          </span>
          <select
            value={config.origin}
            onChange={(e) => apply({ ...config, origin: e.target.value })}
          >
            {campus.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.zone} · {name(n.label)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>
            <Users size={15} />
            {tr("İştirakçı", "Group size")}
          </span>
          <input
            value={peopleText}
            inputMode="numeric"
            maxLength={4}
            aria-invalid={invalid}
            onChange={(e) => changeSize(e.target.value, freeText)}
          />
        </label>
        <label>
          <span>
            <Accessibility size={15} />
            {tr("Maneəsiz yol tələb edən", "Need step-free access")}
          </span>
          <input
            inputMode="numeric"
            maxLength={4}
            value={freeText}
            aria-invalid={invalid}
            onChange={(e) => changeSize(peopleText, e.target.value)}
          />
        </label>
        <div className="dc-modes">
          {exerciseTypes.map((event, i) => {
            const Icon = [Layers, Construction, Building2][i];
            return (
              <button
                key={event}
                aria-pressed={event === config.event}
                onClick={() => apply({ ...config, event })}
              >
                <Icon size={17} />
                {modes[i]}
              </button>
            );
          })}
        </div>
      </div>
      {invalid && (
        <p className="dc-error" role="alert">
          {tr(
            "1–2000 iştirakçı seçin. Maneəsiz yol tələb edənlərin sayı 0 ilə qrupun sayı arasında olmalıdır. Son düzgün nəticə göstərilir.",
            "Enter 1–2000 participants and a step-free count between zero and the group size. Displaying the last valid result.",
          )}
        </p>
      )}
      <div className="dc-stage">
        <Playback key={code} data={data} lang={lang} focus={focus} />
        <div className="dc-results">
          <div className="dc-heading">
            <h3>{tr("Qrup bölgüsü", "Group allocation")}</h3>
            <span>{capacityInfo}</span>
          </div>
          <div className="dc-totals" aria-live="polite">
            <div>
              <b>{data.assigned}</b>
              <span>{tr("Yer ayrılıb", "Assigned")}</span>
            </div>
            <div className={data.missing ? "dc-warn" : ""}>
              <b>{data.missing}</b>
              <span>{tr("Yer çatmır", "Unassigned")}</span>
            </div>
            <div>
              <b>
                {data.duration}
                <small> {elapsed}</small>
              </b>
              <span>{tr("Son çatma", "Last arrival")}</span>
            </div>
          </div>
          <div className="dc-event">
            {data.blocked
              ? tr("Bağlı yol · ", "Closed road · ") + name(data.blocked.name)
              : data.full
                ? name(data.full.name) + tr(" doludur.", " is full.")
                : config.event === "closure"
                  ? tr(
                      "Başlanğıc məntəqədədir. Bağlanacaq yol yoxdur.",
                      "Already at a shelter. No road to close.",
                    )
                  : tr(
                      "Bütün əsas yollar açıqdır.",
                      "All primary roads are open.",
                    )}
          </div>
          <div className="dc-rows">
            {data.rows.map((row, i) => (
              <button
                key={row.shelter.id}
                disabled={!row.allocated}
                aria-pressed={focus === row.shelter.id}
                onClick={() =>
                  setFocus(focus === row.shelter.id ? "" : row.shelter.id)
                }
              >
                <span>{letter(i)}</span>
                <div>
                  <strong>{name(row.shelter.name)}</strong>
                  <div className="dc-track">
                    <i
                      style={{
                        width:
                          (row.slots ? (100 * row.allocated) / row.slots : 0) +
                          "%",
                      }}
                    />
                  </div>
                </div>
                <b>
                  {row.slots
                    ? row.allocated + " / " + row.slots
                    : row.shelter.open
                      ? tr("Dolu", "Full")
                      : tr("Bağlı", "Closed")}
                </b>
              </button>
            ))}
          </div>
          <small>
            {tr(
              "Ayrılan yer / qəbul imkanı. Yolu görmək üçün sətir seçin.",
              "Assigned / available slots. Select a row to isolate its route.",
            )}
          </small>
          {focus && (
            <div className="dc-route-info" role="status">
              {data.movements
                .filter((m) => m.route.shelter.id === focus)
                .map((m) => (
                  <p key={String(m.stepFree)}>
                    <b>
                      {m.stepFree
                        ? tr("Maneəsiz", "Step-free")
                        : tr("Standart", "Standard")}{" "}
                      · {m.count} {tr("nəfər", "people")} · {m.minutes}{" "}
                      {elapsed}
                    </b>
                    <br />
                    {m.route.nodeIds
                      .map((id) =>
                        name(campus.nodes.find((n) => n.id === id)!.label),
                      )
                      .join(" → ")}
                  </p>
                ))}
              <button onClick={() => setFocus("")}>
                {tr("Bütün yollar", "All routes")}
              </button>
            </div>
          )}
          <button
            className="dc-reserve"
            aria-label={tr("Ehtiyat məntəqə", "Reserve shelter")}
            role="switch"
            aria-checked={config.reserve}
            onClick={() => apply({ ...config, reserve: !config.reserve })}
          >
            <div>
              <strong>{tr("Ehtiyat məntəqə", "Reserve shelter")}</strong>
              <span>
                {reserveGain
                  ? (config.reserve
                      ? tr("Əlavə yer ayrıldı · ", "Added placements · ")
                      : tr(
                          "Açılsa, əlavə yer · ",
                          "If opened, extra places · ",
                        )) + reserveGain
                  : tr("Bölgüdə say dəyişmir", "No change in placements")}
              </span>
            </div>
            <i />
          </button>
        </div>
      </div>
      <div className="dc-warning">
        <Info size={16} />
        {tr(
          "Yalnız təlim üçündür. Sxem real naviqasiya üçün yararsızdır. SOS göndərilmir.",
          "Training only. Diagram unsuitable for navigation. No SOS is sent.",
        )}
      </div>
      <div className="dc-bottom">
        <Brief data={data} lang={lang} normal={normal} />
        <div className="dc-actions">
          <h3>
            <Users size={19} />
            {tr("Başqa qrupla sına", "Try another group")}
          </h3>
          <div className="dc-presets">
            {presetGroups.map(([people, stepFree]) => (
              <button
                key={people}
                aria-pressed={
                  !invalid &&
                  config.people === people &&
                  config.stepFree === stepFree
                }
                onClick={() => load({ ...config, people, stepFree }, note)}
              >
                {people} {tr("nəfər", "people")}
              </button>
            ))}
          </div>
          <p>
            {tr("Maneəsiz yol üzrə yer ayrılıb", "Step-free placements")} ·{" "}
            {config.stepFree - data.missingAccessible} / {config.stepFree}
          </p>
          <details>
            <summary>
              {tr("Hesablama qaydası", "How the model works")}{" "}
              <ChevronDown size={16} />
            </summary>
            <p>
              {tr(
                "Əvvəlcə maneəsiz yol tələb edənlərə, sonra digər iştirakçılara ən az vaxt aparan uyğun yollardan yer ayrılır. Şərti sürətlər 50 və 75 m/dəq-dir. Faktiki sıxlıq, növbə və binadan çıxış müddəti modelləşdirilmir. Qəbul həddi nümunə qaydasıdır.",
                "Step-free requests are assigned first, then other participants in travel-time order. Model speeds are 50 and 75 m/min. Live congestion, queues and building exit times are excluded. The admission limit is an example setting.",
              )}
            </p>
          </details>
          <button
            disabled={invalid}
            className="dc-primary"
            onClick={showReport}
          >
            {tr("Məşq hesabatını aç", "Open drill report")}
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
      {report && (
        <section className="dc-report" ref={reportRef} tabIndex={-1}>
          <h2>Urban Crisis · {tr("Məşq hesabatı", "Drill report")}</h2>
          <p>
            {tr(
              "Simulyasiya. Real naviqasiya üçün istifadə etməyin.",
              "Simulation. Do not use for real navigation.",
            )}{" "}
            ·{" "}
            {new Date(at).toLocaleString(lang === "az" ? "az-AZ" : "en-GB", {
              timeZone: "Asia/Baku",
            })}{" "}
            (Bakı)
          </p>
          <h3>
            {name(data.origin.label)} · {title} · {config.people}{" "}
            {tr("nəfər", "people")}
          </h3>
          <p>
            {capacityInfo} · {tr("Ehtiyat", "Reserve")}{" "}
            {config.reserve ? tr("açıq", "open") : tr("bağlı", "closed")} ·{" "}
            {tr("Maneəsiz yol tələbi", "Step-free requests")} {config.stepFree}
          </p>
          <p>
            {data.full
              ? name(data.full.name) + " · 100%"
              : data.blocked
                ? name(data.blocked.name) + " · " + tr("bağlı", "closed")
                : tr("Əlavə maneə yoxdur", "No additional disruption")}
          </p>
          <Brief data={data} lang={lang} normal={normal} />
          <table>
            <thead>
              <tr>
                {[
                  tr("Məntəqə", "Shelter"),
                  tr("Ayrılıb", "Assigned"),
                  tr("Maneəsiz", "Step-free"),
                  elapsed,
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r, i) => (
                <tr key={r.shelter.id}>
                  <th scope="row">
                    {letter(i)} · {name(r.shelter.name)}
                  </th>
                  <td>{r.allocated}</td>
                  <td>{r.stepFree}</td>
                  <td>{r.allocated ? r.minutes : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            {tr(
              "Qəbul həddi, nümunə yol uzunluğu və 50/75 m/dəq sürət fərziyyəsinə əsaslanır. Növbələr və bina daxilində hərəkət nəzərə alınmır.",
              "Based on a sample network, an admission limit and speeds of 50/75 m/min. Queues and indoor travel are excluded.",
            )}
          </p>
          <h3>{tr("Növbəti məşq üçün tədbir", "Follow-up action")}</h3>
          <p className="dc-note-tip">
            {tr(
              "Şəxsi məlumat yazmayın. Bu brauzerdə son 8 hesabat saxlanılır. CSV yalnız hesablamaları ehtiva edir.",
              "Avoid personal details. This browser keeps the last 8 reports. CSV contains results only.",
            )}
          </p>
          <div className="dc-fields">
            {(["task", "role", "date"] as const).map((k, i) => (
              <label key={k}>
                {
                  [
                    tr("Tədbir", "Action"),
                    tr("Məsul bölmə", "Team"),
                    tr("Son tarix", "Due date"),
                  ][i]
                }
                <input
                  type={k === "date" ? "date" : "text"}
                  maxLength={k === "task" ? 180 : 55}
                  value={note[k]}
                  onChange={(e) => {
                    setNote({ ...note, [k]: e.target.value });
                    setMsg("");
                  }}
                />
                <span>{note[k] || "—"}</span>
              </label>
            ))}
          </div>
          <div className="dc-paper-link">
            <QRCodeSVG size={88} marginSize={4} value={link} level="M" />
            <div>
              <strong>{tr("Ssenarini yenidən açın", "Reopen scenario")}</strong>
              <p>{link}</p>
            </div>
          </div>
          <div className="dc-tools">
            <button className="dc-primary" disabled={invalid} onClick={archive}>
              <Check size={16} />
              {tr("Saxla", "Save")}
            </button>
            <button disabled={invalid} onClick={() => window.print()}>
              <Printer size={16} />
              PDF / {tr("Çap", "Print")}
            </button>
            <button disabled={invalid} onClick={exportCSV}>
              <Download size={16} />
              CSV
            </button>
          </div>
          {msg && <p role="status">{msg}</p>}
        </section>
      )}
      {storageError && (
        <p role="status">
          {tr("Yerli yaddaş əlçatan deyil.", "Local storage unavailable.")}
        </p>
      )}
      {saved.length > 0 && (
        <details className="dc-history">
          <summary>
            {tr("Saxlanmış hesabatlar", "Saved reports")} · {saved.length}
            <ChevronDown size={16} />
          </summary>
          {saved.map((item, i) => (
            <div key={item.at}>
              <button
                onClick={() => {
                  load(item.config, item.note);
                  setAt(item.at);
                  setReport(true);
                  requestAnimationFrame(() =>
                    reportRef.current?.scrollIntoView(),
                  );
                }}
              >
                {new Date(item.at).toLocaleDateString()} ·{" "}
                {modes[exerciseTypes.indexOf(item.config.event)]} ·{" "}
                {item.config.people}
              </button>
              <button
                onClick={() => {
                  if (
                    window.confirm(
                      tr("Bu hesabat silinsin?", "Delete this report?"),
                    )
                  )
                    storeRecords(saved.filter((_, j) => j !== i));
                }}
              >
                {tr("Sil", "Delete")}
              </button>
            </div>
          ))}
        </details>
      )}
    </section>
  );
}
