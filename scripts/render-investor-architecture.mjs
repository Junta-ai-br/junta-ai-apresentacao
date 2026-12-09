import { readFile, writeFile } from "node:fs/promises";

const model = JSON.parse(
  await readFile(
    new URL("../assets/data/investor-architecture.json", import.meta.url),
    "utf8",
  ),
);
const escape = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const colors = {
  teal: "#2dd4bf",
  purple: "#a78bfa",
  primary: "var(--brand-primary)",
};
function diagram(mode) {
  const wide = mode === "wide",
    prefix = `commercial-${mode}`;
  const markers = ["teal", "purple"]
    .map(
      (c) =>
        `<marker id="${prefix}-${c}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="${colors[c]}"/></marker>`,
    )
    .join("");
  const nodes = model.services
    .map((s) => {
      const { x, y, w, h } = s[wide ? "wide" : "narrow"];
      const lineHeight = wide ? 18 : 23;
      const titleY = y + h / 2 - (s.lines.length * lineHeight) / 2 + 5;
      return `<g data-service="${s.id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#141722" stroke="${colors[s.color] || "#66538e"}" stroke-width="1.7" ${s.experimental ? 'stroke-dasharray="6 5"' : ""}/><text x="${x + w / 2}" y="${titleY}" font-size="${wide ? 18 : 19}" font-weight="700">${escape(s.name)}</text>${s.lines.map((l, i) => `<text x="${x + w / 2}" y="${titleY + (i + 1) * lineHeight}" font-size="${wide ? (l.length > 20 ? 12 : 14) : 16}" fill="${s.color === "teal" ? "#2dd4bf" : "#b5bbca"}">${escape(l)}</text>`).join("")}</g>`;
    })
    .join("");
  const flows = model.flows
    .map(
      (f) =>
        `<path data-from="${f.from}" data-to="${f.to}" d="${f[mode === "wide" ? "wide" : "narrow"]}" fill="none" stroke="${colors[f.color]}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#${prefix}-${f.color})" ${f.experimental ? 'stroke-dasharray="6 5"' : ""}/>`,
    )
    .join("");
  const labels = model.flows
    .filter((f) => f.label && (wide || !f.narrowLabel?.keyOnly))
    .map((f) => {
      const pos = f[wide ? "wideLabel" : "narrowLabel"];
      const label = pos.rotate ? [f.label.join(" ")] : f.label;
      return `<text x="${pos.x}" y="${pos.y}" font-size="${wide ? 14 : 16}" fill="#e0d8ff" ${pos.rotate ? `transform="rotate(${pos.rotate} ${pos.x} ${pos.y})"` : ""}>${label.map((l, i) => `<tspan x="${pos.x}" dy="${i ? (wide ? 18 : 22) : 0}">${escape(l)}</tspan>`).join("")}</text>`;
    })
    .join("");
  return `<svg class="architecture-${mode}" viewBox="0 0 ${wide ? "1160 365" : "280 1330"}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>${markers}</defs><g font-family="Noto Sans, sans-serif" fill="#f4f5f8" text-anchor="middle">${flows}${nodes}${labels}</g></svg>`;
}
const rendered = `<!-- architecture:start -->\n<figure class="investor-architecture" role="img" aria-label="Arquitetura Junta.ai: serviços, fluxos e camadas transversais" aria-describedby="investor-architecture-description">${diagram("wide")}${diagram("vertical")}<div class="architecture-layers" aria-hidden="true">${model.layers.map((s) => `<span>${escape(s)}</span>`).join("")}</div></figure>\n<p id="investor-architecture-description" class="visually-hidden">${escape(model.description)}</p>\n<!-- architecture:end -->`;
const names = Object.fromEntries(model.services.map((s) => [s.id, s.name]));
const flowKey = `<dl class="architecture-flow-key">${model.flows.filter((f) => f.label).map((f) => `<div><dt>${escape(names[f.from])} → ${escape(names[f.to])}</dt><dd>${escape(f.label.join(" "))}</dd></div>`).join("")}</dl>`;
const output = rendered.replace("</figure>", `</figure>${flowKey}`);
const url = new URL("../investor/index.html", import.meta.url);
let html = await readFile(url, "utf8");
if (!html.includes("<!-- architecture:start -->"))
  throw Error("Architecture markers missing");
html = html.replace(
  /<!-- architecture:start -->[\s\S]*?<!-- architecture:end -->/,
  output,
);
await writeFile(url, html);
console.log(
  "Duas composições geradas da mesma fonte; posições horizontais derivadas do SVG acadêmico.",
);
