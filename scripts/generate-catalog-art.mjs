// Generates the original still-life illustrations used by the NOVELA demo catalog.
// Deterministic: re-running it reproduces public/images/catalog/ byte for byte.
// usage: node scripts/generate-catalog-art.mjs public/images/catalog
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const out = process.argv[2]; mkdirSync(out, { recursive: true });

const hex = (n) => n.toString(16).padStart(2, "0");
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return "#" + x.map((v, i) => hex(Math.round(v + (y[i] - v) * t))).join(""); };
const dark = (c, t = 0.18) => mix(c, "#1c1712", t);
const light = (c, t = 0.22) => mix(c, "#fffaf2", t);
const tone = (c) => ({ base: c, dark: dark(c), deep: dark(c, 0.32), light: light(c), line: dark(c, 0.42) });

const hanger = () => `<g fill="none" stroke="#6f6252" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M400 196 v-14 q0 -26 22 -26 q22 0 22 22"/><path d="M262 250 L400 192 L538 250"/></g>`;
const mirrorX = (d) => d; // shapes are authored symmetric explicitly

// ---------- garments (centered on x=400) ----------
const shirt = (c, { short = false, quilted = false, snaps = false } = {}) => {
  const k = tone(c); const sleeve = short ? "L218 420 L270 436 L282 360" : "L182 600 L232 614 L282 362";
  const sleeveR = short ? "L518 360 L530 436 L582 420" : "L518 362 L568 614 L618 600";
  const body = `M334 236 L262 258 ${sleeve} L290 770 Q400 788 510 770 ${sleeveR} L538 258 L466 236 Q400 268 334 236 Z`;
  let s = `<path d="${body}" fill="${k.base}"/>`;
  s += `<path d="M262 258 ${sleeve} Z" fill="${k.dark}" opacity=".55"/><path d="M400 300 L400 782 Q350 786 290 770 L282 362 Z" fill="${k.dark}" opacity=".18"/>`;
  if (quilted) { s += `<clipPath id="q"><path d="${body}"/></clipPath><g clip-path="url(#q)" stroke="${k.line}" stroke-width="2" opacity=".45">` + Array.from({ length: 14 }, (_, i) => `<path d="M${140 + i * 50} 230 l-300 600"/><path d="M${-160 + i * 50} 230 l300 600"/>`).join("") + `</g>`; }
  s += `<path d="M334 236 L400 306 L372 232 Z M466 236 L400 306 L428 232 Z" fill="${k.light}" stroke="${k.line}" stroke-width="2" stroke-linejoin="round"/>`;
  s += `<path d="M400 306 V776" stroke="${k.line}" stroke-width="2.5"/>`;
  s += [350, 420, 490, 560, 630, 700].map((y) => snaps ? `<circle cx="412" cy="${y}" r="7" fill="${k.light}" stroke="${k.line}" stroke-width="2"/>` : `<circle cx="412" cy="${y}" r="5" fill="${k.light}"/>`).join("");
  if (!short) s += `<path d="M184 588 L234 602" stroke="${k.line}" stroke-width="3"/><path d="M616 588 L566 602" stroke="${k.line}" stroke-width="3"/>`;
  s += `<path d="M300 520 h48 v54 h-48 z" fill="none" stroke="${k.line}" stroke-width="2" opacity=".6"/>`;
  return hanger() + s;
};

const knit = (c, { cardigan = false, tee = false, hood = false, rib = false, fitted = false } = {}) => {
  const k = tone(c); const w = fitted ? 30 : 0; const hem = tee ? 760 : 812;
  const sleeveL = tee ? `L214 410 L268 428 L${288 + w} 356` : `L${190 + w} 600 L${244 + w} 612 L${290 + w} 362`;
  const sleeveR = tee ? `L${512 - w} 356 L532 428 L586 410` : `L${510 - w} 362 L${556 - w} 612 L${610 - w} 600`;
  const body = `M336 240 L${266 + w} 262 ${sleeveL} L${292 + w} ${hem} L${508 - w} ${hem} ${sleeveR} L${534 - w} 262 L464 240 Q400 ${cardigan ? 330 : 282} 336 240 Z`;
  let s = "";
  if (hood) s += `<path d="M316 246 Q300 150 400 140 Q500 150 484 246 Q400 300 316 246 Z" fill="${k.dark}"/>`;
  s += `<path d="${body}" fill="${k.base}"/><path d="M${266 + w} 262 ${sleeveL} Z" fill="${k.dark}" opacity=".5"/>`;
  s += `<path d="M400 290 L400 ${hem} L${292 + w} ${hem} L${290 + w} 362 Z" fill="${k.dark}" opacity=".14"/>`;
  if (rib) { s += `<clipPath id="r"><path d="${body}"/></clipPath><g clip-path="url(#r)" stroke="${k.line}" stroke-width="2" opacity=".28">` + Array.from({ length: 26 }, (_, i) => `<path d="M${180 + i * 17} 230 V${hem}"/>`).join("") + `</g>`; }
  if (!tee) s += `<path d="M${292 + w} ${hem - 46} H${508 - w} V${hem} H${292 + w} Z" fill="${k.dark}" opacity=".55"/>` + Array.from({ length: 22 }, (_, i) => `<path d="M${300 + w + i * ((208 - 2 * w) / 21)} ${hem - 44} v42" stroke="${k.line}" stroke-width="1.6" opacity=".5"/>`).join("");
  s += `<path d="M336 240 Q400 ${cardigan ? 330 : 282} 464 240" fill="none" stroke="${k.line}" stroke-width="${cardigan ? 3 : 9}" opacity="${cardigan ? 0.8 : 0.35}"/>`;
  if (cardigan) s += `<path d="M400 330 V${hem}" stroke="${k.line}" stroke-width="3"/>` + [380, 460, 540, 620, 700].map((y) => `<circle cx="414" cy="${y}" r="9" fill="#9a7651" stroke="#6b4f33" stroke-width="2"/>`).join("");
  if (hood) s += `<path d="M400 284 V${hem}" stroke="#d8d2c4" stroke-width="5"/><path d="M330 600 h140 l18 120 h-176 z" fill="${k.dark}" opacity=".35"/>`;
  return hanger() + s;
};

const coat = (c) => {
  const k = tone(c);
  const body = `M330 238 L250 266 L176 662 L232 676 L284 400 L278 912 L522 912 L516 400 L568 676 L624 662 L550 266 L470 238 Q400 262 330 238 Z`;
  let s = `<path d="${body}" fill="${k.base}"/><path d="M250 266 L176 662 L232 676 L284 400 Z" fill="${k.dark}" opacity=".5"/>`;
  s += `<path d="M400 290 L408 912 L278 912 L284 400 Z" fill="${k.dark}" opacity=".16"/>`;
  s += `<path d="M330 238 L380 470 L404 470 L400 300 Q362 290 330 238 Z" fill="${k.light}" opacity=".7"/><path d="M470 238 L420 470 L404 470 L400 300 Q438 290 470 238 Z" fill="${k.dark}" opacity=".35"/>`;
  s += `<path d="M330 238 L356 330 L330 340 M470 238 L444 330 L470 340" fill="none" stroke="${k.line}" stroke-width="2.5"/>`;
  s += `<path d="M404 470 V910" stroke="${k.line}" stroke-width="2.5"/>` + [520, 610, 700].map((y) => `<circle cx="426" cy="${y}" r="9" fill="${k.deep}"/>`).join("");
  s += `<path d="M300 640 h70 M430 640 h70" stroke="${k.line}" stroke-width="3" opacity=".6"/>`;
  return hanger() + s;
};

const dress = (c) => {
  const k = tone(c);
  const body = `M338 236 L292 262 L262 360 L304 372 L318 330 L324 480 L232 898 Q400 930 568 898 L476 480 L482 330 L496 372 L538 360 L508 262 L462 236 L400 400 Z`;
  let s = `<path d="${body}" fill="${k.base}"/>`;
  s += `<path d="M324 480 L232 898 Q300 914 360 920 L400 490 Z" fill="${k.dark}" opacity=".22"/>`;
  s += `<path d="M338 236 L400 400 L470 470" fill="none" stroke="${k.line}" stroke-width="2.5"/>`;
  s += `<path d="M318 470 Q400 494 482 470 L478 500 Q400 522 322 500 Z" fill="${k.dark}"/>`;
  s += `<path d="M454 500 Q470 610 446 700 M466 500 Q500 600 492 690" fill="none" stroke="${k.dark}" stroke-width="9" stroke-linecap="round"/>`;
  s += `<path d="M380 540 Q360 720 330 900 M430 560 Q450 720 470 904" fill="none" stroke="${k.line}" stroke-width="2" opacity=".35"/>`;
  return hanger() + s;
};

const clipHanger = () => `<g fill="none" stroke="#6f6252" stroke-width="7" stroke-linecap="round"><path d="M400 196 v-14 q0 -26 22 -26 q22 0 22 22"/><path d="M270 214 H530 L400 192 Z" stroke-linejoin="round"/></g><rect x="282" y="212" width="22" height="34" rx="4" fill="#6f6252"/><rect x="496" y="212" width="22" height="34" rx="4" fill="#6f6252"/>`;

const trousers = (c, { wide = false, tapered = false, denim = false } = {}) => {
  const k = tone(c); const hemOut = wide ? 92 : tapered ? 30 : 56; const hemIn = wide ? 18 : tapered ? 26 : 22;
  const body = `M288 240 H512 L${512 + hemOut} 900 H${400 + hemIn} L400 420 L${400 - hemIn} 900 H${288 - hemOut} Z`;
  let s = clipHanger() + `<path d="${body}" fill="${k.base}"/><path d="M288 240 H400 V420 L${400 - hemIn} 900 H${288 - hemOut} Z" fill="${k.dark}" opacity=".2"/>`;
  s += `<path d="M288 240 H512 V284 H288 Z" fill="${k.dark}" opacity=".6"/>`;
  s += `<path d="M400 284 V420" stroke="${k.line}" stroke-width="2.5"/><path d="M${340} 300 L${340 - hemOut * 0.6} 892 M${460} 300 L${460 + hemOut * 0.6} 892" stroke="${k.light}" stroke-width="2" opacity=".55"/>`;
  if (denim) s += `<path d="M300 290 Q330 360 380 360 M500 290 Q470 360 420 360" fill="none" stroke="#d9a35f" stroke-width="2.5" stroke-dasharray="7 6"/>`;
  return s;
};

const skirt = (c) => {
  const k = tone(c);
  let s = clipHanger() + `<path d="M296 240 H504 L578 820 Q400 850 222 820 Z" fill="${k.base}"/>`;
  s += `<path d="M296 240 H400 L380 838 Q300 834 222 820 Z" fill="${k.dark}" opacity=".18"/>`;
  s += `<path d="M296 240 H504 V266 H296 Z" fill="${k.dark}" opacity=".5"/>`;
  s += `<path d="M360 280 Q340 560 300 828 M440 280 Q470 560 520 830 M400 300 Q404 560 410 840" fill="none" stroke="${k.light}" stroke-width="3" opacity=".6"/>`;
  return s;
};

// ---------- objects ----------
const shadow = (cx, cy, rx, ry = rx * 0.12, o = 0.18) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#2a2118" opacity="${o}"/>`;
const cardHolder = (c) => { const k = tone(c); return shadow(400, 720, 190) + `<g transform="rotate(-8 400 600)"><rect x="240" y="470" width="320" height="230" rx="22" fill="${k.base}"/><rect x="240" y="470" width="320" height="110" rx="22" fill="${k.dark}" opacity=".35"/><path d="M262 560 H538 M262 610 H538" stroke="${k.line}" stroke-width="3"/><rect x="254" y="484" width="292" height="202" rx="14" fill="none" stroke="${k.light}" stroke-width="2.5" stroke-dasharray="8 7"/></g>`; };
const tote = (c) => { const k = tone(c); return shadow(400, 900, 220) + `<path d="M330 420 Q330 250 400 250 Q470 250 470 420" fill="none" stroke="${k.dark}" stroke-width="22" stroke-linecap="round"/><path d="M230 420 H570 L590 890 H210 Z" fill="${k.base}"/><path d="M230 420 H400 V890 H210 Z" fill="${k.dark}" opacity=".12"/><path d="M230 420 H570 V456 H230 Z" fill="${k.dark}" opacity=".3"/><rect x="320" y="560" width="160" height="120" fill="none" stroke="${k.line}" stroke-width="2.5" stroke-dasharray="9 7"/>`; };
const beanie = (c) => { const k = tone(c); return shadow(400, 800, 210) + `<path d="M220 700 Q220 360 400 360 Q580 360 580 700 Z" fill="${k.base}"/><path d="M220 700 Q220 360 400 360 Q300 420 300 700 Z" fill="${k.dark}" opacity=".25"/>` + Array.from({ length: 15 }, (_, i) => `<path d="M${248 + i * 22} 690 Q${300 + i * 7} 470 400 368" fill="none" stroke="${k.line}" stroke-width="2" opacity=".3"/>`).join("") + `<rect x="204" y="650" width="392" height="130" rx="20" fill="${k.dark}"/>` + Array.from({ length: 24 }, (_, i) => `<path d="M${220 + i * 15.5} 662 v106" stroke="${k.line}" stroke-width="2" opacity=".45"/>`).join(""); };
const scarf = (c, c2) => { const k = tone(c); return shadow(400, 840, 230) + `<g transform="rotate(45 400 560)"><rect x="240" y="400" width="320" height="320" rx="6" fill="${k.base}"/><rect x="270" y="430" width="260" height="260" fill="none" stroke="${c2}" stroke-width="10"/><circle cx="400" cy="560" r="70" fill="${c2}" opacity=".85"/><circle cx="400" cy="560" r="36" fill="${k.base}"/><path d="M240 720 L560 400" stroke="${k.dark}" stroke-width="40" opacity=".18"/></g>`; };
const belt = (c) => { const k = tone(c); return shadow(400, 760, 220) + `<circle cx="400" cy="600" r="170" fill="none" stroke="${k.base}" stroke-width="56"/><circle cx="400" cy="600" r="170" fill="none" stroke="${k.line}" stroke-width="3" stroke-dasharray="10 12" opacity=".6"/><circle cx="400" cy="600" r="108" fill="none" stroke="${k.dark}" stroke-width="40"/><rect x="530" y="545" width="90" height="110" rx="10" fill="none" stroke="#a7a093" stroke-width="12"/><path d="M548 600 H612" stroke="#a7a093" stroke-width="8"/>`; };
const mug = (x, c) => { const k = tone(c); return `<path d="M${x + 150} 600 q70 0 70 70 q0 70 -70 70" fill="none" stroke="${k.dark}" stroke-width="22"/><path d="M${x} 520 H${x + 160} V800 Q${x + 160} 840 ${x + 120} 840 H${x + 40} Q${x} 840 ${x} 800 Z" fill="${k.base}"/><ellipse cx="${x + 80}" cy="520" rx="80" ry="18" fill="${k.dark}"/><ellipse cx="${x + 80}" cy="520" rx="70" ry="12" fill="${k.deep}"/>` + Array.from({ length: 18 }, (_, i) => `<circle cx="${x + 15 + ((i * 37) % 130)}" cy="${560 + ((i * 53) % 260)}" r="2.6" fill="${k.line}" opacity=".5"/>`).join(""); };
const mugs = (c1, c2) => shadow(400, 850, 260) + mug(180, c1) + mug(420, c2);
const throwBlanket = (c, c2) => { const k = tone(c); const k2 = tone(c2); let s = shadow(400, 870, 280); [[700, k], [600, k2], [500, k]].forEach(([y, t], i) => { s += `<rect x="${170 + i * 10}" y="${y}" width="${460 - i * 20}" height="120" rx="26" fill="${t.base}"/><rect x="${170 + i * 10}" y="${y}" width="${460 - i * 20}" height="40" rx="20" fill="${t.light}" opacity=".5"/>`; }); s += Array.from({ length: 22 }, (_, i) => `<path d="M${200 + i * 19} 820 v40" stroke="${k.dark}" stroke-width="3" stroke-linecap="round"/>`).join(""); return s; };
const vase = (c) => { const k = tone(c); return shadow(400, 860, 150) + `<path d="M400 520 Q380 330 300 240" fill="none" stroke="#6e7d5c" stroke-width="5"/><path d="M320 300 q-60 -10 -70 -60 q60 0 70 60 Z" fill="#7f8f6a"/><path d="M374 420 q40 -50 90 -40 q-30 50 -90 40 Z" fill="#6e7d5c"/><path d="M370 520 H430 Q440 600 500 680 Q540 760 480 850 H320 Q260 760 300 680 Q360 600 370 520 Z" fill="${k.base}"/><path d="M370 520 H400 V850 H320 Q260 760 300 680 Q360 600 370 520 Z" fill="${k.dark}" opacity=".2"/><ellipse cx="400" cy="520" rx="30" ry="8" fill="${k.deep}"/>`; };
const candle = () => shadow(400, 860, 170) + `<path d="M270 520 H530 V820 Q530 860 490 860 H310 Q270 860 270 820 Z" fill="#a8682e" opacity=".92"/><path d="M270 520 H400 V860 H310 Q270 860 270 820 Z" fill="#6f3f15" opacity=".25"/><ellipse cx="400" cy="520" rx="130" ry="22" fill="#efe4cf"/><rect x="310" y="630" width="180" height="120" rx="6" fill="#f3ece0"/><path d="M340 670 H460 M360 700 H440" stroke="#6b5a45" stroke-width="5" stroke-linecap="round"/><path d="M400 520 V490" stroke="#2b241d" stroke-width="4"/>`;
const towels = (c, c2) => { let s = shadow(400, 870, 260); [[690, tone(c)], [560, tone(c2)]].forEach(([y, t]) => { s += `<rect x="200" y="${y}" width="400" height="150" rx="24" fill="${t.base}"/><clipPath id="w${y}"><rect x="200" y="${y}" width="400" height="150" rx="24"/></clipPath><g clip-path="url(#w${y})" stroke="${t.dark}" stroke-width="3" opacity=".45">` + Array.from({ length: 20 }, (_, i) => `<path d="M${210 + i * 20} ${y} v150"/>`).join("") + Array.from({ length: 8 }, (_, i) => `<path d="M200 ${y + 10 + i * 20} h400"/>`).join("") + `</g><rect x="200" y="${y + 110}" width="400" height="22" fill="${t.dark}" opacity=".4"/>`; }); return s; };

// ---------- composition ----------
const BG = { women: "#ece2d5", men: "#e2e0d6", kids: "#e9e3cf", accessories: "#e8ddd1", home: "#e3dfd1" };
const frame = (bg, inner, { w = 800, h = 1000 } = {}) => {
  const arch = light(bg, 0.35); const floor = dark(bg, 0.06);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(bg, 0.12)}"/><stop offset="1" stop-color="${bg}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#bg)"/><path d="M${w * 0.16} ${h * 0.94} V${h * 0.36} A${w * 0.34} ${w * 0.34} 0 0 1 ${w * 0.84} ${h * 0.36} V${h * 0.94} Z" fill="${arch}"/><rect y="${h * 0.86}" width="${w}" height="${h * 0.14}" fill="${floor}"/>${inner}</svg>`;
};
const hangShadow = shadow(400, 930, 200, 18, 0.12);
const products = {
  101: ["women", () => hangShadow + dress("#b89a7a")],
  102: ["women", () => hangShadow + coat("#8c7a66")],
  103: ["women", () => hangShadow + knit("#c9b8a3", { fitted: true, rib: true })],
  104: ["women", () => hangShadow + trousers("#3f4a3f", { wide: true })],
  105: ["women", () => hangShadow + skirt("#c7a5a0")],
  201: ["men", () => hangShadow + shirt("#bccad6")],
  202: ["men", () => hangShadow + knit("#4b5a4c")],
  203: ["men", () => hangShadow + trousers("#a58e6f", { tapered: true })],
  204: ["men", () => hangShadow + shirt("#59614a", { quilted: true, snaps: true })],
  205: ["men", () => hangShadow + shirt("#d8cfbd", { short: true })],
  301: ["kids", () => hangShadow + knit("#d9a47c", { tee: true })],
  302: ["kids", () => hangShadow + knit("#7f8e9b", { hood: true })],
  303: ["kids", () => hangShadow + trousers("#4f6787", { denim: true })],
  304: ["kids", () => hangShadow + knit("#c9a86a", { cardigan: true })],
  401: ["accessories", () => cardHolder("#7a4a2e")],
  402: ["accessories", () => tote("#d6c7a8")],
  403: ["accessories", () => beanie("#8b4d3b")],
  404: ["accessories", () => scarf("#2f5d50", "#d9b779")],
  405: ["accessories", () => belt("#5b3a24")],
  501: ["home", () => mugs("#d9d2c2", "#8d9a86")],
  502: ["home", () => throwBlanket("#c8b49b", "#a7b3a0")],
  503: ["home", () => vase("#bf8f6c")],
  504: ["home", () => candle()],
  505: ["home", () => towels("#d6c6ab", "#b3c1b8")],
};
const sizes = [];
for (const [id, [cat, draw]] of Object.entries(products)) {
  const svg = frame(BG[cat], draw()); writeFileSync(join(out, `product-${id}.svg`), svg); sizes.push(svg.length);
}
// Category tiles: two pieces from the category, overlapping.
const pair = (a, b) => `<g transform="translate(-40 80) scale(.74)">${products[a][1]()}</g><g transform="translate(300 170) scale(.62)">${products[b][1]()}</g>`;
const cats = { women: [101, 104], men: [202, 201], kids: [302, 301], accessories: [402, 403], home: [503, 501] };
for (const [cat, [a, b]] of Object.entries(cats)) { const svg = frame(BG[cat], pair(a, b)); writeFileSync(join(out, `category-${cat}.svg`), svg); sizes.push(svg.length); }
// Hero (4:5, large) and two landscape collection images.
writeFileSync(join(out, "hero.svg"), frame("#e6dccd", `<g transform="translate(-40 20) scale(.95)">${products[102][1]()}</g><g transform="translate(400 420) scale(.5)">${products[503][1]()}</g><g transform="translate(470 610) scale(.42)">${products[402][1]()}</g>`));
writeFileSync(join(out, "collection-linen.svg"), frame("#ece2d5", `<g transform="translate(60 40) scale(.62)">${products[101][1]()}</g><g transform="translate(520 60) scale(.58)">${products[205][1]()}</g><g transform="translate(860 120) scale(.5)">${products[104][1]()}</g>`, { w: 1200, h: 750 }));
writeFileSync(join(out, "collection-home.svg"), frame("#e3dfd1", `<g transform="translate(40 30) scale(.66)">${products[502][1]()}</g><g transform="translate(460 40) scale(.62)">${products[503][1]()}</g><g transform="translate(800 90) scale(.56)">${products[501][1]()}</g>`, { w: 1200, h: 750 }));
console.log("files:", sizes.length + 3, "avg product svg bytes:", Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length));
