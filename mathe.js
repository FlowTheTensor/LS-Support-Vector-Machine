// =============================================================================
//  mathe.js – Messdaten und Support Vector Machine (ohne p5)
// =============================================================================
//  Klassen: y = −1 (in Ordnung) und y = +1 (defekt bzw. Ausschuss).
//  Entscheidung: f(x) = w·x + b, positiv → defekt, negativ → in Ordnung.
//  Merkmale stehen in Prozent des Messbereichs (0 … 100). Im Lösungsverfahren
//  werden sie durch 10 geteilt, damit C und γ handliche Zahlen sind.
//  Alle Messwerte sind simuliert.
// =============================================================================

const MERKMALE = {
  schwing: { name: "Schwingstärke", einheit: "mm/s", min: 0, max: 10, stellen: 0 },
  temp: { name: "Lagertemperatur", einheit: "°C", min: 20, max: 70, stellen: 0 },
  masse: { name: "Massetemperatur", einheit: "°C", min: 180, max: 260, stellen: 0 },
  druck: { name: "Nachdruck", einheit: "bar", min: 200, max: 800, stellen: 0 },
};

function messwert(m, prozentWert) {
  return m.min + ((m.max - m.min) * prozentWert) / 100;
}

function skalar(a, b) {
  return a.reduce((s, v, i) => s + v * b[i], 0);
}

function richtung(grad) {
  return [Math.cos((grad * Math.PI) / 180), Math.sin((grad * Math.PI) / 180)];
}

// -----------------------------------------------------------------------------
// Lösungsverfahren: SMO (Sequential Minimal Optimization)
// -----------------------------------------------------------------------------
//  Jeder Punkt bekommt ein Gewicht α zwischen 0 und C. Es werden immer zwei
//  Gewichte gemeinsam verbessert, bis alle Bedingungen erfüllt sind.
//  K = Kernel-Matrix, y = ±1. Punkte mit α > 0 sind die Stützvektoren.
function smo(K, y, C) {
  const n = y.length;
  const a = new Array(n).fill(0);
  const G = new Array(n).fill(-1);
  let hoch = 0;
  let tief = 0;
  let runden = 0;
  for (; runden < 50000; runden++) {
    let i = -1;
    let j = -1;
    hoch = -Infinity;
    tief = Infinity;
    for (let t = 0; t < n; t++) {
      const g = -y[t] * G[t];
      if ((y[t] > 0 ? a[t] < C : a[t] > 0) && g > hoch) {
        hoch = g;
        i = t;
      }
      if ((y[t] > 0 ? a[t] > 0 : a[t] < C) && g < tief) {
        tief = g;
        j = t;
      }
    }
    if (i < 0 || j < 0 || hoch - tief < 1e-5) {
      break;
    }
    // Schritt d entlang y_i·α_i + , y_j·α_j − ; danach auf 0 … C begrenzen
    let d = (hoch - tief) / Math.max(1e-12, K[i][i] + K[j][j] - 2 * K[i][j]);
    d = Math.min(d, y[i] > 0 ? C - a[i] : a[i], y[j] > 0 ? a[j] : C - a[j]);
    a[i] += y[i] * d;
    a[j] -= y[j] * d;
    for (const t of [i, j]) {
      if (a[t] < C * 1e-12) {
        a[t] = 0;
      } else if (a[t] > C * (1 - 1e-12)) {
        a[t] = C;
      }
    }
    for (let t = 0; t < n; t++) {
      G[t] += y[t] * d * (K[t][i] - K[t][j]);
    }
  }
  return { a, b: (hoch + tief) / 2, runden };
}

// lineare SVM: liefert w und b für Prozentwerte
function svmLinear(P, y, C) {
  const u = P.map((p) => p.map((v) => v / 10));
  const { a, b, runden } = smo(u.map((p) => u.map((q) => skalar(p, q))), y, C);
  const w = P[0].map((_, j) => u.reduce((s, p, i) => s + a[i] * y[i] * p[j], 0) / 10);
  const f = (p) => skalar(w, p) + b;
  return { a, w, b, f, breite: 2 / Math.hypot(...w), runden };
}

// Schlupf ξ: wie weit ein Punkt auf der falschen Seite seines Straßenrands liegt
function schlupf(modell, P, y) {
  return P.map((p, i) => Math.max(0, 1 - y[i] * modell.f(p)));
}

function rbf(p, q, gamma) {
  return Math.exp((-gamma * ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)) / 100);
}

function svmRbf(P, y, C, gamma) {
  const { a, b, runden } = smo(P.map((p) => P.map((q) => rbf(p, q, gamma))), y, C);
  const s = [];
  a.forEach((v, i) => {
    if (v > 0) {
      s.push([P[i], v * y[i]]);
    }
  });
  const f = (p) => s.reduce((summe, [q, g]) => summe + g * rbf(p, q, gamma), b);
  return { a, b, f, anzahl: s.length, runden };
}

function trefferquote(f, P, y) {
  return P.filter((p, i) => (f(p) >= 0 ? 1 : -1) === y[i]).length / P.length;
}

// -----------------------------------------------------------------------------
// Breiteste Straße von Hand: alles rein geometrisch
// -----------------------------------------------------------------------------
//  Die Gerade hat die Richtung „grad“. n steht senkrecht darauf, c ist die
//  Verschiebung gegenüber der Bildmitte (50 | 50).
function normale(grad) {
  return richtung(grad + 90);
}

function lagen(P, grad) {
  const n = normale(grad);
  return P.map((p) => n[0] * (p[0] - 50) + n[1] * (p[1] - 50));
}

// größte mögliche Straße bei diesem Winkel und die passende Verschiebung
function besteStrasseBei(P, y, grad) {
  const s = lagen(P, grad);
  const teil = (k) => s.filter((_, i) => y[i] === k);
  const [m, p] = [teil(-1), teil(1)];
  const [m0, m1, p0, p1] = [Math.min(...m), Math.max(...m), Math.min(...p), Math.max(...p)];
  if (p0 > m1) {
    return { breite: p0 - m1, c: (p0 + m1) / 2 };
  }
  if (m0 > p1) {
    return { breite: m0 - p1, c: (m0 + p1) / 2 };
  }
  // nicht trennbar: Mitte zwischen den Schwerpunkten
  const mittel = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  return { breite: 0, c: (mittel(m) + mittel(p)) / 2 };
}

// Breite der Straße um eine beliebige Gerade; falsch = Punkte auf der falschen Seite
function strasseVonHand(P, y, grad, c) {
  const d = lagen(P, grad).map((s) => s - c);
  const falschPlus = d.map((v, i) => v * y[i] <= 0);
  const falschMinus = d.map((v, i) => v * y[i] >= 0);
  const zahl1 = falschPlus.filter(Boolean).length;
  const zahl2 = falschMinus.filter(Boolean).length;
  const falsch = zahl1 <= zahl2 ? falschPlus : falschMinus;
  const anzahl = Math.min(zahl1, zahl2);
  const naechster = Math.min(...d.map(Math.abs));
  return { falsch, anzahl, breite: anzahl === 0 ? 2 * naechster : 0, abstand: d };
}

// -----------------------------------------------------------------------------
// Messdaten (fester Startwert: bei jedem Start gleich)
// -----------------------------------------------------------------------------
const LAGER = {
  x: MERKMALE.schwing,
  y: MERKMALE.temp,
  // in Prozent des Messbereichs, zuerst 14 Lager in Ordnung, dann 14 defekte
  P: [
    [29, 34], [25, 46], [36, 32], [21, 20], [45, 35], [34, 26], [40, 22], [34, 40], [22, 32], [15, 45], [24, 55], [53, 31], [31, 54], [24, 38],
    [74, 87], [70, 55], [69, 91], [83, 81], [71, 66], [54, 80], [61, 59], [65, 65], [81, 57], [90, 60], [72, 76], [77, 47], [67, 81], [58, 88],
  ],
  k: [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
};

// breiteste Straße als Funktion des Winkels (halbe Grad)
const WINKEL_KURVE = [];
for (let i = 0; i <= 360; i++) {
  WINKEL_KURVE.push(besteStrasseBei(LAGER.P, LAGER.k, i / 2));
}
const BESTER_WINKEL = (() => {
  let von = WINKEL_KURVE.reduce((b, e, i) => (e.breite > WINKEL_KURVE[b].breite ? i : b), 0) / 2;
  let schritt = 0.25;
  while (schritt > 1e-6) {
    for (const v of [von - schritt, von + schritt]) {
      if (besteStrasseBei(LAGER.P, LAGER.k, v).breite > besteStrasseBei(LAGER.P, LAGER.k, von).breite) {
        von = v;
      }
    }
    schritt /= 2;
  }
  return von;
})();
const BESTE_STRASSE = besteStrasseBei(LAGER.P, LAGER.k, BESTER_WINKEL);

// dieselben Lager, dazu ein auffälliges Teil, das in Ordnung war
const AUSREISSER = {
  x: LAGER.x,
  y: LAGER.y,
  P: LAGER.P.concat([[57, 52]]),
  k: LAGER.k.concat([-1]),
};
const C_STUFEN = [];
for (let i = 0; i <= 40; i++) {
  const C = Math.pow(10, -2 + i / 10);
  const m = svmLinear(AUSREISSER.P, AUSREISSER.k, C);
  const xi = schlupf(m, AUSREISSER.P, AUSREISSER.k);
  C_STUFEN.push({
    C,
    m,
    xi,
    summe: xi.reduce((a, b) => a + b, 0),
    drin: xi.filter((v) => v > 1e-3).length,
    falsch: xi.filter((v) => v > 1).length,
    stuetzen: m.a.filter((v) => v > 0).length,
  });
}

// Passung: Abweichung vom Sollmaß in Breite und Höhe (in 0,01 mm)
const PASSUNG = (() => {
  const rnd = zufallsGenerator(3303);
  const P = [];
  const y = [];
  while (P.length < 26) {
    const r = 2.7 * Math.sqrt(rnd());
    const w = rnd() * 2 * Math.PI;
    P.push([r * Math.cos(w), r * Math.sin(w)]);
    y.push(-1);
  }
  while (P.length < 60) {
    const r = 4.3 + 2.2 * rnd();
    const w = rnd() * 2 * Math.PI;
    P.push([r * Math.cos(w), r * Math.sin(w)]);
    y.push(1);
  }
  // angehoben: dritte Zahl z = x₁² + x₂², auf 0 … 10 verkleinert für den Löser
  const H = P.map((p) => [p[0], p[1], p[0] * p[0] + p[1] * p[1]]);
  const m = svmLinear(H, y, 1e4);
  // Ebene w₁x₁ + w₂x₂ + w₃z + b = 0 mit z = x₁² + x₂² ergibt einen Kreis
  const [w1, w2, w3] = m.w;
  const mitte = [-w1 / (2 * w3), -w2 / (2 * w3)];
  const radius = Math.sqrt(mitte[0] ** 2 + mitte[1] ** 2 - m.b / w3);
  const hoehe = (x1, x2, f) => ((f || 0) - m.b - w1 * x1 - w2 * x2) / w3;
  const radiusBei = (f) => Math.sqrt(mitte[0] ** 2 + mitte[1] ** 2 - (m.b - f) / w3);
  return { P, k: y, H, m, mitte, radius, hoehe, radiusBei };
})();

// Spritzguss: gebogenes Prozessfenster, einige Teile sind untypisch
function prozessDaten(startwert, n) {
  const rnd = zufallsGenerator(startwert);
  const P = [];
  const y = [];
  while (P.length < n) {
    const p = [4 + 92 * rnd(), 4 + 92 * rnd()];
    const mitte = 74 - 0.012 * (p[0] - 12) * (p[0] - 12) * 0.95;
    const abstand = Math.abs(p[1] - mitte) / (1 + 0.012 * Math.abs(p[0] - 12));
    const gut = abstand < 14.5 && p[0] > 12 && p[0] < 88;
    if (Math.abs(abstand - 14.5) < 2) {
      continue; // etwas Platz an der Grenze
    }
    let k = gut ? -1 : 1;
    if (rnd() < 0.06) {
      k = -k;
    }
    // beide Klassen etwa gleich oft
    if (y.filter((v) => v === k).length >= n / 2 || P.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 3.5)) {
      continue;
    }
    P.push(p);
    y.push(k);
  }
  return { x: MERKMALE.masse, y: MERKMALE.druck, P, k: y };
}
const PROZESS = prozessDaten(5501, 80);
const PROZESS_TEST = prozessDaten(8802, 120);
