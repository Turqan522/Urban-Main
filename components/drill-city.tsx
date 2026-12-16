"use client";
import { memo, useId } from "react";
import { campus, type Outcome, type Movement } from "../lib/crisis/drill";
import { distance } from "../lib/crisis/engine";
import { placeName, type Language } from "../lib/i18n";

function project(c: number, r: number) {
  return { x: 72 + 154 * c + 58 * r, y: 328 + 16 * c - 89 * r };
}
const nodes = Object.fromEntries(
  campus.nodes.map((n, i) => [n.id, project(i % 4, Math.floor(i / 4))]),
);
function coord(id: string) {
  const { x, y } = nodes[id];
  return x + "," + y;
}
function sequence(path: string[]) {
  return path.map(coord).join(" ");
}
function point(m: Movement, start: number) {
  const ids = m.route.nodeIds;
  let distanceLeft =
    m.route.meters * Math.min(1, start / Math.max(1, m.minutes));
  for (let i = 1; i < ids.length; i++) {
    const a = campus.nodes.find((n) => n.id === ids[i - 1])!,
      b = campus.nodes.find((n) => n.id === ids[i])!;
    const length = distance(a, b);
    if (distanceLeft <= length) {
      const f = distanceLeft / length,
        from = nodes[a.id],
        to = nodes[b.id];
      return {
        x: from.x + (to.x - from.x) * f,
        y: from.y + (to.y - from.y) * f,
      };
    }
    distanceLeft -= length;
  }
  return nodes[ids[ids.length - 1]];
}
const district = Array.from({ length: 25 }, (_, i) => ({
  c: (i % 5) - 1,
  r: Math.floor(i / 5) - 1,
})).reverse();
const CityBlocks = memo(function CityBlocks() {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  return (
    <g>
      <rect width="800" height="440" fill="#0b2439" />
      <defs>
        <pattern
          id={uid + "waterlines"}
          width="40"
          height="11"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 5q10 -4 20 0t20 0"
            stroke="#327694"
            strokeWidth=".9"
            fill="none"
          />
        </pattern>
        <clipPath id={uid + "coast"}>
          <path d="M0 0H800V139Q705 157 684 260L654 339Q634 373 551 403L309 440H0Z" />
        </clipPath>
      </defs>
      <rect width="800" height="440" fill="#10405a" />
      <rect
        width="800"
        height="440"
        fill={"url(#" + uid + "waterlines)"}
        opacity=".55"
      />
      <g clipPath={"url(#" + uid + "coast)"}>
        <rect width="800" height="440" fill="#122f44" />
        {district.map(({ c, r }, i) => {
          const { x, y } = project(c, r);
          const park = i === 8 || i === 16 || i === 6;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path
                d="M12 -6L154 9L199 -82L57 -96Z"
                fill={park ? "#164c4e" : "#193b51"}
                stroke="#34546a"
                strokeWidth="1"
              />
              <path
                d="M32 -43L175 -29 M83 5L138 -89"
                stroke="#112d43"
                strokeWidth="6"
              />
              {Array.from({ length: 12 }, (_, j) => {
                const { x: bx, y: by } = project(
                  0.14 + (j % 4) * 0.235,
                  0.79 - Math.floor(j / 4) * 0.29,
                );
                const u = bx - 72,
                  v = by - 328;
                const k = (i * 23 + j * 13 + i * j * 3) % 17;
                if (park && j % 4 !== 0)
                  return (
                    <g key={j} transform={`translate(${u} ${v})`}>
                      <ellipse rx="12" ry="6" fill="#0d383f" />
                      <circle cx="3" cy="-5" r="6" fill="#258172" />
                      <circle cx="-5" cy="-3" r="5" fill="#2e6a64" />
                    </g>
                  );
                const h = 4 + (k % 10) + (k === 15 ? 17 : 0);
                return (
                  <g key={j} transform={`translate(${u - 3} ${v})`}>
                    <path d={`M-15 5l21 2v-${h}l-21 -2z`} fill="#25465c" />
                    <path d={`M6 7l9 -14v-${h}l-9 14z`} fill="#102b3e" />
                    <path
                      d="M-15 5l9 -14l21 2l-9 14z"
                      transform={`translate(0 -${h})`}
                      fill={["#375b71", "#33536a", "#436478", "#2b4b61"][k % 4]}
                      stroke="#517388"
                      strokeWidth=".65"
                    />
                    {h > 8 && (
                      <path
                        d="M-12 1l15 1.5"
                        stroke={k > 12 ? "#dfa769" : "#527486"}
                        strokeWidth="2"
                        strokeDasharray="3 3"
                      />
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </g>
      <path
        d="M800 139Q705 157 684 260L654 339Q634 373 551 403L309 440"
        stroke="#639aad"
        fill="none"
        strokeWidth="3"
      />
      {campus.roads.map((r) => (
        <g key={r.id}>
          <polyline
            points={sequence([r.a, r.b])}
            stroke="#0b2638"
            strokeWidth="14"
          />
          <polyline
            points={sequence([r.a, r.b])}
            stroke="#728b9a"
            strokeDasharray="5 5"
            strokeWidth="1.5"
          />
        </g>
      ))}
      {Object.values(nodes).map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="5"
          stroke="#668799"
          strokeWidth="2"
          fill="#0d263b"
        />
      ))}
    </g>
  );
});

export default function DrillCity({
  data,
  minute,
  focus,
  lang,
}: {
  data: Outcome;
  minute: number;
  focus: string;
  lang: Language;
}) {
  const az = lang === "az";
  const origin = nodes[data.origin.id];
  const blocked = data.blocked;
  const active = data.movements.filter(
    (m) => !focus || focus === m.route.shelter.id,
  );
  return (
    <svg
      className="dc-city"
      viewBox="0 0 800 440"
      role="img"
      aria-label={
        (az ? "Məşq sxemi. Başlanğıc — " : "Exercise diagram. Start — ") +
        placeName(lang, data.origin.label)
      }
    >
      <CityBlocks />
      <text
        x="698"
        y="399"
        fill="#b2d6e1"
        fontSize="15"
        fontWeight="600"
        letterSpacing="3"
      >
        {az ? "XƏZƏR" : "CASPIAN"}
      </text>
      {blocked && (
        <g>
          <polyline
            points={sequence([blocked.a, blocked.b])}
            stroke="#ff925f"
            strokeWidth="6"
            strokeDasharray="10 5"
          />
          <g
            transform={`translate(${(nodes[blocked.a].x + nodes[blocked.b].x) / 2} ${(nodes[blocked.a].y + nodes[blocked.b].y) / 2})`}
          >
            <circle r="14" fill="#ab3e2e" stroke="#ffc19a" strokeWidth="2" />
            <path d="M-5 -5L5 5M-5 5L5 -5" stroke="white" strokeWidth="3" />
          </g>
        </g>
      )}
      {active.map(
        (m, i) =>
          m.route.nodeIds.length > 1 && (
            <g key={i} fill="none" strokeLinejoin="round" strokeLinecap="round">
              <polyline
                points={sequence(m.route.nodeIds)}
                stroke="#062b39"
                strokeWidth="10"
              />
              <polyline
                points={sequence(m.route.nodeIds)}
                stroke="#5af8cd"
                strokeWidth="5"
              />
            </g>
          ),
      )}
      {active.map((m, i) => {
        const p = point(m, minute);
        return (
          minute > 0 &&
          minute < m.minutes && (
            <g key={i} transform={`translate(${p.x} ${p.y})`}>
              <circle r="11" fill="#5af8cd" opacity=".3" />
              <circle r="6" fill="white" stroke="#047567" strokeWidth="2" />
            </g>
          )
        );
      })}
      {data.rows.map(({ shelter, allocated }, i) => {
        const { x, y } = nodes[shelter.node];
        const full = shelter.id === data.full?.id;
        const on = allocated > 0 && (!focus || focus === shelter.id);
        const code = String.fromCharCode(65 + i);
        const label = full
          ? "100%"
          : !shelter.open
            ? az
              ? "Ehtiyat"
              : "Reserve"
            : String(allocated);
        return (
          <g key={code} transform={`translate(${x} ${y})`}>
            <rect
              x="-39"
              y="-20"
              width="78"
              height="39"
              rx="12"
              stroke={full ? "#ffae7c" : on ? "#b5ffea" : "#809aa9"}
              strokeWidth="2"
              fill={full ? "#733631" : on ? "#78f7d4" : "#102d40"}
            />
            <text
              textAnchor="middle"
              y="6"
              fontSize={!shelter.open ? 13 : 16}
              fontWeight="750"
              fill={on ? "#082c37" : "white"}
            >
              {code + " " + label}
            </text>
          </g>
        );
      })}
      <g transform={`translate(${origin.x} ${origin.y})`}>
        {data.rows.some((row) => row.shelter.node === data.origin.id) ? (
          <rect
            x="-44"
            y="-25"
            width="88"
            height="49"
            rx="15"
            stroke="#ffcd6f"
            strokeWidth="4"
            fill="none"
          />
        ) : (
          <>
            <circle r="20" fill="#ffbc5077" />
            <circle r="11" fill="#ffbd54" stroke="white" strokeWidth="3" />
          </>
        )}
      </g>
    </svg>
  );
}
