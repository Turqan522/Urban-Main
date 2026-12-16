"use client";
import { useRef, useState, useEffect } from "react";
import { Presentation, X, ArrowRight, ArrowLeft, Check } from "lucide-react";
import { initialExercise, simulate } from "../lib/crisis/drill";
import type { Language } from "../lib/i18n";
import DrillCity from "./drill-city";

const steps = [
  simulate({ ...initialExercise, event: "normal" }),
  simulate(initialExercise),
  simulate({ ...initialExercise, reserve: true }),
];

export default function DrillTour({ lang }: { lang: Language }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const tr = (az: string, en: string) => (lang === "az" ? az : en);
  const data = steps[index];
  const [before, during, after] = steps;
  const recovered = during.missing - after.missing;
  const extra = during.duration - before.duration;
  const title = [
    tr("960 iştirakçı hara gedir?", "Where do 960 people go?"),
    tr("Bir məntəqə dolur.", "One shelter fills up."),
    tr("Ehtiyat məntəqə açılır.", "The reserve opens."),
  ];
  const body = [
    tr(
      "64 nəfərə maneəsiz yol lazımdır. Model əvvəlcə onlara yer ayırır. Hər məntəqədə nümunə qəbul həddi 90%-dir.",
      "64 participants need step-free routes. The model allocates their places first. Each shelter has a simulated 90% admission limit.",
    ),
    tr(
      `Mərkəzi park yeni qrup qəbul etmir. ${during.missing} nəfərə yer çatmır. Yer ayrılanların son çatma vaxtı ${extra} dəqiqə artır.`,
      `Central Park stops taking new arrivals. ${during.missing} people have no place. The last assigned group arrives ${extra} minutes later.`,
    ),
    tr(
      `E məntəqəsi daha ${recovered} nəfəri qəbul edir. Qrupun hamısına yer ayrılır. Son çatma vaxtı yenə ${after.duration} dəqiqədir.`,
      `Shelter E takes ${recovered} more people. Everyone has a place. The final arrival still takes ${after.duration} minutes.`,
    ),
  ];
  const actions = [
    tr("Məntəqəni doldur", "Fill the shelter"),
    tr("Ehtiyatı aç", "Open reserve"),
    tr("Məşqə qayıt", "Back to drill"),
  ];
  const begin = () => {
    setIndex(0);
    setOpen(true);
    modal.current?.showModal();
  };
  useEffect(() => {
    const onHash = () => {
      if (location.hash === "#tour" && !modal.current?.open) begin();
      else if (location.hash !== "#tour" && modal.current?.open)
        modal.current.close();
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return (
    <>
      <button ref={trigger} className="dc-tour-link" onClick={begin}>
        <Presentation size={17} />
        {tr("Təqdimat", "Present")}
      </button>
      <dialog
        className="dc-tour"
        ref={modal}
        aria-labelledby="tour-heading"
        onClose={() => {
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
          if (location.hash === "#tour")
            history.replaceState(null, "", location.pathname + location.search);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") setIndex((i) => Math.min(i + 1, 2));
          if (event.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
        }}
      >
        {open && (
          <>
            <div className="dc-tour-head">
              <b>
                Urban Crisis &nbsp; / &nbsp; {tr("SİMULYASİYA", "SIMULATION")}
              </b>
              <button
                aria-label={tr("Bağla", "Close")}
                onClick={() => modal.current?.close()}
              >
                <X size={19} />
              </button>
            </div>
            <div className="dc-tour-body">
              <div className="dc-tour-city">
                <DrillCity data={data} lang={lang} minute={0} focus="" />
                <div className="dc-tour-counts">
                  {[
                    [tr("Yer ayrılıb", "Assigned"), data.assigned],
                    [tr("Yer çatmır", "Unassigned"), data.missing],
                    [
                      tr("Son çatma", "Last arrival"),
                      data.duration + tr(" dəq", " min"),
                    ],
                  ].map(([label, count]) => (
                    <div key={label}>
                      <b>{count}</b>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="dc-tour-copy" aria-live="polite">
                <span>0{index + 1} / 03</span>
                <h2 id="tour-heading">{title[index]}</h2>
                <p>{body[index]}</p>
                <div className="dc-tour-controls">
                  <button
                    onClick={() => setIndex(index - 1)}
                    disabled={index === 0}
                    aria-label={tr("Geri", "Back")}
                  >
                    <ArrowLeft size={17} />
                  </button>
                  <button
                    onClick={() =>
                      index === 2 ? modal.current?.close() : setIndex(index + 1)
                    }
                  >
                    {actions[index]}
                    {index === 2 ? (
                      <Check size={18} />
                    ) : (
                      <ArrowRight size={18} />
                    )}
                  </button>
                </div>
              </div>
            </div>
            <small>
              {tr(
                "Nümunə ssenaridir. Bina daxilində hərəkət və növbələr nəzərə alınmır. Real naviqasiya üçün istifadə etməyin.",
                "Sample scenario. Indoor movement and queues are excluded. Do not use for real navigation.",
              )}
            </small>
          </>
        )}
      </dialog>
    </>
  );
}
