// ===================== ARAYÜZ =====================
const $ = (id) => document.getElementById(id);
const SVG = $("board");
const NS = "http://www.w3.org/2000/svg";
const COLORS = {
  agac: { ad: "Akçaağaç", base: "#f0d9ae", edge: "#c9a066", dark: "#a97f45", txt: "#8a5a2b", light: true },
  maun: { ad: "Maun", base: "#7a2027", edge: "#4c1016", dark: "#33090e", txt: "#e7c79a", light: false },
  fildisi: { ad: "Fildişi", base: "#f6f0e2", edge: "#d8ccb2", dark: "#b8a888", txt: "#6b5b3a", light: true },
  abanoz: { ad: "Abanoz", base: "#2a2522", edge: "#14110f", dark: "#000", txt: "#d9b77c", light: false },
  kehribar: { ad: "Kehribar", base: "#e0973a", edge: "#a85f17", dark: "#7a3f08", txt: "#5a2a00", light: true },
  zumrut: { ad: "Zümrüt", base: "#1f6b4f", edge: "#0f3f2d", dark: "#082a1e", txt: "#d8f0d0", light: false },
};
// Tahta desenleri — solda "PNR TKN" yazısı ve baklava motifi, sağda arkadaşın logosu kalır
const DESEN = {
  ceviz:    { ad: "Klasik Ceviz", frame: ["#5a3b26", "#3f281a"], field: ["#7a5636", "#8c6542", "#775334"], fx: "wood", fxOp: 0.6, triD: ["#1d2a55", "#2b3a70", "#1b274f"], triL: ["#b98a4e", "#d4a865", "#b3844a"], triGrain: true },
  sedef:    { ad: "Sedef Kakma", frame: ["#2a1810", "#120904"], field: ["#3b2316", "#4b2d1d", "#371f12"], fx: "wood", fxOp: 0.55, triD: ["#6e1422", "#8d1f2f", "#65111e"], triL: ["#e4def0", "#fdfcf8", "#dcefe6"], triStroke: "#1a0d07", trim: "#efe7d6", dots: true, pearl: true, inlay: "sedef", dia: ["#f4efe6", "#1a0d07", "#efe9f3", "#8d1f2f"] },
  cuha:     { ad: "Çuha Yeşili", frame: ["#6a2b17", "#3b1409"], field: ["#1c5a3b", "#236a47", "#195235"], fx: "felt", triD: ["#6a1325", "#851f31", "#5c0f1f"], triL: ["#ecdfc0", "#faf1da", "#e0d0aa"], trim: "#c9a066" },
  lacivert: { ad: "Lacivert Altın", frame: ["#151821", "#06070b"], field: ["#15214a", "#1c2b5d", "#131e45"], fx: "leather", triD: ["#a9792a", "#e0b25a", "#9c6f26"], triL: ["#ebe2cd", "#fffaf0", "#ded2b8"], trim: "#d4a54a", trim2: true, txt: "#f1cf86", dia: ["#f1cf86", "#0b1028", "#fff6e0", "#1c2b5d"] },
  bordo:    { ad: "Bordo Deri", frame: ["#2b1410", "#130705"], field: ["#5c1420", "#721f2b", "#52111b"], fx: "leather", triD: ["#17120f", "#2c2420", "#120e0c"], triL: ["#e8d6b0", "#f7ebcf", "#dac59c"], trim: "#e6c88f", stitch: true },
  mermer:   { ad: "Beyaz Mermer", frame: ["#2c2c2f", "#111113"], field: ["#e6e4df", "#f5f4f0", "#dfdcd5"], fx: "marble", triD: ["#1a1a1c", "#2f2f33", "#141416"], triL: ["#b3863a", "#d8ab56", "#a3772e"], trim: "#b3863a", txt: "#2b2b2e", txtS: "#f7f5ef", lbl: "#3a3a3d", dia: ["#d8ab56", "#1a1a1c", "#f7f5ef", "#b3863a"] },
  cini:     { ad: "İznik Çini", frame: ["#1a3b63", "#0c2240"], field: ["#f2eada", "#fbf6eb", "#ebe1ca"], fx: "fine", triD: ["#1d4b97", "#2a5fb5", "#183f85"], triL: ["#2a958e", "#3cb1a9", "#23847e"], triStroke: "#10295a", trim: "#c0392b", inlay: "cini", txt: "#1d4b97", txtS: "#fbf6eb", lbl: "#1d3b6e", dia: ["#fbf6eb", "#1d4b97", "#3cb1a9", "#c0392b"] },
  akcaagac: { ad: "Akçaağaç", frame: ["#6b4527", "#452c17"], field: ["#d8b684", "#e7cd9f", "#cfab78"], fx: "wood", fxOp: 0.35, triD: ["#5a3920", "#71482a", "#4e311b"], triL: ["#f4e8cf", "#fffaf0", "#eadabb"], triGrain: true, txt: "#5a3418", txtS: "#f6e7c8", lbl: "#4a2c12", dia: ["#f6e7c8", "#5a3418", "#fffaf0", "#7a2027"] },
};
let OPT = { n: 3, col: "agac", desen: "ceviz" };
try { Object.assign(OPT, JSON.parse(localStorage.getItem("tavlaOpt") || "{}")); } catch (e) {}
const tema = () => DESEN[OPT.desen] || DESEN.ceviz;
const aiColor = () => (COLORS[OPT.col].light ? (OPT.col === "agac" ? "maun" : "maun") : (OPT.col === "maun" ? "agac" : "fildisi"));

// Mutlak konum = insanın kanonik konumu (insan pozitif, 24→1)
let S, dice = [], rem = [], played = [], legal = [], turnStart = null, phase = "idle", sel = null, score = [0, 0], gameNo = 1, starter = 0;

// ---------- Geometri ----------
const W = 640, H = 640, FR = 6, FRR = 22, BAR = 30; // boy kısaldı, çerçeveler inceldi → pullar büyüdü
const HW = (W - FR - FRR - BAR) / 2, PW = HW / 6, R = PW * 0.5, TRI = (H - 2 * FR) * 0.36;
const xL = FR, xR = FR + HW + BAR;
function ptCol(i) { // nokta → {x merkez, top}
  if (i >= 1 && i <= 6) return { x: xR + (6 - i) * PW + PW / 2, top: false };
  if (i >= 7 && i <= 12) return { x: xL + (12 - i) * PW + PW / 2, top: false };
  if (i >= 13 && i <= 18) return { x: xL + (i - 13) * PW + PW / 2, top: true };
  return { x: xR + (i - 19) * PW + PW / 2, top: true };
}
function stackY(top, k, n) {
  const maxH = TRI + 30, sp = n > 5 ? Math.min(2 * R, (maxH - 2 * R) / (n - 1)) : 2 * R;
  return top ? FR + R + 2 + k * sp : H - FR - R - 2 - k * sp;
}
const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

function defs() {
  const T = tema();
  const lg = (id, c, diag) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="${diag ? 1 : 0}"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2] || c[0]}"/></linearGradient>`;
  return `<defs>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.42" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="grain2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.25" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .7  0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="fine" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 -.35"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="leather" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.1 -.42"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="veins" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.005 0.013" numOctaves="4" seed="21"/><feColorMatrix values="0 0 0 0 .38  0 0 0 0 .37  0 0 0 0 .4  -9 0 0 0 1"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <linearGradient id="pearl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcfe9" stop-opacity=".45"/><stop offset=".35" stop-color="#c9fff0" stop-opacity=".38"/><stop offset=".7" stop-color="#ddd5ff" stop-opacity=".45"/><stop offset="1" stop-color="#fff0cf" stop-opacity=".4"/></linearGradient>
    <radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>
    ${lg("field", T.field)}${lg("triL", T.triL)}${lg("triD", T.triD)}${lg("frame", [T.frame[0], T.frame[1], T.frame[0]], true)}
    <path id="ring" d="M 0,${(R * 0.72).toFixed(2)} a ${(R * 0.72).toFixed(2)},${(R * 0.72).toFixed(2)} 0 1,1 0.01,0"/>
    ${Object.entries(COLORS).map(([k, c]) => `
    <radialGradient id="g_${k}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="${c.base}"/><stop offset=".75" stop-color="${c.edge}"/><stop offset="1" stop-color="${c.dark}"/></radialGradient>
    <g id="pul_${k}">
      <circle cx="1.6" cy="2.6" r="${R}" fill="#000" opacity=".5"/>
      <circle r="${R}" fill="url(#g_${k})" stroke="${c.light ? "#2a1a10" : "#f3e3c4"}" stroke-width="1.8" stroke-opacity="${c.light ? ".85" : ".75"}"/>
      <circle r="${R * 0.86}" fill="none" stroke="${c.dark}" stroke-opacity=".45" stroke-width="0.8"/>
      <text font-size="${(R * 0.27).toFixed(2)}" font-weight="700" letter-spacing="${(R * 0.03).toFixed(2)}" fill="${c.txt}" font-family="system-ui,Segoe UI,sans-serif"><textPath href="#ring" startOffset="0">SADOLAYN • SADOLAYN •</textPath></text>
      <circle r="${R * 0.5}" fill="url(#g_${k})" stroke="${c.dark}" stroke-opacity=".55" stroke-width="1"/>
      <circle r="${R * 0.3}" fill="${c.dark}" fill-opacity=".22"/>
    </g>`).join("")}
  </defs>`;
}
// Arkadaşın logosu: fotoğraftan vektöre çevrildi, 0-100 kutusunda (en 88, boy 100)
const LOGO_D = "M57.0 27.6C56.7 27.6 55.9 27.9 55.3 28.0C54.7 28.2 54.1 28.3 53.6 28.4C53.0 28.6 52.4 28.9 51.8 29.2C51.2 29.4 50.7 29.8 50.1 30.0C49.5 30.3 48.9 30.6 48.3 30.8C47.8 31.0 47.2 31.1 46.6 31.2C46.0 31.3 45.4 31.5 44.8 31.6C44.3 31.8 43.7 31.9 43.1 32.2C42.5 32.5 41.9 33.0 41.4 33.4C40.8 33.8 40.2 34.2 39.6 34.7C39.1 35.2 38.6 35.8 38.2 36.4C37.8 37.0 37.6 37.6 37.3 38.2C37.0 38.8 36.7 39.3 36.6 39.9C36.4 40.5 36.4 41.1 36.3 41.7C36.2 42.2 36.1 42.8 36.0 43.4C35.9 44.0 35.7 44.6 35.6 45.1C35.4 45.7 35.3 46.3 35.3 46.9C35.2 47.5 35.2 48.0 35.1 48.6C35.1 49.2 35.0 49.8 35.0 50.4C34.9 50.9 34.9 51.5 34.8 52.1C34.8 52.7 34.7 53.3 34.7 53.8C34.7 54.4 34.7 55.0 34.7 55.6C34.7 56.2 34.6 56.7 34.5 57.3C34.5 57.9 34.4 58.5 34.3 59.1C34.1 59.7 34.0 60.2 33.7 60.8C33.4 61.4 32.8 62.0 32.5 62.6C32.3 63.1 32.3 63.7 32.2 64.3C32.1 64.9 32.0 65.5 31.8 66.0C31.6 66.6 31.3 67.2 31.1 67.8C30.8 68.4 30.6 68.9 30.5 69.5C30.3 70.1 30.2 70.7 30.0 71.3C29.9 71.8 29.8 72.4 29.6 73.0C29.4 73.6 29.1 74.2 28.9 74.7C28.6 75.3 28.3 75.9 28.0 76.5C27.7 77.1 27.3 77.6 27.0 78.2C26.7 78.8 26.4 79.4 26.1 80.0C25.8 80.6 25.6 81.1 25.3 81.7C24.9 82.3 24.6 82.9 24.1 83.5C23.6 84.0 22.9 84.6 22.4 84.9C21.8 85.2 21.2 85.2 20.6 85.3C20.0 85.4 19.4 85.4 18.9 85.5C18.3 85.5 17.7 85.6 17.1 85.6C16.5 85.6 16.0 85.5 15.4 85.5C14.8 85.5 14.2 85.5 13.6 85.5C13.1 85.5 12.5 85.4 11.9 85.3C11.3 85.3 10.7 85.3 10.2 85.2C9.6 85.1 9.0 85.0 8.4 84.8C7.8 84.5 7.3 84.3 6.7 83.9C6.1 83.5 5.5 82.8 4.9 82.4C4.4 82.1 3.8 81.8 3.2 81.9C2.6 81.9 1.9 82.2 1.5 82.6C1.0 83.0 0.7 83.7 0.4 84.3C0.2 84.9 0.0 85.5 0.0 86.1C0.0 86.6 0.1 87.3 0.4 87.8C0.8 88.3 1.5 88.7 2.0 89.0C2.6 89.2 3.2 89.3 3.8 89.4C4.4 89.6 4.9 89.7 5.5 89.8C6.1 90.0 6.7 90.3 7.3 90.4C7.8 90.6 8.4 90.6 9.0 90.7C9.6 90.8 10.2 91.0 10.7 91.1C11.3 91.2 11.9 91.2 12.5 91.3C13.1 91.3 13.6 91.4 14.2 91.4C14.8 91.5 15.4 91.4 16.0 91.4C16.5 91.4 17.1 91.4 17.7 91.4C18.3 91.4 18.9 91.5 19.4 91.4C20.0 91.4 20.6 91.1 21.2 91.0C21.8 90.9 22.4 90.7 22.9 90.6C23.5 90.4 24.1 90.3 24.7 90.0C25.3 89.7 25.8 89.2 26.4 88.7C27.0 88.2 27.6 87.6 28.2 87.1C28.7 86.5 29.2 85.9 29.6 85.3C30.0 84.8 30.2 84.2 30.5 83.6C30.8 83.0 31.1 82.4 31.5 81.9C31.9 81.3 32.4 80.7 32.9 80.1C33.5 79.5 34.1 79.0 34.5 78.4C35.0 77.8 35.2 77.2 35.4 76.6C35.6 76.1 35.5 75.5 35.6 74.9C35.6 74.3 35.7 73.7 35.8 73.1C36.0 72.6 36.4 72.0 36.7 71.4C37.0 70.8 37.3 70.2 37.6 69.7C37.9 69.1 38.1 68.5 38.3 67.9C38.5 67.3 38.7 66.8 38.9 66.2C39.1 65.6 39.2 65.0 39.6 64.4C40.0 63.9 40.7 63.3 41.2 62.8C41.8 62.4 42.4 62.2 43.0 62.0C43.5 61.7 44.1 61.6 44.7 61.4C45.3 61.2 45.9 61.0 46.4 60.8C47.0 60.6 47.6 60.4 48.2 60.2C48.8 60.1 49.3 59.9 49.9 59.8C50.5 59.7 51.1 59.4 51.7 59.4C52.2 59.3 52.8 59.3 53.4 59.4C54.0 59.4 54.6 59.5 55.2 59.5C55.7 59.6 56.3 59.7 56.9 59.7C57.5 59.6 58.2 59.3 58.6 58.9C59.0 58.5 59.3 57.8 59.4 57.2C59.5 56.6 59.5 56.0 59.2 55.4C59.0 54.9 58.4 54.1 57.9 53.7C57.4 53.3 56.7 53.1 56.2 53.1C55.6 53.1 55.0 53.5 54.4 53.7C53.8 53.9 53.3 54.2 52.7 54.3C52.1 54.4 51.5 54.4 50.9 54.4C50.4 54.5 49.8 54.5 49.2 54.6C48.6 54.7 48.0 55.0 47.5 55.2C46.9 55.3 46.3 55.3 45.7 55.4C45.1 55.6 44.6 55.8 44.0 56.0C43.4 56.2 42.8 56.5 42.2 56.6C41.7 56.7 41.0 56.9 40.5 56.6C40.0 56.3 39.6 55.6 39.3 55.0C39.1 54.5 39.0 53.8 38.9 53.3C38.8 52.7 38.8 52.1 38.8 51.5C38.8 50.9 38.8 50.4 38.9 49.8C39.0 49.2 39.2 48.6 39.3 48.0C39.5 47.5 39.5 46.9 39.6 46.3C39.7 45.7 39.8 45.1 39.9 44.6C40.1 44.0 40.3 43.4 40.5 42.8C40.7 42.2 40.9 41.7 41.2 41.1C41.5 40.5 41.8 39.9 42.2 39.3C42.6 38.8 43.2 38.1 43.7 37.6C44.2 37.1 44.8 36.8 45.4 36.4C46.0 36.1 46.6 35.9 47.2 35.6C47.8 35.2 48.3 34.8 48.9 34.5C49.5 34.3 50.1 34.0 50.7 33.8C51.2 33.6 51.8 33.6 52.4 33.5C53.0 33.5 53.6 33.6 54.1 33.5C54.7 33.5 55.3 33.4 55.9 33.4C56.5 33.4 57.1 33.3 57.6 33.5C58.2 33.8 58.9 34.3 59.2 34.8C59.6 35.3 59.6 36.0 59.8 36.6C60.0 37.2 60.1 37.7 60.2 38.3C60.4 38.9 60.5 39.5 60.5 40.1C60.6 40.6 60.6 41.2 60.5 41.8C60.4 42.4 60.2 43.0 60.1 43.5C60.0 44.1 59.7 44.8 59.9 45.3C60.2 45.8 61.0 46.2 61.5 46.4C62.1 46.7 62.7 46.6 63.3 46.6C63.9 46.5 64.4 46.3 65.0 46.2C65.6 46.0 66.3 45.8 66.8 45.4C67.2 45.0 67.8 44.4 67.9 43.8C68.0 43.3 67.7 42.7 67.3 42.1C67.0 41.5 66.5 40.9 66.0 40.3C65.6 39.8 65.1 39.2 64.7 38.6C64.3 38.0 64.0 37.4 63.7 36.9C63.5 36.3 63.4 35.7 63.3 35.1C63.1 34.5 63.0 34.0 62.8 33.4C62.7 32.8 62.5 32.2 62.1 31.6C61.8 31.1 61.2 30.5 60.7 29.9C60.2 29.3 59.7 28.5 59.2 28.2C58.7 27.8 57.8 27.7 57.5 27.6C57.1 27.5 57.4 27.5 57.0 27.6Z M32.1 20.6C31.7 20.7 30.8 20.9 30.3 21.3C29.8 21.7 29.3 22.5 29.0 23.1C28.7 23.7 28.5 24.3 28.6 24.8C28.7 25.4 29.1 26.1 29.6 26.4C30.1 26.7 30.8 26.7 31.3 26.6C31.9 26.4 32.6 26.0 33.1 25.5C33.6 25.1 33.9 24.4 34.1 23.8C34.3 23.2 34.3 22.6 34.1 22.1C33.9 21.6 33.1 21.0 32.8 20.8C32.5 20.5 32.5 20.5 32.1 20.6Z M57.9 17.4C57.4 17.4 56.7 17.5 56.2 17.6C55.6 17.6 55.0 17.7 54.4 17.7C53.8 17.8 53.3 17.8 52.7 17.9C52.1 17.9 51.5 18.0 50.9 18.0C50.4 18.0 49.8 17.9 49.2 18.0C48.6 18.0 48.0 18.1 47.5 18.3C46.9 18.4 46.3 18.7 45.7 18.9C45.1 19.1 44.5 19.1 44.0 19.4C43.4 19.8 42.7 20.5 42.5 21.0C42.3 21.6 42.4 22.4 42.7 22.8C43.0 23.2 43.8 23.5 44.4 23.7C45.0 23.8 45.6 23.7 46.2 23.7C46.7 23.6 47.3 23.6 47.9 23.5C48.5 23.5 49.1 23.4 49.6 23.4C50.2 23.3 50.8 23.4 51.4 23.4C52.0 23.4 52.5 23.4 53.1 23.4C53.7 23.3 54.3 23.1 54.9 22.9C55.4 22.8 56.0 22.5 56.6 22.4C57.2 22.2 57.8 22.2 58.3 22.2C58.9 22.2 59.5 22.2 60.1 22.2C60.7 22.2 61.2 22.2 61.8 22.2C62.4 22.2 63.0 22.4 63.6 22.2C64.1 22.1 64.9 21.8 65.0 21.3C65.2 20.9 64.8 20.1 64.4 19.6C64.1 19.1 63.4 18.5 62.8 18.1C62.3 17.8 61.7 17.7 61.1 17.6C60.5 17.4 59.9 17.4 59.4 17.4C58.8 17.4 58.4 17.4 57.9 17.4Z M49.2 0.0C48.7 0.1 48.0 0.3 47.5 0.4C46.9 0.6 46.3 0.8 45.7 0.9C45.1 1.0 44.6 0.9 44.0 1.0C43.4 1.1 42.8 1.3 42.2 1.5C41.7 1.6 41.1 1.7 40.5 1.9C39.9 2.1 39.3 2.3 38.8 2.5C38.2 2.6 37.6 2.8 37.0 2.9C36.4 3.0 35.8 3.0 35.3 3.2C34.7 3.3 34.1 3.5 33.5 3.8C32.9 4.0 32.4 4.3 31.8 4.6C31.2 5.0 30.6 5.4 30.0 5.8C29.5 6.2 28.9 6.6 28.3 7.0C27.7 7.3 27.1 7.6 26.6 8.0C26.0 8.3 25.3 8.7 24.8 9.1C24.3 9.6 24.0 10.3 23.7 10.9C23.3 11.5 23.0 12.0 22.6 12.6C22.3 13.2 22.0 13.8 21.6 14.4C21.3 14.9 20.9 15.5 20.6 16.1C20.3 16.7 20.1 17.3 19.7 17.9C19.4 18.4 19.0 19.0 18.7 19.6C18.4 20.2 18.1 20.8 17.9 21.3C17.6 21.9 17.5 22.5 17.3 23.1C17.1 23.7 16.9 24.2 16.7 24.8C16.5 25.4 16.2 26.0 16.0 26.6C15.7 27.1 15.5 27.7 15.2 28.3C15.0 28.9 14.7 29.5 14.4 30.0C14.1 30.6 13.8 31.2 13.5 31.8C13.2 32.4 13.0 32.9 12.8 33.5C12.6 34.1 12.4 34.7 12.2 35.3C12.0 35.8 11.7 36.4 11.6 37.0C11.5 37.6 11.5 38.2 11.5 38.8C11.4 39.3 11.5 39.9 11.5 40.5C11.4 41.1 11.3 41.7 11.3 42.2C11.3 42.8 11.3 43.4 11.3 44.0C11.3 44.6 11.3 45.1 11.3 45.7C11.3 46.3 11.3 46.9 11.3 47.5C11.3 48.0 11.4 48.6 11.5 49.2C11.5 49.8 11.7 50.4 11.8 50.9C11.9 51.5 11.9 52.1 12.0 52.7C12.2 53.3 12.4 53.8 12.8 54.4C13.1 55.0 13.6 55.7 14.1 56.2C14.6 56.6 15.2 56.9 15.8 57.2C16.4 57.5 17.0 57.7 17.6 57.9C18.1 58.1 18.7 58.3 19.3 58.3C19.9 58.4 20.5 58.4 21.0 58.3C21.6 58.3 22.2 58.2 22.8 57.9C23.4 57.7 23.9 57.3 24.5 56.9C25.1 56.5 25.7 56.2 26.3 55.7C26.9 55.3 27.5 54.8 28.0 54.3C28.5 53.7 28.9 53.1 29.2 52.5C29.5 52.0 29.7 51.4 29.9 50.8C30.1 50.2 30.3 49.6 30.5 49.1C30.6 48.5 30.8 47.9 30.9 47.3C31.0 46.7 31.0 46.2 31.1 45.6C31.1 45.0 31.2 44.4 31.3 43.8C31.5 43.3 31.7 42.7 31.8 42.1C31.9 41.5 32.0 40.9 32.1 40.3C32.1 39.8 32.2 39.2 32.2 38.6C32.2 38.0 32.4 37.4 32.2 36.9C32.1 36.3 31.7 35.5 31.2 35.1C30.7 34.7 30.0 34.4 29.5 34.5C28.9 34.7 28.2 35.3 27.9 35.8C27.5 36.4 27.5 37.0 27.4 37.6C27.4 38.2 27.4 38.8 27.4 39.3C27.5 39.9 27.7 40.5 27.7 41.1C27.8 41.7 27.7 42.2 27.7 42.8C27.7 43.4 27.9 44.0 27.9 44.6C27.8 45.1 27.6 45.7 27.4 46.3C27.2 46.9 26.8 47.5 26.6 48.0C26.3 48.6 26.1 49.2 25.8 49.8C25.6 50.4 25.5 50.9 25.1 51.5C24.7 52.1 24.2 52.8 23.7 53.3C23.1 53.7 22.5 54.0 21.9 54.1C21.3 54.3 20.8 54.2 20.2 54.1C19.6 54.0 19.0 53.9 18.4 53.6C17.9 53.2 17.1 52.8 16.7 52.2C16.3 51.7 16.0 51.1 15.8 50.5C15.6 49.9 15.7 49.3 15.5 48.8C15.4 48.2 15.3 47.6 15.1 47.0C14.9 46.4 14.4 45.9 14.2 45.3C14.0 44.7 14.0 44.1 13.9 43.5C13.9 43.0 13.9 42.4 13.9 41.8C14.0 41.2 14.2 40.6 14.4 40.1C14.6 39.5 14.9 38.9 15.1 38.3C15.3 37.7 15.6 37.2 15.8 36.6C16.1 36.0 16.4 35.4 16.7 34.8C17.0 34.3 17.4 33.7 17.7 33.1C18.0 32.5 18.1 31.9 18.3 31.3C18.5 30.8 18.6 30.2 18.7 29.6C18.8 29.0 18.9 28.4 19.0 27.9C19.2 27.3 19.4 26.7 19.6 26.1C19.8 25.5 20.1 25.0 20.3 24.4C20.6 23.8 20.8 23.2 21.0 22.6C21.3 22.1 21.6 21.5 21.9 20.9C22.2 20.3 22.6 19.7 22.9 19.2C23.2 18.6 23.5 18.0 23.8 17.4C24.1 16.8 24.4 16.2 24.8 15.7C25.3 15.1 26.0 14.6 26.6 14.1C27.1 13.5 27.5 12.9 28.0 12.3C28.5 11.8 29.2 11.1 29.8 10.7C30.3 10.4 30.9 10.4 31.5 10.2C32.1 10.0 32.7 9.8 33.2 9.6C33.8 9.4 34.4 9.1 35.0 8.9C35.6 8.6 36.1 8.2 36.7 8.0C37.3 7.7 37.9 7.6 38.5 7.4C39.0 7.2 39.6 7.0 40.2 6.8C40.8 6.6 41.4 6.4 41.9 6.2C42.5 6.0 43.1 5.8 43.7 5.7C44.3 5.5 44.8 5.6 45.4 5.5C46.0 5.5 46.6 5.4 47.2 5.4C47.8 5.3 48.3 5.3 48.9 5.2C49.5 5.2 50.1 5.0 50.7 4.9C51.2 4.9 51.8 4.9 52.4 4.9C53.0 4.9 53.6 4.9 54.1 4.9C54.7 5.0 55.3 5.0 55.9 5.1C56.5 5.2 57.0 5.4 57.6 5.5C58.2 5.6 58.8 5.7 59.4 5.8C59.9 5.9 60.5 6.0 61.1 6.1C61.7 6.2 62.3 6.4 62.8 6.5C63.4 6.7 64.0 6.8 64.6 7.0C65.2 7.1 65.8 7.1 66.3 7.4C66.9 7.7 67.5 8.4 67.9 9.0C68.4 9.6 68.5 10.2 68.9 10.7C69.4 11.3 70.1 11.8 70.7 12.3C71.3 12.8 71.9 13.3 72.4 13.8C72.9 14.3 73.3 14.9 73.6 15.5C73.9 16.1 73.9 16.7 74.2 17.3C74.4 17.9 74.6 18.4 74.9 19.0C75.1 19.6 75.4 20.2 75.6 20.8C75.8 21.3 75.8 21.9 76.1 22.5C76.3 23.1 76.7 23.7 77.1 24.2C77.4 24.8 77.9 25.4 78.2 26.0C78.6 26.6 78.9 27.1 79.1 27.7C79.3 28.3 79.3 28.9 79.2 29.5C79.2 30.0 79.0 30.6 79.0 31.2C78.9 31.8 78.8 32.4 78.8 32.9C78.8 33.5 78.8 34.1 78.8 34.7C78.8 35.3 78.9 35.8 79.0 36.4C79.0 37.0 79.0 37.6 79.0 38.2C79.0 38.8 79.0 39.3 79.0 39.9C78.9 40.5 78.8 41.1 78.8 41.7C78.8 42.2 78.8 42.8 78.8 43.4C78.8 44.0 78.8 44.6 78.8 45.1C78.8 45.7 78.9 46.3 78.8 46.9C78.8 47.5 78.6 48.0 78.5 48.6C78.4 49.2 78.3 49.8 78.1 50.4C77.9 50.9 77.6 51.5 77.4 52.1C77.1 52.7 76.7 53.3 76.5 53.8C76.2 54.4 76.1 55.0 75.9 55.6C75.7 56.2 75.4 56.7 75.2 57.3C74.9 57.9 74.6 58.5 74.3 59.1C74.0 59.7 73.7 60.2 73.3 60.8C72.9 61.4 72.5 62.0 72.1 62.6C71.8 63.1 71.6 63.7 71.1 64.3C70.7 64.9 70.1 65.4 69.5 65.9C69.0 66.4 68.4 66.7 67.8 67.1C67.2 67.4 66.6 67.9 66.0 68.2C65.5 68.6 64.9 68.8 64.3 69.1C63.7 69.3 63.1 69.5 62.6 69.7C62.0 69.9 61.4 70.1 60.8 70.2C60.2 70.4 59.7 70.6 59.1 70.8C58.5 71.0 57.9 71.4 57.3 71.6C56.7 71.7 56.2 71.8 55.6 72.0C55.0 72.1 54.4 72.3 53.8 72.4C53.3 72.5 52.7 72.6 52.1 72.7C51.5 72.8 50.9 72.9 50.4 73.0C49.8 73.1 49.2 73.2 48.6 73.3C48.0 73.3 47.5 73.2 46.9 73.3C46.3 73.3 45.7 73.5 45.1 73.6C44.6 73.7 44.0 73.9 43.4 74.0C42.8 74.1 42.2 74.1 41.7 74.3C41.1 74.5 40.3 74.7 39.9 75.2C39.6 75.6 39.6 76.3 39.6 76.9C39.6 77.5 39.9 78.1 40.1 78.7C40.2 79.2 40.2 79.8 40.3 80.4C40.5 81.0 40.6 81.6 40.8 82.1C41.0 82.7 41.2 83.3 41.5 83.9C41.8 84.5 42.1 85.1 42.4 85.6C42.7 86.2 43.0 86.8 43.3 87.4C43.5 88.0 43.7 88.5 44.0 89.1C44.2 89.7 44.4 90.3 44.7 90.9C45.0 91.4 45.3 92.0 45.6 92.6C45.9 93.2 46.2 93.8 46.6 94.3C47.0 94.9 47.4 95.5 47.8 96.1C48.1 96.7 48.3 97.2 48.6 97.8C49.0 98.4 49.4 99.2 49.9 99.6C50.4 99.9 51.1 100.0 51.7 100.0C52.2 100.0 52.9 99.8 53.4 99.4C54.0 99.1 54.6 98.4 55.0 97.8C55.4 97.3 55.7 96.7 56.0 96.1C56.4 95.5 56.6 94.9 57.0 94.3C57.5 93.8 58.0 93.2 58.5 92.6C59.0 92.0 59.4 91.4 59.8 90.9C60.2 90.3 60.6 89.7 61.0 89.1C61.3 88.5 61.4 88.0 61.8 87.4C62.2 86.8 62.8 86.2 63.3 85.6C63.8 85.1 64.4 84.6 64.9 84.0C65.3 83.5 65.6 82.9 65.9 82.3C66.2 81.7 66.5 81.1 66.9 80.6C67.3 80.0 67.9 79.4 68.5 79.0C69.1 78.5 69.7 78.1 70.2 77.6C70.8 77.2 71.4 76.8 72.0 76.5C72.6 76.1 73.1 75.9 73.7 75.6C74.3 75.3 74.9 75.0 75.5 74.7C76.1 74.5 76.6 74.3 77.2 74.2C77.8 74.0 78.4 74.0 79.0 74.0C79.5 74.0 80.1 74.0 80.7 74.0C81.3 74.0 81.9 74.0 82.4 74.2C83.0 74.3 83.6 74.7 84.2 74.7C84.8 74.8 85.4 74.9 85.9 74.6C86.4 74.3 86.9 73.6 87.2 73.0C87.5 72.4 87.6 71.8 87.8 71.3C88.0 70.7 88.2 70.1 88.2 69.5C88.3 68.9 88.4 68.2 88.1 67.8C87.8 67.3 87.1 67.0 86.5 66.9C85.9 66.8 85.3 67.1 84.8 67.2C84.2 67.3 83.6 67.6 83.0 67.8C82.4 68.0 81.9 68.1 81.3 68.4C80.7 68.6 80.1 68.9 79.5 69.1C79.0 69.3 78.4 69.4 77.8 69.7C77.2 69.9 76.6 70.2 76.1 70.4C75.5 70.6 74.9 70.8 74.3 70.8C73.8 70.9 73.0 70.9 72.7 70.5C72.4 70.2 72.6 69.4 72.7 68.8C72.9 68.2 73.2 67.6 73.6 67.1C73.9 66.5 74.3 65.9 74.7 65.3C75.2 64.8 76.0 64.3 76.3 63.7C76.7 63.2 76.9 62.6 77.1 62.0C77.2 61.4 77.2 60.8 77.4 60.2C77.5 59.7 77.8 59.1 78.1 58.5C78.3 57.9 78.6 57.3 78.8 56.7C79.1 56.2 79.3 55.6 79.5 55.0C79.8 54.4 80.0 53.8 80.3 53.3C80.5 52.7 80.8 52.1 81.0 51.5C81.2 50.9 81.3 50.4 81.4 49.8C81.6 49.2 81.7 48.6 81.9 48.0C82.0 47.5 82.2 46.9 82.3 46.3C82.4 45.7 82.4 45.1 82.4 44.6C82.5 44.0 82.6 43.4 82.6 42.8C82.6 42.2 82.6 41.7 82.6 41.1C82.6 40.5 82.5 39.9 82.4 39.3C82.4 38.8 82.4 38.2 82.3 37.6C82.2 37.0 82.1 36.4 82.0 35.8C81.9 35.3 81.9 34.7 81.9 34.1C81.8 33.5 81.7 32.9 81.7 32.4C81.7 31.8 81.7 31.2 81.7 30.6C81.7 30.0 81.7 29.5 81.7 28.9C81.7 28.3 81.6 27.7 81.6 27.1C81.5 26.6 81.5 26.0 81.4 25.4C81.4 24.8 81.3 24.2 81.3 23.7C81.2 23.1 81.2 22.5 81.1 21.9C81.1 21.3 81.0 20.8 80.8 20.2C80.7 19.6 80.6 19.0 80.4 18.4C80.2 17.9 79.9 17.3 79.7 16.7C79.5 16.1 79.4 15.5 79.2 14.9C79.1 14.4 78.9 13.8 78.5 13.2C78.1 12.6 77.4 12.0 76.9 11.5C76.4 10.9 75.9 10.3 75.5 9.7C75.0 9.1 74.6 8.6 74.2 8.0C73.8 7.4 73.5 6.8 73.0 6.2C72.5 5.7 72.0 5.0 71.4 4.5C70.9 4.0 70.2 3.5 69.7 3.0C69.1 2.6 68.5 2.1 67.9 1.7C67.3 1.4 66.8 1.2 66.2 1.0C65.6 0.8 65.0 0.7 64.4 0.6C63.9 0.5 63.3 0.5 62.7 0.4C62.1 0.4 61.5 0.4 61.0 0.4C60.4 0.4 59.8 0.4 59.2 0.4C58.6 0.5 58.1 0.6 57.5 0.6C56.9 0.6 56.3 0.6 55.7 0.6C55.2 0.6 54.6 0.5 54.0 0.4C53.4 0.4 52.8 0.4 52.2 0.3C51.7 0.2 51.0 0.0 50.5 0.0C50.0 -0.0 49.7 -0.1 49.2 0.0Z M64.7 73.6C65.2 73.5 66.0 73.3 66.5 73.4C66.9 73.6 67.2 74.0 67.3 74.5C67.4 74.9 67.4 75.6 67.1 76.2C66.7 76.8 65.9 77.3 65.3 77.8C64.7 78.3 64.1 78.8 63.6 79.4C63.0 79.9 62.6 80.6 62.1 81.1C61.7 81.7 61.3 82.3 60.8 82.9C60.4 83.5 59.8 84.0 59.4 84.6C58.9 85.2 58.4 85.8 57.9 86.4C57.5 86.9 57.0 87.5 56.6 88.1C56.2 88.7 55.8 89.3 55.4 89.8C55.1 90.4 54.7 91.2 54.3 91.6C53.8 92.0 53.2 92.1 52.7 92.2C52.1 92.2 51.3 92.2 50.9 91.9C50.6 91.5 50.6 90.7 50.4 90.1C50.1 89.6 49.9 89.0 49.6 88.4C49.4 87.8 49.2 87.2 48.9 86.6C48.6 86.1 48.3 85.5 48.0 84.9C47.8 84.3 47.5 83.7 47.2 83.2C46.9 82.6 46.4 82.0 46.2 81.4C45.9 80.8 45.8 80.2 45.9 79.7C45.9 79.1 45.9 78.4 46.3 78.1C46.7 77.7 47.5 77.6 48.0 77.5C48.6 77.4 49.2 77.3 49.8 77.2C50.4 77.1 50.9 77.0 51.5 76.9C52.1 76.9 52.7 76.9 53.3 76.8C53.8 76.7 54.4 76.6 55.0 76.5C55.6 76.4 56.2 76.4 56.7 76.3C57.3 76.3 57.9 76.2 58.5 76.1C59.1 75.9 59.7 75.8 60.2 75.6C60.8 75.4 61.4 75.3 62.0 75.0C62.6 74.8 63.3 74.4 63.7 74.2C64.2 73.9 64.3 73.7 64.7 73.6Z";
function logoKakma(cx, cy, k) { // k: ölçek (100 birim → 100k px). Renkler çizimdeki gibi: pembe dolgu, mavi kontur
  return `<g transform="translate(${cx - 44 * k},${cy - 50 * k}) scale(${k})" pointer-events="none">
    <path d="${LOGO_D}" fill="none" stroke="#000" stroke-width="4.6" stroke-linejoin="round" opacity=".35" transform="translate(.9,1.4)"/>
    <path d="${LOGO_D}" fill="#ff5fa0" fill-rule="evenodd" stroke="#2f4fd0" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="${LOGO_D}" fill="none" stroke="#ffd0e4" stroke-width=".7" stroke-linejoin="round" opacity=".55" transform="translate(-.6,-.7)"/>
  </g>`;
}
function diamond(cx, cy, s, c) {
  c = c || ["#efe1c4", "#14110f", "#f4ead5", "#7a2027"];
  return `<g transform="translate(${cx},${cy})">
    <polygon points="${-s * 2},0 0,${-s * 0.7} ${s * 2},0 0,${s * 0.7}" fill="${c[0]}" stroke="#2a1a10" stroke-width="1.2"/>
    <polygon points="${-s * 1.5},0 0,${-s * 0.52} ${s * 1.5},0 0,${s * 0.52}" fill="${c[1]}"/>
    <polygon points="${-s * 0.9},0 0,${-s * 0.42} ${s * 0.9},0 0,${s * 0.42}" fill="${c[2]}"/>
    <polygon points="${-s * 0.55},0 0,${-s * 0.3} ${s * 0.55},0 0,${s * 0.3}" fill="${c[3]}"/>
    <polygon points="${-s * 0.28},0 0,${-s * 0.16} ${s * 0.28},0 0,${s * 0.16}" fill="${c[2]}"/>
  </g>`;
}
// Çerçeveye kakma süsler (sedef baklavalar ya da çini çiçekleri)
function frameInlay(T) {
  const seq = (a, b, step) => { const o = []; for (let v = a + step / 2; v < b; v += step) o.push(v); return o; };
  const yT = FR / 2, yB = H - FR / 2, xMax = W - FRR - 4;
  let s = "";
  if (T.inlay === "sedef") {
    const dm = (x, y, w, hh) => `<polygon points="${x - w},${y} ${x},${y - hh} ${x + w},${y} ${x},${y + hh}" fill="#f1ebdf" opacity=".92"/>`;
    for (const y of [yT, yB]) for (const x of seq(6, xMax, 16)) s += dm(x, y, 5, 3.6) + `<circle cx="${x + 8}" cy="${y}" r="1.2" fill="#f1ebdf" opacity=".8"/>`;
    for (const y of seq(FR + 4, H - FR - 4, 16)) s += dm(FR / 2, y, 3.6, 5);
  } else if (T.inlay === "cini") {
    const fl = (x, y) => `<g transform="translate(${x},${y})"><circle cx="-2.5" r="1.9" fill="#f6f1e4"/><circle cx="2.5" r="1.9" fill="#f6f1e4"/><circle cy="-2.5" r="1.9" fill="#f6f1e4"/><circle cy="2.5" r="1.9" fill="#f6f1e4"/><circle r="1.5" fill="#c0392b"/></g>`;
    for (const y of [yT, yB]) for (const x of seq(6, xMax, 20)) s += fl(x, y) + `<circle cx="${x + 10}" cy="${y}" r="1.2" fill="#3cb1a9"/>`;
    for (const y of seq(FR + 6, H - FR - 6, 20)) s += fl(FR / 2, y);
  }
  return s;
}
function fieldFx(T, x0) {
  const r = (filter, op) => `<rect x="${x0}" y="${FR}" width="${HW}" height="${H - 2 * FR}" fill="#000" filter="url(#${filter})" opacity="${op}"/>`;
  if (T.fx === "wood") return r("grain", T.fxOp ?? 0.6);
  if (T.fx === "felt") return r("fine", 0.4);
  if (T.fx === "leather") return r("leather", 0.5);
  if (T.fx === "marble") return r("veins", 0.75);
  if (T.fx === "fine") return r("fine", 0.13);
  return "";
}
function drawStatic() {
  const T = tema();
  let h = defs();
  // çerçeve
  h += `<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="url(#frame)"/><rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="#000" filter="url(#grain)" opacity=".5"/>`;
  if (T.inlay) h += frameInlay(T);
  // iki yarı
  for (const x0 of [xL, xR]) {
    h += `<rect x="${x0}" y="${FR}" width="${HW}" height="${H - 2 * FR}" fill="url(#field)"/>`;
    h += fieldFx(T, x0);
    h += `<rect x="${x0}" y="${FR}" width="${HW}" height="${H - 2 * FR}" fill="url(#vig)"/>`;
  }
  // üçgenler
  for (let i = 1; i <= 24; i++) {
    const { x, top } = ptCol(i); const dark = i % 2 === (top ? 1 : 0);
    const y0 = top ? FR : H - FR, y1 = top ? FR + TRI : H - FR - TRI;
    const pts = `${x - PW / 2 + 1},${y0} ${x + PW / 2 - 1},${y0} ${x + 2.2},${y1} ${x - 2.2},${y1}`;
    h += `<polygon points="${pts}" fill="url(#${dark ? "triD" : "triL"})"${T.triStroke ? ` stroke="${T.triStroke}" stroke-width="1" stroke-opacity=".7"` : ""}/>`;
    if (T.triGrain) h += `<polygon points="${pts}" fill="#fff" filter="url(#grain2)"/>`;
    if (T.pearl && !dark) h += `<polygon points="${pts}" fill="url(#pearl)"/>`;
    h += `<circle cx="${x}" cy="${top ? y1 + 3 : y1 - 3}" r="${PW * 0.2}" fill="url(#${dark ? "triD" : "triL"})"/>`;
  }
  // iç çerçeve çizgisi: sedefte inci noktalar, deride dikiş, diğerlerinde ince fileto
  if (T.trim) for (const x0 of [xL, xR]) {
    const st = T.dots ? `stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 8"` : T.stitch ? `stroke-width="1.7" stroke-dasharray="7 4.5"` : `stroke-width="1.4"`;
    h += `<rect x="${x0 + 4.5}" y="${FR + 4.5}" width="${HW - 9}" height="${H - 2 * FR - 9}" rx="3" fill="none" stroke="${T.trim}" ${st} opacity=".9"/>`;
    if (T.trim2) h += `<rect x="${x0 + 8.5}" y="${FR + 8.5}" width="${HW - 17}" height="${H - 2 * FR - 17}" rx="2" fill="none" stroke="${T.trim}" stroke-width=".7" opacity=".55"/>`;
  }
  // orta menteşe şeridi
  const bx = FR + HW;
  h += `<rect x="${bx}" y="0" width="${BAR}" height="${H}" fill="url(#frame)"/><rect x="${bx}" y="0" width="${BAR}" height="${H}" fill="#000" filter="url(#grain)" opacity=".45"/>`;
  h += `<rect x="${bx + 2}" y="0" width="1.2" height="${H}" fill="#000" opacity=".5"/><rect x="${bx + BAR - 3}" y="0" width="1.2" height="${H}" fill="#000" opacity=".5"/>`;
  for (const yy of [H * 0.22, H * 0.72]) h += `<rect x="${bx + BAR / 2 - 6}" y="${yy}" width="12" height="44" rx="2" fill="#2b2b2b" stroke="#555"/><circle cx="${bx + BAR / 2}" cy="${yy + 8}" r="1.6" fill="#888"/><circle cx="${bx + BAR / 2}" cy="${yy + 36}" r="1.6" fill="#888"/>`;
  // sırt yazıları: üstte bugünün tarihi, en altta gün (hepsi yukarıdan aşağıya, beyaz)
  const vt = (id, y, size, extra, txt) => `<text${id ? ` id="${id}"` : ""} x="${bx + BAR / 2}" y="${y}" transform="rotate(90 ${bx + BAR / 2} ${y})" text-anchor="middle" dominant-baseline="central" font-size="${size}" fill="#ffffff" ${extra} pointer-events="none">${txt || ""}</text>`;
  h += vt("barDate", (FR + H * 0.22) / 2 + 6, 16, `font-weight="700" letter-spacing="1.5" font-family="system-ui,Segoe UI,sans-serif" stroke="#000" stroke-opacity=".35" stroke-width=".6"`);
  h += vt("barDay", (H * 0.72 + 44 + H - FR) / 2 + 4, 16, `font-weight="800" letter-spacing="4" font-family="system-ui,Segoe UI,sans-serif" stroke="#000" stroke-opacity=".35" stroke-width=".6"`);

  // kakma motif + isim (sol düz, sağ ters)
  const cy = H / 2;
  const eng = (x, rot) => `<g transform="translate(${x},${cy})${rot ? " rotate(180)" : ""}">${diamond(0, -28, 14, T.dia)}<text x="0" y="-44" text-anchor="middle" font-family="'Dancing Script',cursive" font-weight="700" font-size="32" fill="${T.txt || "#f3d6a0"}" stroke="${T.txtS || "#1c0e05"}" stroke-width="2.4" paint-order="stroke" letter-spacing="1.5">PNR TKN</text></g>`;
  // Sol yarı: PNR TKN, sağ yarı: arkadaşın el çizimi logosu; ikisi de oynayana dönük
  h += eng(xL + HW / 2, false) + logoKakma(xR + HW / 2, cy, 0.9, T);
  // toplama alanları (sağ çerçeve)
  h += `<rect id="offA" x="${W - FRR + 4}" y="${FR}" width="${FRR - 8}" height="${H / 2 - FR - 8}" rx="5" fill="#000" opacity=".28"/>`;
  h += `<rect id="offH" x="${W - FRR + 4}" y="${H / 2 + 8}" width="${FRR - 8}" height="${H / 2 - FR - 8}" rx="5" fill="#000" opacity=".28"/>`;
  h += `<g id="dyn"></g>`;
  // tarih-saat plaketi (tam orta)
  h += `<g transform="translate(${bx + BAR / 2},${cy})" pointer-events="none"><rect x="-${BAR / 2 - 2}" y="-24" width="${BAR - 4}" height="48" rx="7" fill="#170d06" stroke="#c9a066" stroke-width="1.3" opacity=".93"/><text id="clockT" x="0" y="-3" text-anchor="middle" font-size="12" font-weight="800" fill="#fff1d2" textLength="22" lengthAdjust="spacingAndGlyphs" font-family="ui-monospace,Menlo,Consolas,monospace"></text><text id="clockS" x="0" y="15" text-anchor="middle" font-size="14" font-weight="800" fill="#e9c98f" font-family="ui-monospace,Menlo,Consolas,monospace"></text></g>`;
  h += `<g id="drag"></g>`;
  SVG.innerHTML = h;
}

function pul(g, col, x, y, extra) { const u = el("use", { href: `#pul_${col}`, x, y }, g); if (extra) for (const k in extra) u.setAttribute(k, extra[k]); return u; }
function dieSVG(g, x, y, v, s, used, roll, rot) {
  const d = el("g", { transform: `translate(${x},${y})${rot ? ` rotate(${rot.toFixed(1)})` : ""}`, opacity: used ? 0.35 : 1 }, g);
  const inner = el("g", roll ? { class: "rolling" } : {}, d);
  el("rect", { x: -s / 2 + 2, y: -s / 2 + 3, width: s, height: s, rx: s * 0.18, fill: "#000", opacity: 0.35 }, inner);
  el("rect", { x: -s / 2, y: -s / 2, width: s, height: s, rx: s * 0.18, fill: "#fbfbf6", stroke: "#cfcfc4", "stroke-width": 1 }, inner);
  const P = { 1: [[0, 0]], 2: [[1, -1], [-1, 1]], 3: [[1, -1], [0, 0], [-1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v] || [];
  P.forEach(([a, b]) => el("circle", { cx: a * s * 0.27, cy: b * s * 0.27, r: s * 0.1, fill: "#111" }, inner));
}

let rollingFaces = null, rollWho = "h", aiLast = [], openShow = null, diceOffs = null, cock = null;
function render() {
  if (phase === "roll") kaydet("roll"); else if (phase === "human" && turnStart && dice.length === 2) kaydet("human", turnStart);
  const g = $("dyn"); g.innerHTML = "";
  const hc = OPT.col, ac = aiColor();
  const tset = new Set(sel !== null && phase === "human" ? chainsFrom(sel).keys() : []);
  const movable = new Set(phase === "human" ? legalNext().map((s) => s.f) : []);
  // hedef vurguları
  const landings = [];
  for (const t of tset) {
    if (t === 0) { el("rect", { x: W - FRR + 3, y: H / 2 + 7, width: FRR - 6, height: H / 2 - FR - 6, rx: 6, fill: "#3fc283", opacity: 0.7, stroke: "#b8ffd8", "stroke-width": 2 }, g); continue; }
    const { x, top } = ptCol(t);
    const y0 = top ? FR : H - FR, y1 = top ? FR + TRI : H - FR - TRI;
    el("polygon", { points: `${x - PW / 2 + 1},${y0} ${x + PW / 2 - 1},${y0} ${x},${y1}`, fill: "#3fc283", opacity: 0.5, stroke: "#b8ffd8", "stroke-width": 1.5 }, g);
    const own = S.b[t] > 0 ? S.b[t] : 0;
    landings.push([x, stackY(top, Math.min(own, 5), Math.max(own + 1, 1))]);
  }
  // pullar
  for (let i = 1; i <= 24; i++) {
    const n = S.b[i]; if (!n) continue;
    const { x, top } = ptCol(i); const cnt = Math.abs(n), col = n > 0 ? hc : ac;
    for (let k = 0; k < cnt; k++) pul(g, col, x, stackY(top, k, cnt));
    if (cnt > 6) { const y = stackY(top, cnt - 1, cnt); el("text", { x, y: y + 4, "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: n > 0 && COLORS[hc].light ? "#3a2410" : "#fff" }, g).textContent = cnt; }
    if (movable.has(i)) { const y = stackY(top, cnt - 1, cnt); el("circle", { cx: x, cy: y, r: R + 2.5, fill: "none", stroke: i === sel ? "#ffcf6e" : "#e0a24f", "stroke-width": i === sel ? 3.5 : 1.8, opacity: i === sel ? 1 : 0.7 }, g); }
  }
  for (const [x, y] of landings) { el("circle", { cx: x, cy: y, r: R, fill: "#3fc283", "fill-opacity": 0.35, stroke: "#c9ffe2", "stroke-width": 2.5, "stroke-dasharray": "5 3" }, g); }
  // kırık pullar (orta şerit)
  const bx = FR + HW + BAR / 2;
  for (let k = 0; k < S.bar[0]; k++) pul(g, hc, bx, H / 2 + 28 + R + k * (R * 1.1));
  for (let k = 0; k < S.bar[1]; k++) pul(g, ac, bx, H / 2 - 28 - R - k * (R * 1.1));
  if (movable.has(25)) el("circle", { cx: bx, cy: H / 2 + 28 + R + (S.bar[0] - 1) * (R * 1.1), r: R + 2.5, fill: "none", stroke: sel === 25 ? "#ffcf6e" : "#e0a24f", "stroke-width": 3 }, g);
  // toplanan pullar (yan dilimler)
  const ox = W - FRR / 2;
  for (let k = 0; k < S.off[0]; k++) el("rect", { x: ox - 8, y: H - FR - 6 - k * 9 - 7, width: 16, height: 7, rx: 2, fill: COLORS[hc].base, stroke: COLORS[hc].dark, "stroke-width": 0.8 }, g);
  for (let k = 0; k < S.off[1]; k++) el("rect", { x: ox - 8, y: FR + 6 + k * 9, width: 16, height: 7, rx: 2, fill: COLORS[ac].base, stroke: COLORS[ac].dark, "stroke-width": 0.8 }, g);
  // zarlar: benim zarım sağ yarıda, Sadolayn'ınki sol yarıda
  const DS = 46, dyy = H / 2; // zarlar büyük (eskiden 34)
  const pair = (cx, faces, rolling, act, dim, label, up, offs) => {
    if (!faces || !faces.length) return;
    const dbl = faces.length === 2 && faces[0] === faces[1];
    const o = (i) => (offs && offs[i]) || { x: 0, y: 0, r: 0 };
    if (faces.length === 1) { const q = o(0); dieSVG(g, cx + q.x, dyy + q.y, faces[0], DS, false, rolling, q.r); }
    else {
      const u0 = act && !rolling && !dbl && !rem.includes(faces[0]);
      const u1 = act && !rolling && !dbl && !rem.includes(faces[1]);
      const allUsed = act && dbl && rem.length === 0;
      const q0 = o(0), q1 = o(1);
      dieSVG(g, cx - 31 + q0.x, dyy + 2 + q0.y, faces[0], DS, u0 || allUsed || dim, rolling, q0.r);
      dieSVG(g, cx + 31 + q1.x, dyy - 2 + q1.y, faces[1], DS, u1 || allUsed || dim, rolling, q1.r);
      if (act && dbl && !rolling && rem.length) el("text", { x: cx + 76, y: dyy + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: tema().lbl || "#f3d19a" }, g).textContent = `×${rem.length}`;
    }
    if (label && !offs) { // isim, logonun ve desenin üstünde de okunsun diye koyu bir etiket içinde
      const y = up ? dyy - 37 : dyy + 38, w = label.length * 7.6 + 20;
      el("rect", { x: cx - w / 2, y: y - 10, width: w, height: 20, rx: 10, fill: "#170d06", stroke: "#c9a066", "stroke-width": 1, opacity: 0.92 }, g);
      el("text", { x: cx, y: y + 4.5, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "#fff1d2" }, g).textContent = label;
    }
  };
  let lf = null, rf = null, lroll = false, rroll = false, lact = false, ract = false, ldim = false, loffs = null, roffs = null;
  const rolling2 = rollingFaces || (cock && cock.faces);
  if (rolling2) {
    const offs = rollingFaces ? diceOffs : cock.offs, who = rollingFaces ? rollWho : cock.who;
    if (who === "a") { lf = rolling2; lroll = !!rollingFaces; loffs = offs; }
    else if (who === "h") { rf = rolling2; rroll = !!rollingFaces; roffs = offs; lf = aiLast.length ? aiLast : null; ldim = true; }
    else { rf = [rolling2[0]]; lf = [rolling2[1]]; rroll = lroll = !!rollingFaces; roffs = offs && [offs[0]]; loffs = offs && [offs[1]]; }
  } else if (openShow) { rf = [openShow[0]]; lf = [openShow[1]]; }
  else {
    if (phase === "ai" && dice.length) { lf = dice; lact = true; }
    else if (aiLast.length) { lf = aiLast; ldim = phase === "human"; }
    if (phase === "human" && dice.length) { rf = dice; ract = true; }
  }
  pair(xL + HW / 2, lf, lroll, lact, ldim, lf ? "Sadolayn" : "", false, loffs);
  // kırık zar işareti
  if (cock && !rollingFaces) {
    const cx = (cock.who === "a" ? xL : xR) + HW / 2, single = cock.who === "o";
    const base = single ? (cock.k === 0 ? xR + HW / 2 : xL + HW / 2) : cx + (cock.k === 0 ? -23 : 23);
    const q = cock.offs[cock.k], x = base + q.x, y = dyy + q.y;
    el("circle", { cx: x, cy: y, r: DS * 0.95, fill: "none", stroke: "#ff5a3a", "stroke-width": 2.5, "stroke-dasharray": "5 4" }, g);
    el("text", { x, y: y + (q.y > 0 ? 40 : -32), "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: "#ff8a6a", stroke: "#1c0e05", "stroke-width": 3, "paint-order": "stroke" }, g).textContent = "Kırık zar!";
  }
  pair(xR + HW / 2, rf, rroll, ract, false, rf ? ISIM.ben() : "", true, roffs);
  // zar at düğmesi (zarların yerinde)
  const canRoll = (phase === "roll" || phase === "opening") && !rollingFaces;
  if (canRoll) {
    const cx = xR + HW / 2, again = cock && cock.who === "h", txt = again ? "🎲 Yeniden at" : phase === "opening" ? "🎲 Başlangıç zarı" : "🎲 Zar at";
    const w = again || phase === "opening" ? 150 : 118, yy = again ? dyy + (cock.offs[1 - cock.k].y > 0 ? -44 : 44) : dyy;
    const b = el("g", { class: "rollPill", style: "cursor:pointer" }, g);
    el("rect", { x: cx - w / 2, y: yy - 19, width: w, height: 38, rx: 19, fill: "#e0a24f", stroke: "#fff3d6", "stroke-width": 1.5, opacity: 0.96 }, b);
    el("text", { x: cx, y: yy + 6, "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: "#1c0e05" }, b).textContent = txt;
  }
  // tıklama alanları
  for (let i = 1; i <= 24; i++) {
    const { x, top } = ptCol(i);
    el("rect", { x: x - PW / 2, y: top ? FR : H / 2, width: PW, height: H / 2 - FR, fill: "transparent", "data-p": i, style: "cursor:pointer" }, g);
  }
  el("rect", { x: FR + HW, y: H / 2, width: BAR, height: H / 2, fill: "transparent", "data-p": 25, style: "cursor:pointer" }, g);
  el("rect", { x: W - FRR, y: H / 2, width: FRR, height: H / 2, fill: "transparent", "data-p": 0, style: "cursor:pointer" }, g);
  // skor/pip
  const pip = (c) => { let a = c.bar[0] * 25, b = c.bar[1] * 25; for (let i = 1; i <= 24; i++) { if (c.b[i] > 0) a += c.b[i] * i; else if (c.b[i] < 0) b += -c.b[i] * (25 - i); } return [a, b]; };
  const [pa, pb] = pip(S);
  $("pipH").textContent = `kalan ${pa}`; $("pipA").textContent = `kalan ${pb}`; // toplamaya kadar kalan adım
  $("scH").textContent = score[0]; $("scA").textContent = score[1];
  $("target").textContent = `${OPT.n} puan`; $("gameNo").textContent = `${gameNo}. oyun`;
  $("plH").classList.toggle("turn", phase === "human" || phase === "roll");
  $("plA").classList.toggle("turn", phase === "ai");
  $("chipH").style.background = COLORS[hc].base; $("chipA").style.background = COLORS[ac].base;
  $("undoBtn").disabled = !(phase === "human" && played.length);
}
const status = (t) => ($("status").innerHTML = t);

// ---------- Ses (WebAudio ile üretilir, dosya yok) ----------
let SND = true; try { SND = localStorage.getItem("tavlaSnd") !== "0"; } catch (e) {}
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === "suspended") AC.resume(); return AC; }
function noise(t0, dur, freq, q, gain) {
  const a = ac(); if (!a) return; const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start(t0);
}
function tone(t0, f0, f1, dur, type, gain) {
  const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
const sfx = {
  dice() { if (!SND || !ac()) return; const t = AC.currentTime; for (let i = 0; i < 9; i++) { const tt = t + i * 0.045 + Math.random() * 0.02; noise(tt, 0.03, 2600 + Math.random() * 1800, 6, 0.55); tone(tt, 900 + Math.random() * 500, 500, 0.025, "triangle", 0.05); } noise(t + 0.45, 0.05, 1800, 4, 0.5); },
  pul() { if (!SND || !ac()) return; const t = AC.currentTime; tone(t, 210, 120, 0.09, "sine", 0.35); noise(t, 0.04, 1200, 2, 0.45); },
  hit() { if (!SND || !ac()) return; const t = AC.currentTime; tone(t, 160, 90, 0.12, "sine", 0.45); noise(t, 0.05, 900, 2, 0.6); tone(t + 0.07, 988, 988, 0.12, "square", 0.08); tone(t + 0.2, 1319, 1319, 0.18, "square", 0.08); },
  off() { if (!SND || !ac()) return; const t = AC.currentTime; tone(t, 660, 990, 0.12, "triangle", 0.12); },
  win() { if (!SND || !ac()) return; const t = AC.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.13, f, f, 0.22, "triangle", 0.14)); },
  lose() { if (!SND || !ac()) return; const t = AC.currentTime; [392, 330, 262].forEach((f, i) => tone(t + i * 0.18, f, f * 0.98, 0.28, "triangle", 0.12)); },
};
function stepSound(hit, t) { if (hit) sfx.hit(); else if (t === 0) sfx.off(); else sfx.pul(); }
function updSndBtn() { $("sndBtn").textContent = SND ? "🔊" : "🔇"; }
$("sndBtn").onclick = () => { SND = !SND; try { localStorage.setItem("tavlaSnd", SND ? "1" : "0"); } catch (e) {} updSndBtn(); if (SND) { ac(); sfx.pul(); } };
updSndBtn();
// Otomatik zar
let autoT = null;
function autoRoll(ms = 1700) { clearTimeout(autoT); autoT = setTimeout(() => { if (phase === "roll" || phase === "opening") humanRoll(); }, ms); }

// ---------- Kaldığın yerden devam (sayfadan çıkınca oyun kaybolmasın) ----------
const KAYIT = "tavlaKayit";
function kaydet(ph, st) {
  try { localStorage.setItem(KAYIT, JSON.stringify({ ph, S: st || S, dice: ph === "human" ? dice : [], score, gameNo, starter, n: OPT.n, t: Date.now() })); } catch (e) {}
}
function kayitSil() { try { localStorage.removeItem(KAYIT); } catch (e) {} }
function devamEt() {
  let k = null; try { k = JSON.parse(localStorage.getItem(KAYIT) || "null"); } catch (e) {}
  if (!k || !k.S || !k.S.b || Date.now() - (k.t || 0) > 7 * 864e5) return false; // 7 günden eskiyse yeni maç
  OPT.n = k.n || OPT.n; score = k.score || [0, 0]; gameNo = k.gameNo || 1; starter = k.starter || 0;
  dice = []; rem = []; played = []; legal = []; sel = null; aiLast = []; openShow = null; cock = null;
  S = clone(k.S);
  if (k.ph === "over") { newGame(); return true; }
  if (k.ph === "human" && k.dice && k.dice.length === 2) {
    dice = k.dice.slice(); turnStart = clone(S); rem = diceOf(dice[0], dice[1]); legal = genMoves(S, rem, false);
    phase = "human"; if (S.bar[0] > 0) sel = 25;
    render(); status(`Kaldığın yerden devam · Zar: <b>${dice[0]} · ${dice[1]}</b> — pulunu seç`);
    if (!legal.length || !legal[0].seq.length) setTimeout(endHumanTurn, 1300);
    return true;
  }
  if (k.ph === "ai") { phase = "ai"; render(); status("Kaldığın yerden devam — Sadolayn oynuyor"); setTimeout(aiTurn, 900); return true; }
  phase = "roll"; render(); status("Kaldığın yerden devam — sıra sende, zarlara dokun"); return true;
}

// ---------- İnsan hamlesi ----------
function legalNext() {
  const k = played.length; const out = [];
  for (const L of legal) {
    if (L.seq.length <= k) continue;
    let ok = true; for (let i = 0; i < k; i++) { const a = L.seq[i], p = played[i]; if (a.f !== p.f || a.t !== p.t || a.d !== p.d) { ok = false; break; } }
    if (ok) out.push(L.seq[k]);
  }
  return out;
}
// Bir pulun art arda zarlarla gidebileceği tüm yerler (ör. 2-2'de 2, 4, 6, 8 ileri). hedef → adımlar (en kısa)
function chainsFrom(f) {
  const k = played.length, out = new Map();
  for (const L of legal) {
    if (L.seq.length <= k) continue;
    let ok = true; for (let i = 0; i < k; i++) { const a = L.seq[i], q = played[i]; if (a.f !== q.f || a.t !== q.t || a.d !== q.d) { ok = false; break; } }
    if (!ok) continue;
    let cur = f; const st = [];
    for (let i = k; i < L.seq.length; i++) {
      const x = L.seq[i]; if (x.f !== cur) break;
      st.push(x); const pr = out.get(x.t);
      if (!pr || pr.length > st.length) out.set(x.t, st.slice());
      if (x.t === 0) break; cur = x.t;
    }
  }
  return out;
}
let busy = false;
function playChain(steps) {
  busy = true; let i = 0;
  const go = () => {
    const x = steps[i++];
    if (phase !== "human" || !legalNext().some((y) => y.f === x.f && y.t === x.t && y.d === x.d)) { busy = false; render(); return; }
    doHumanStep(x);
    if (i < steps.length && phase === "human") setTimeout(go, 260); else busy = false;
  };
  go();
}
let lastTap = { p: null, t: 0 };
function onTap(p) {
  if (phase !== "human" || busy) return;
  const now = Date.now();
  const nx = legalNext(), isSrc = nx.some((s) => s.f === p);
  // Çift tık: kendi pulunun üstüne iki kez → büyük zarla ileri
  if (isSrc && lastTap.p === p && now - lastTap.t < 450) { lastTap = { p: null, t: 0 }; return onDouble(p); }
  lastTap = { p, t: now };
  if (sel !== null && sel !== p) {
    const ch = chainsFrom(sel).get(p);
    if (ch) { lastTap = { p: null, t: 0 }; playChain(ch); return; }
  }
  // Kendi oynanabilir puluna dokunuldu: seç (zaten seçiliyse seçili kalsın, çift tık için bekle).
  // Böylece o nokta başka bir pulun hedefi olsa bile başka pul yürümez.
  if (isSrc) { if (p !== sel) { sel = p; render(); } return; }
  // Doğrudan hedefe dokunulduysa ve oraya tek bir pul gidebiliyorsa onu oyna
  const toP = nx.filter((s) => s.t === p);
  const froms = [...new Set(toP.map((s) => s.f))];
  if (froms.length === 1) { doHumanStep(toP.sort((a, b) => b.d - a.d)[0]); return; }
  if (sel !== null) { sel = null; render(); return; }
  if (S.bar[0] > 0 && nx.some((s) => s.f === 25)) { sel = 25; render(); }
}
// Pula çift dokunma: önce büyük zarla ileri oyna
function onDouble(p) {
  const nx = legalNext().filter((s) => s.f === p);
  if (!nx.length) return;
  doHumanStep(nx.sort((a, b) => b.d - a.d)[0]);
}
function doHumanStep(s) {
  const hit = s.t >= 1 && S.b[s.t] === -1;
  S = applyStep(S, s.f, s.t); played.push(s); stepSound(hit, s.t);
  const k = rem.indexOf(s.d); if (k >= 0) rem.splice(k, 1);
  sel = null;
  const nx = legalNext();
  if (S.off[0] === 15) return gameOver(0);
  if (!nx.length) { render(); status("Hamle tamam."); setTimeout(endHumanTurn, 350); return; }
  if (S.bar[0] > 0 && nx.every((x) => x.f === 25)) sel = 25;
  else { const fs = [...new Set(nx.map((x) => x.f))]; if (fs.length === 1) sel = fs[0]; }
  render(); status(`Kalan zar: <b>${rem.join(" · ")}</b>`);
}
function undo() {
  if (phase !== "human" || !played.length) return;
  S = clone(turnStart); played = []; rem = diceOf(dice[0], dice[1]); sel = null;
  render(); status(`Zar: <b>${dice[0]} · ${dice[1]}</b> — pulunu seç`);
}
function endHumanTurn() { if (phase !== "human") return; phase = "ai"; kaydet("ai"); render(); setTimeout(aiTurn, 500); }

// ---------- Zar ----------
const rnd = () => 1 + Math.floor(Math.random() * 6);
// Zarlar kendi alanında yuvarlanır; ara ara (yaklaşık 12 atışta bir) biri dışarı çıkar: "kırık zar", yeniden atılır.
let COCK_P = 0.08;
function animateDice(final, cb, who) {
  who = who || rollWho; sfx.dice(); cock = null; rollWho = who;
  const k = Math.random() < COCK_P ? (Math.random() < 0.5 ? 0 : 1) : -1;
  const sg = () => (Math.random() < 0.5 ? -1 : 1);
  const P = [0, 1].map(() => ({ ax: 55 + Math.random() * 35, ay: 22 + Math.random() * 20, ph: Math.random() * 6.28, w: 8 + Math.random() * 5, r0: sg() * (280 + Math.random() * 260), rf: (Math.random() - 0.5) * 18 }));
  // dışarı çıkan zarın gideceği yer: kendi alanının dışı, okların arası
  const T = { x: (k === 0 ? -1 : 1) * (HW / 2 - 34 - Math.random() * 20) - (k === 0 ? -23 : 23) * (who !== "o"), y: sg() * (105 + Math.random() * 30), r: sg() * (28 + Math.random() * 14) };
  if (who === "o") T.x = sg() * (HW / 2 - 40);
  const N = 22; let n = 0; rollSkip = false;
  const t = setInterval(() => {
    n++; if (rollSkip) n = N; const u = n / N, e = Math.pow(1 - u, 1.7);
    rollingFaces = n < N ? [rnd(), rnd()] : final.slice();
    diceOffs = P.map((p, i) => i === k
      ? { x: T.x * Math.pow(u, 0.7) + p.ax * e * 0.4 * Math.cos(p.w * u + p.ph), y: T.y * Math.pow(u, 0.9) + p.ay * e * 0.4 * Math.sin(p.w * u + p.ph), r: p.r0 * e + T.r * u }
      : { x: p.ax * e * Math.cos(p.w * u + p.ph), y: p.ay * e * Math.sin(p.w * u * 1.3 + p.ph), r: p.r0 * e + p.rf * u });
    render();
    if (n >= N) {
      clearInterval(t); rollingFaces = null;
      if (k >= 0) { cock = { who, k, faces: final, offs: diceOffs }; diceOffs = null; onCock(who); return; }
      diceOffs = null; cb(final);
    }
  }, 62);
}
let rollSkip = false;
function onCock(who) {
  if (who === "h") { phase = "roll"; render(); status("🎲 <b>Kırık zar!</b> Bir zar dışarı çıktı — yeniden at"); return; }
  if (who === "o") { phase = "opening"; render(); status("🎲 <b>Kırık zar!</b> Başlangıç zarı yeniden atılıyor…"); autoRoll(1500); return; }
  render(); status("🎲 <b>Kırık zar!</b> Sadolayn yeniden atıyor…"); setTimeout(aiTurn, 1500);
}
function humanRoll() {
  if (phase === "opening") return openingRoll();
  if (phase !== "roll") return;
  clearTimeout(autoT); phase = "rolling"; rollWho = "h";
  animateDice([rnd(), rnd()], ([a, b]) => {
    cock = null; dice = [a, b]; rem = diceOf(a, b); played = []; turnStart = clone(S);
    legal = genMoves(S, rem, false);
    if (!legal.length || !legal[0].seq.length) { phase = "human"; render(); status(`Zar: <b>${a} · ${b}</b> — oynayacak hamle yok`); setTimeout(endHumanTurn, 1300); return; }
    phase = "human"; sel = null;
    if (S.bar[0] > 0) sel = 25;
    render(); status(`Zar: <b>${a} · ${b}</b>${a === b ? " (çift!)" : ""} — pulunu seç`);
  });
}
function openingRoll() {
  clearTimeout(autoT); phase = "rolling"; rollWho = "o"; aiLast = [];
  animateDice([rnd(), rnd()], ([a, b]) => {
    cock = null; dice = []; rem = []; openShow = [a, b];
    if (a === b) { phase = "opening"; render(); status(`${ISIM.ben()} <b>${a}</b> · Sadolayn <b>${b}</b> — berabere, tekrar atılıyor`); autoRoll(1100); return; }
    starter = a > b ? 0 : 1;
    render();
    status(`${ISIM.ben()} <b>${a}</b> · Sadolayn <b>${b}</b> — ${starter === 0 ? "<b>sen başlıyorsun</b>" : "<b>Sadolayn başlıyor</b>"}`);
    setTimeout(() => { dice = []; openShow = null; if (starter === 0) { phase = "roll"; render(); status("Sen başlıyorsun — zarlara dokun ya da bekle"); autoRoll(); } else { phase = "ai"; kaydet("ai"); render(); aiTurn(); } }, 1400);
  });
}

// ---------- Bilgisayar ----------
// Sadolayn şanslıdır: 3 olası atıştan kendi için en iyisini alır (rakip zor olsun diye)
function aiDice() {
  const c = flip(S); let best = null, bv = -1e9;
  for (let i = 0; i < 3; i++) {
    const a = rnd(), b = rnd(), ms = genMoves(c, diceOf(a, b), true);
    let v = ms.length ? -1e9 : -1e6; for (const m of ms) { const e = evalPos(m.c) + (m.c.off[0] === 15 ? 1e5 : 0); if (e > v) v = e; }
    v += (a === b ? 0.5 : 0);
    if (v > bv) { bv = v; best = [a, b]; }
  }
  return best;
}
function aiTurn() {
  if (phase !== "ai") return;
  status("Sadolayn zar atıyor…"); rollWho = "a"; aiLast = [];
  animateDice(aiDice(), ([a, b]) => {
    cock = null;
    dice = [a, b]; rem = diceOf(a, b); render();
    status(`Sadolayn: <b>${a} · ${b}</b> — düşünüyor…`);
    setTimeout(() => {
      const c = flip(S);
      const m = bestMove(c, a, b);
      if (!m || !m.seq.length) { status(`Sadolayn: <b>${a} · ${b}</b> — oynayamadı`); setTimeout(() => { aiLast = dice.slice(); dice = []; rem = []; phase = "roll"; render(); status(`Sadolayn <b>${aiLast.join(" · ")}</b> attı, oynayamadı — sıra sende`); autoRoll(2200); }, 1300); return; }
      const steps = m.seq.slice(); status(`Sadolayn: <b>${a} · ${b}</b> — oynuyor…`);
      const next = () => {
        if (!steps.length) {
          if (S.off[1] === 15) return gameOver(1);
          setTimeout(() => { aiLast = dice.slice(); dice = []; rem = []; phase = "roll"; render(); status(`Sadolayn <b>${aiLast.join(" · ")}</b> oynadı — sıra sende`); autoRoll(2200); }, 500); return;
        }
        const s = steps.shift();
        const fc = flip(S); const aiHit = s.t >= 1 && fc.b[s.t] === -1; const nc = applyStep(fc, s.f, s.t); S = flip(nc); stepSound(aiHit, s.t);
        const k = rem.indexOf(s.d); if (k >= 0) rem.splice(k, 1);
        render();
        if (S.off[1] === 15) return gameOver(1);
        setTimeout(next, 720);
      };
      setTimeout(next, 350);
    }, 1100);
  });
}

// ---------- Oyun / maç ----------
function gameOver(w) {
  phase = "over";
  const loser = 1 - w, mars = (loser === 0 ? S.off[0] : S.off[1]) === 0;
  const pts = mars ? 2 : 1;
  score[w] += pts; render(); (w === 0 ? sfx.win : sfx.lose)();
  const matchOver = score[w] >= OPT.n;
  if (matchOver) kayitSil(); else kaydet("over");
  window.Rapor && Rapor.oyun("tavla", w === 0);
  $("endIco").textContent = w === 0 ? (mars ? "🔥" : "🏆") : (mars ? "😵" : "🎲");
  $("endTitle").textContent = matchOver ? (w === 0 ? "Maçı kazandın!" : "Maçı Sadolayn aldı") : (w === 0 ? (mars ? "Mars ettin!" : "Oyunu kazandın") : (mars ? "Sadolayn mars etti" : "Sadolayn kazandı"));
  $("endText").innerHTML = `${mars ? "Mars: <b>2 puan</b>" : "<b>1 puan</b>"} · Skor ${score[0]} – ${score[1]} (${OPT.n} puanlık maç)`;
  $("endBtn").textContent = matchOver ? "Yeni maç" : "Sonraki oyun";
  $("endBtn").onclick = () => { $("endOv").classList.remove("show"); if (matchOver) openOptions(); else newGame(); };
  setTimeout(() => $("endOv").classList.add("show"), 600);
}
function newGame() {
  S = startPos(); dice = []; rem = []; played = []; legal = []; sel = null; aiLast = []; openShow = null; cock = null;
  gameNo = score[0] + score[1] === 0 ? 1 : gameNo + 1;
  phase = "opening"; render(); status("Başlangıç zarı: büyük atan başlar"); autoRoll(900);
}
function newMatch() { kayitSil(); turnStart = null; score = [0, 0]; gameNo = 0; newGame(); gameNo = 1; render(); }

// ---------- Seçenekler ----------
function openOptions() {
  $("isimler").innerHTML = ISIM.html([["ben", "Sen", "Senin adın"], [null, "Sadolayn", "Rakibin"]]);
  ISIM.bind($("isimler"), () => { $("nmH").textContent = ISIM.ben(); render(); });
  $("segN").querySelectorAll("button").forEach((b) => b.classList.toggle("on", +b.dataset.n === OPT.n));
  $("colors").innerHTML = Object.entries(COLORS).map(([k, c]) => `<button data-c="${k}" class="${k === OPT.col ? "on" : ""}"><svg viewBox="-24 -24 48 48">${""}<use href="#pul_${k}" transform="scale(${22 / R})"/></svg>${c.ad}</button>`).join("");
  desenListesi($("desenler"));
  $("optOv").classList.add("show");
}
// ---------- Tahta deseni ----------
function desenKucuk(k) { // küçük önizleme
  const T = DESEN[k];
  let s = `<svg viewBox="0 0 64 70"><rect width="64" height="70" rx="5" fill="${T.frame[0]}"/>`;
  for (const x0 of [3, 35]) {
    s += `<rect x="${x0}" y="3" width="26" height="64" fill="${T.field[1]}"/>`;
    for (let i = 0; i < 6; i++) {
      const x = x0 + (i * 26) / 6, w = 26 / 6, a = i % 2 ? T.triL[1] : T.triD[1], b = i % 2 ? T.triD[1] : T.triL[1];
      s += `<polygon points="${x + 0.2},3 ${x + w - 0.2},3 ${x + w / 2},25" fill="${a}"/><polygon points="${x + 0.2},67 ${x + w - 0.2},67 ${x + w / 2},45" fill="${b}"/>`;
    }
    if (T.trim) s += `<rect x="${x0 + 1}" y="4" width="24" height="62" fill="none" stroke="${T.trim}" stroke-width=".8"${T.stitch ? ' stroke-dasharray="2 1.3"' : T.dots ? ' stroke-dasharray=".1 2.4" stroke-linecap="round" stroke-width="1.3"' : ""}/>`;
    if (x0 === 35) s += `<path d="${LOGO_D}" transform="translate(${x0 + 13 - 8.8},${35 - 10}) scale(.2)" fill="#ff5fa0" fill-rule="evenodd" stroke="#2f4fd0" stroke-width="3" stroke-linejoin="round"/>`;
    else s += `<text x="${x0 + 13}" y="37.5" text-anchor="middle" font-family="'Dancing Script',cursive" font-weight="700" font-size="7" fill="${T.txt || "#f3d6a0"}" stroke="${T.txtS || "#1c0e05"}" stroke-width=".5" paint-order="stroke">PNR TKN</text>`;
  }
  return s + `<rect x="29" y="0" width="6" height="70" fill="${T.frame[1]}"/></svg>`;
}
function desenListesi(box) {
  box.innerHTML = Object.entries(DESEN).map(([k, T]) => `<button data-d="${k}" class="${k === OPT.desen ? "on" : ""}">${desenKucuk(k)}${T.ad}</button>`).join("");
  box.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    OPT.desen = b.dataset.d;
    try { localStorage.setItem("tavlaOpt", JSON.stringify(OPT)); } catch (er) {}
    document.querySelectorAll(".desenler button").forEach((x) => x.classList.toggle("on", x.dataset.d === OPT.desen));
    drawStatic(); render(); tick();
  };
}
$("desenBtn").onclick = () => { desenListesi($("desenler2")); $("desenOv").classList.add("show"); };
$("desenOk").onclick = () => $("desenOv").classList.remove("show");
$("desenOv").onclick = (e) => { if (e.target === $("desenOv")) $("desenOv").classList.remove("show"); };
$("segN").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; OPT.n = +b.dataset.n; $("segN").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); };
$("colors").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; OPT.col = b.dataset.c; $("colors").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); };
$("goBtn").onclick = () => { ac(); try { localStorage.setItem("tavlaOpt", JSON.stringify(OPT)); } catch (e) {} $("optOv").classList.remove("show"); newMatch(); };
$("newBtn").onclick = () => { if (phase === "idle" || confirm("Yeni maç başlatılsın mı?")) openOptions(); };
document.addEventListener("keydown", (e) => { if ((e.code === "Space" || e.key === "Enter") && !e.target.closest("input,button,select") && !document.querySelector(".ov.show")) { e.preventDefault(); humanRoll(); } });
$("undoBtn").onclick = undo;
// Dokun / sürükle-bırak
function svgPt(e) { const pt = SVG.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(SVG.getScreenCTM().inverse()); }
function pointAt(x, y) {
  if (x >= W - FRR) return y > H / 2 ? 0 : null;
  if (x >= FR + HW && x <= FR + HW + BAR) return 25;
  const top = y < H / 2;
  if (x >= xL && x < xL + HW) { const c = Math.min(5, Math.floor((x - xL) / PW)); return top ? 13 + c : 12 - c; }
  if (x >= xR && x < xR + HW) { const c = Math.min(5, Math.floor((x - xR) / PW)); return top ? 19 + c : 6 - c; }
  return null;
}
let drag = null;
SVG.addEventListener("pointerdown", (e) => {
  const q = svgPt(e);
  if ((phase === "roll" || phase === "opening") && Math.abs(q.y - H / 2) < 95 && (q.x > xR || (phase === "opening" && q.x > xL))) { ac(); humanRoll(); return; }
  if (phase === "rolling" && (rollWho === "h" || rollWho === "o")) { rollSkip = true; return; }
  if (busy) return;
  const p = pointAt(q.x, q.y);
  if (p === null) return;
  drag = { p, x0: q.x, y0: q.y, moved: false, id: e.pointerId };
  if (phase === "human" && legalNext().some((s) => s.f === p)) { try { SVG.setPointerCapture(e.pointerId); } catch (er) {} }
});
SVG.addEventListener("pointermove", (e) => {
  if (!drag || phase !== "human") return;
  const q = svgPt(e);
  if (!drag.moved && Math.hypot(q.x - drag.x0, q.y - drag.y0) > 10 && legalNext().some((s) => s.f === drag.p)) { drag.moved = true; sel = drag.p; render(); }
  if (drag.moved) { const dg = $("drag"); dg.innerHTML = ""; const u = pul(dg, OPT.col, q.x, q.y); u.setAttribute("opacity", "0.9"); el("circle", { cx: q.x, cy: q.y, r: R + 3, fill: "none", stroke: "#fff", "stroke-width": 2, opacity: 0.8 }, dg); }
});
function endDrag(e) {
  if (!drag) return; const d = drag; drag = null; $("drag").innerHTML = "";
  if (!d.moved) { onTap(d.p); return; }
  const q = svgPt(e), t = pointAt(q.x, q.y);
  const ch = t === null ? null : chainsFrom(d.p).get(t);
  if (ch) playChain(ch); else render();
}
SVG.addEventListener("pointerup", endDrag);
// Çift tık: sıra sendeyse zarı hemen at
SVG.addEventListener("dblclick", (e) => { e.preventDefault(); if (phase === "roll" || phase === "opening") { ac(); humanRoll(); } else if (phase === "rolling" && rollWho !== "a") rollSkip = true; });
SVG.addEventListener("pointercancel", () => { drag = null; $("drag").innerHTML = ""; render(); });

drawStatic();
$("nmH").textContent = ISIM.ben();
S = startPos(); render();
const devam = devamEt();
function tick() { const t = $("clockT"); if (!t) return; const d = new Date(), p = (n) => String(n).padStart(2, "0"); t.textContent = `${p(d.getHours())}:${p(d.getMinutes())}`; $("clockS").textContent = p(d.getSeconds()); $("barDate").textContent = `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`; $("barDay").textContent = d.toLocaleDateString("tr-TR", { weekday: "long" }).toLocaleUpperCase("tr-TR"); }
tick(); setInterval(tick, 1000);
if (!devam) openOptions();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { drawStatic(); render(); tick(); });
