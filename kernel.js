// =============================================================================
//  kernel.js – Themen 4 und 5: dritte Dimension und gebogene Grenzen (RBF)
// =============================================================================

// =============================================================================
// Thema 4: Dritte Dimension
// =============================================================================
const KERNEL_SCHRITTE = [
  { name: "Von oben", dauer: 1 },
  { name: "Anheben", dauer: 5 },
  { name: "Ebene", dauer: 3 },
  { name: "Zurück", dauer: 5 },
];
const P_KBILD = { x: 24, y: 84, w: 780, h: 800, titel: "" };
const P_KFOLGE = { x: 820, y: 84, w: 756, h: 100, titel: "Vier Schritte" };
const P_KTEXT = { x: 820, y: 200, w: 756, h: 330, titel: "" };
const P_KTRICK = { x: 820, y: 546, w: 756, h: 338, titel: "Der Kernel-Trick" };
const KERNEL_REICH = 7; // Abweichung −7 … +7 (in 0,01 mm)
const KERNEL_HOCH = 45; // z-Wert ganz oben

let kernelS = 0;
let kernelT = 1;
let kernelEinzeln = true;
let kernelPause = 0;
let kernelDrehung = 0;
const KERNEL_P = PASSUNG.P.reduce((b, p, i) => (PASSUNG.k[i] > 0 && Math.hypot(p[0] - 4, p[1] - 3) < Math.hypot(PASSUNG.P[b][0] - 4, PASSUNG.P[b][1] - 3) ? i : b), PASSUNG.k.indexOf(1));

function kernelVonVorne() {
  kernelS = 0;
  kernelT = 1;
  kernelEinzeln = true;
  kernelPause = 0;
  kernelDrehung = 0;
}

function kernelZu(i) {
  kernelS = i;
  kernelT = i === 0 ? 1 : 0;
  kernelEinzeln = true;
  laeuft = true;
}

function kernelFertig() {
  return kernelS === KERNEL_SCHRITTE.length - 1 && kernelT >= 1;
}

function kernelLogik(dt) {
  if (kernelT < 1) {
    kernelT = Math.min(1, kernelT + dt / KERNEL_SCHRITTE[kernelS].dauer);
    kernelPause = 0;
  } else if (kernelEinzeln || kernelFertig()) {
    laeuft = false;
  } else {
    kernelPause += dt;
    if (kernelPause > 3) {
      kernelS++;
      kernelT = 0;
    }
  }
}

// Kippung 0 = von oben, 1 = schräg von der Seite; Hub 0 = flach, 1 = angehoben
function kernelLage() {
  const teil = (k) => (kernelS > k ? 1 : kernelS === k ? kernelT : 0);
  const auf = weich(begrenzen(teil(1) * 2.2, 0, 1));
  const zu = weich(begrenzen(teil(3) * 1.8 - 0.8, 0, 1));
  return {
    kipp: auf - zu,
    hub: weich(begrenzen(teil(1) * 1.9 - 0.9, 0, 1)),
    ebene: weich(teil(2)),
    kreis: weich(begrenzen(teil(3) * 2.4, 0, 1)),
  };
}

function kernelKamera(l) {
  const r = { x: P_KBILD.x + 30, y: P_KBILD.y + 50, w: P_KBILD.w - 60, h: P_KBILD.h - 120 };
  const neigung = Math.PI / 2 + (0.4 - Math.PI / 2) * l.kipp;
  const k = kamera(r, 0.85 + 0.28 * l.kipp, 0.98, 0.85 * l.kipp, (0.5 + kernelDrehung) * l.kipp, neigung);
  return (x, y, z) => k.zu(x / KERNEL_REICH, y / KERNEL_REICH, (z / KERNEL_HOCH) * 1.7);
}

function kreisLinie(zu, mitte, radius, z) {
  const liste = [];
  for (let i = 0; i < 72; i++) {
    const w = (i / 72) * 2 * Math.PI;
    const x = mitte[0] + radius * Math.cos(w);
    const y = mitte[1] + radius * Math.sin(w);
    liste.push(zu(x, y, z(x, y)));
  }
  return liste;
}

function fuellen(punkte, farbe, alpha) {
  const c = drawingContext;
  c.save();
  c.fillStyle = rgb(farbe, alpha);
  c.beginPath();
  punkte.forEach((p, i) => (i === 0 ? c.moveTo(...p) : c.lineTo(...p)));
  c.closePath();
  c.fill();
  c.restore();
}

function zeichneThemaKernel() {
  const l = kernelLage();
  const zu = kernelKamera(l);
  const g = KERNEL_REICH;
  const { P, k, hoehe, mitte, radius } = PASSUNG;
  P_KBILD.titel = `Schritt ${kernelS + 1}: ${KERNEL_SCHRITTE[kernelS].name}`;
  panel(P_KBILD);
  ausschnitt(P_KBILD.x + 2, P_KBILD.y + KOPF_H + 1, P_KBILD.w - 4, P_KBILD.h - KOPF_H - 50);
  // Boden
  fuellen([zu(-g, -g, 0), zu(g, -g, 0), zu(g, g, 0), zu(-g, g, 0)], FARBE.papier, 1);
  for (let v = -6; v <= 6; v += 2) {
    stroke(...(v === 0 ? FARBE.neutral : FARBE.linie));
    strokeWeight(v === 0 ? 1.6 : 1);
    line(...zu(v, -g, 0), ...zu(v, g, 0));
    line(...zu(-g, v, 0), ...zu(g, v, 0));
    schreibe(zahl(v, 0), ...zu(v, -g - 0.55, 0), 12.5, FARBE.grau, { h: CENTER });
    schreibe(zahl(v, 0), ...zu(g + 0.55, v, 0), 12.5, FARBE.grau, { h: CENTER });
  }
  linienzug([zu(-g, -g, 0), zu(g, -g, 0), zu(g, g, 0), zu(-g, g, 0)], FARBE.linie, 1.4, 1, true);

  // Kreis auf dem Boden: Schnitt der Ebene, senkrecht nach unten übertragen
  if (l.kreis > 0) {
    const boden = kreisLinie(zu, mitte, radius, (x, y) => hoehe(x, y) * (1 - l.kreis));
    fuellen(kreisLinie(zu, mitte, radius, () => 0), FARBE.blau, 0.14 * l.kreis);
    linienzug(boden, FARBE.gruen, 4, 1, true);
  }
  const zWert = (i) => PASSUNG.H[i][2] * l.hub;
  const unten = P.map((_, i) => i).filter((i) => k[i] < 0);
  const oben = P.map((_, i) => i).filter((i) => k[i] > 0);
  const stellen = (liste) => {
    // von hinten nach vorne zeichnen
    const dreh = (0.5 + kernelDrehung) * l.kipp;
    const tiefe = (i) => P[i][0] * Math.sin(dreh) + P[i][1] * Math.cos(dreh);
    for (const i of liste.slice().sort((a, b) => tiefe(b) - tiefe(a))) {
      const fuss = zu(...P[i], 0);
      const kopf = zu(...P[i], zWert(i));
      if (l.hub > 0.02 && l.kipp > 0.05) {
        stroke(...klassenFarbe(k[i]), 90 * l.kipp);
        strokeWeight(1.4);
        line(...fuss, ...kopf);
      }
      if (PASSUNG.m.a[i] > 1e-9 && l.ebene > 0.5) {
        ring(...kopf, 25, FARBE.senf, 3);
      }
      teilZeichen(...kopf, k[i], 7);
    }
  };
  stellen(unten);
  // Ebene zwischen den Klassen
  if (l.ebene > 0 && l.kipp > 0.02) {
    const ab = (1 - l.ebene) * 25;
    const ecke = (x, y) => zu(x, y, hoehe(x, y) + ab);
    const ecken = [ecke(-g, -g), ecke(g, -g), ecke(g, g), ecke(-g, g)];
    fuellen(ecken, FARBE.gruen, 0.24 * l.ebene * l.kipp);
    linienzug(ecken, FARBE.gruen, 2, 0.9 * l.ebene * l.kipp, true);
    if (l.ebene >= 1) {
      linienzug(kreisLinie(zu, mitte, radius, hoehe), FARBE.gruen, 3.5, l.kipp, true);
    }
  }
  stellen(oben);
  // Achsennamen fest im Raum
  marke("Breite x₁", ...zu(0, -g - 1.2 - 1.2 * l.kipp, 0), FARBE.text, CENTER);
  marke("Höhe x₂", ...zu(g + 1.1 + 1.6 * l.kipp, 5 - 4.5 * l.kipp, 0), FARBE.text, CENTER);
  if (l.hub > 0.3 && l.kipp > 0.3) {
    pfeil(...zu(-g, g, 0), ...zu(-g, g, KERNEL_HOCH * 1.05), FARBE.text, 2.5, 12);
    marke("z = x₁² + x₂²", ...zu(-g, g, KERNEL_HOCH * 1.13), FARBE.text, CENTER);
  }
  if (kernelS >= 1) {
    const p = zu(...P[KERNEL_P], zWert(KERNEL_P));
    marke("P", p[0] + 13, p[1] - 14, FARBE.akzent);
  }
  ausschnittEnde();
  legende(48, 858, [[-1, "Passung in Ordnung"], [1, "Ausschuss"], ["ring", "Stützvektor"]]);
  if (l.kipp > 0.05) {
    schreibe("Ziehen dreht das Bild", 784, 858, 13.5, FARBE.grau, { h: RIGHT });
    if (innen(P_KBILD, mausX(), mausY())) {
      cursor("grab");
    }
  }
  panel(P_KFOLGE);
  zeichneKernelText();
  zeichneKernelTrick();
}

function zeichneKernelText() {
  const p = P_KTEXT;
  p.titel = ["Keine Gerade trennt diese Teile", "Jedes Teil bekommt eine dritte Zahl", "Jetzt reicht eine flache Ebene", "Von oben gesehen ist die Grenze ein Kreis"][kernelS];
  panel(p);
  const texte = [
    "Bolzen werden in Breite und Höhe vermessen. Angezeigt ist die Abweichung vom Sollmaß in 0,01\u00a0mm. In Ordnung ist ein Teil, wenn beide Abweichungen klein sind. Die guten Teile liegen also in der Mitte, der Ausschuss rundherum. Egal wie man eine Gerade legt: Auf beiden Seiten bleibt Ausschuss.",
    "Die dritte Zahl z ist der quadrierte Abstand vom Sollmaß. Teile in der Mitte bleiben unten, Teile weit außen wandern nach oben. An x₁ und x₂ ändert sich nichts, die Teile werden nur angehoben.",
    "Die SVM macht dasselbe wie vorher, nur in drei Dimensionen: Sie legt eine Ebene mit möglichst großem Abstand zwischen beide Klassen. Alles unter der Ebene ist in Ordnung, alles darüber ist Ausschuss.",
    "Dort, wo die Ebene die Schüssel aus Punkten schneidet, liegt die Grenze. Senkrecht nach unten übertragen wird daraus ein Kreis. In zwei Dimensionen ist die Grenze gebogen, in drei Dimensionen war sie gerade.",
  ];
  let y = schreibeAbsatz(texte[kernelS], p.x + 20, p.y + 48, p.w - 40, 16.5, FARBE.text) + 24;
  const [x1, x2] = PASSUNG.P[KERNEL_P].map((v) => Math.round(v * 10) / 10);
  const zP = x1 * x1 + x2 * x2;
  const zeile = (s, f) => {
    schreibe(s, p.x + 20, y, 16, f || FARBE.text, { mono: true, fett: !!f });
    y += 28;
  };
  if (kernelS === 1) {
    zeile(`P = (${zahl(x1, 1)} | ${zahl(x2, 1)})`, FARBE.akzent);
    zeile(`z = ${klammer(zahl(x1, 1))}² + ${klammer(zahl(x2, 1))}² = ${zahl(zP, 1)}`);
  } else if (kernelS === 2) {
    const h = PASSUNG.hoehe(x1, x2);
    zeile(`Höhe der Ebene bei P: ${zahl(h, 1)}`, FARBE.gruen);
    zeile(`P liegt bei z = ${zahl(zP, 1)}, also darüber: Ausschuss`, FARBE.akzent);
  } else if (kernelS === 3) {
    zeile(`Radius des Kreises: ${zahl(PASSUNG.radius, 2)}  (0,01 mm)`, FARBE.gruen);
    zeile("Teile im Kreis sind in Ordnung.");
  }
}

function zeichneKernelTrick() {
  const p = P_KTRICK;
  panel(p);
  const x = p.x + 20;
  let y = schreibeAbsatz("Beim Lernen braucht die SVM von zwei Teilen a und b immer nur ihr Skalarprodukt. Der Kernel rechnet es direkt aus den alten Zahlen aus. Man muss die Punkte also gar nicht wirklich anheben.", x, p.y + 48, p.w - 40, 16.5, FARBE.text) + 22;
  const mono = { mono: true };
  schreibe("angehoben:  a₁·b₁ + a₂·b₂ + a₃·b₃", x, y, 15, FARBE.text, mono);
  schreibe("            mit a₃ = a₁² + a₂²  und  b₃ = b₁² + b₂²", x, y + 24, 15, FARBE.grau, mono);
  schreibe("Kernel:     k(a, b) = a·b + |a|²·|b|²", x, y + 54, 15, FARBE.gruen, { mono: true, fett: true });
  y += 82;
  schreibeAbsatz("Beides ergibt dieselbe Zahl. Der RBF-Kernel im nächsten Thema geht noch weiter: Er entspricht unendlich vielen Dimensionen, und trotzdem ist nur eine kurze Formel zu rechnen.", x, y, p.w - 40, 16.5, FARBE.text);
}

// =============================================================================
// Thema 5: Gebogene Grenzen (RBF-Kernel)
// =============================================================================
const P_GBILD = { x: 24, y: 84, w: 740, h: 800, titel: "Prozessfenster beim Spritzguss" };
const P_GSTAND = { x: 780, y: 84, w: 796, h: 252, titel: "" };
const P_GKURVE = { x: 780, y: 352, w: 796, h: 300, titel: "Treffer je nach γ" };
const P_GWAHL = { x: 780, y: 668, w: 796, h: 216, titel: "Einstellen" };
const R_GKURVE = { x: 846, y: 422, w: 704, h: 164 };
const GAMMA_STUFEN = 42; // γ = 10^(−2,7 + Stelle/10), etwa 0,002 bis 32
const RBF_C = [0.1, 1, 10, 100];
const RASTER = 96;

let gammaStelle = 0;
let rbfC = 2; // Stelle in RBF_C
let pruefTeile = false;
const rbfSpeicher = {}; // schon berechnete Modelle
let rbfBild = null;

function rbfVonVorne() {
  gammaStelle = 0;
  rbfC = 2;
  pruefTeile = false;
}

function gammaWert(i) {
  return Math.pow(10, -2.7 + i / 10);
}

function rbfModell(i, c) {
  const id = `${i}|${c}`;
  if (!rbfSpeicher[id]) {
    const m = svmRbf(PROZESS.P, PROZESS.k, RBF_C[c], gammaWert(i));
    rbfSpeicher[id] = {
      ...m,
      training: trefferquote(m.f, PROZESS.P, PROZESS.k),
      pruefung: trefferquote(m.f, PROZESS_TEST.P, PROZESS_TEST.k),
    };
  }
  return rbfSpeicher[id];
}

function rbfLogik(dt) {
  gammaStelle = Math.min(GAMMA_STUFEN, gammaStelle + dt * 3);
  if (gammaStelle >= GAMMA_STUFEN) {
    laeuft = false;
  }
}

// Linienstücke, auf denen das Raster den Wert annimmt (Marching Squares)
function hoehenlinie(G, n, wert) {
  const stuecke = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const e = [[j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1]];
      const v = e.map(([x, y]) => G[y][x] - wert);
      const s = [];
      for (let q = 0; q < 4; q++) {
        const r = (q + 1) % 4;
        if (v[q] >= 0 !== v[r] >= 0) {
          const t = v[q] / (v[q] - v[r]);
          s.push([e[q][0] + (e[r][0] - e[q][0]) * t, e[q][1] + (e[r][1] - e[q][1]) * t]);
        }
      }
      for (let q = 0; q + 1 < s.length; q += 2) {
        stuecke.push([s[q], s[q + 1]]);
      }
    }
  }
  return stuecke;
}

function rbfFlaeche(i, c) {
  const id = `${i}|${c}|${dunkelModus}`;
  if (rbfBild && rbfBild.id === id) {
    return rbfBild;
  }
  const f = rbfModell(i, c).f;
  const n = RASTER;
  const G = [];
  for (let y = 0; y <= n; y++) {
    const zeile = [];
    for (let x = 0; x <= n; x++) {
      zeile.push(f([(100 * x) / n, (100 * y) / n]));
    }
    G.push(zeile);
  }
  const bild = document.createElement("canvas");
  bild.width = n + 1;
  bild.height = n + 1;
  const ctx = bild.getContext("2d");
  const d = ctx.createImageData(n + 1, n + 1);
  for (let y = 0; y <= n; y++) {
    for (let x = 0; x <= n; x++) {
      const v = G[n - y][x];
      const farbe = v >= 0 ? FARBE.akzent : FARBE.blau;
      const o = 4 * (y * (n + 1) + x);
      d.data[o] = farbe[0];
      d.data[o + 1] = farbe[1];
      d.data[o + 2] = farbe[2];
      d.data[o + 3] = 14 + 56 * Math.min(1, Math.abs(v));
    }
  }
  ctx.putImageData(d, 0, 0);
  rbfBild = { id, bild, linien: [-1, 0, 1].map((w) => hoehenlinie(G, n, w)) };
  return rbfBild;
}

function zeichneThemaRbf() {
  const i = Math.round(gammaStelle);
  const m = rbfModell(i, rbfC);
  const r = R_EBENE;
  panel(P_GBILD);
  zeichneMessAchsen(r, PROZESS.x, PROZESS.y);
  const e = messEbene();
  const b = rbfFlaeche(i, rbfC);
  ausschnitt(r.x, r.y, r.w, r.h);
  const px = r.w / RASTER;
  drawingContext.drawImage(b.bild, r.x - px / 2, r.y - px / 2, r.w + px, r.h + px);
  b.linien.forEach((stuecke, q) => {
    if (q !== 1 && gammaWert(i) > 3) {
      return; // bei so kleinen Inseln stören die Ränder nur
    }
    const c = drawingContext;
    c.save();
    c.strokeStyle = rgb(FARBE.text, q === 1 ? 1 : 0.55);
    c.lineWidth = q === 1 ? 4 : 1.5;
    c.lineCap = "round";
    c.beginPath();
    for (const [p, z] of stuecke) {
      c.moveTo(...e.zu((100 * p[0]) / RASTER, (100 * p[1]) / RASTER));
      c.lineTo(...e.zu((100 * z[0]) / RASTER, (100 * z[1]) / RASTER));
    }
    c.stroke();
    c.restore();
  });
  const daten = pruefTeile ? PROZESS_TEST : PROZESS;
  daten.P.forEach((p, j) => {
    const [x, y] = e.zu(...p);
    if (!pruefTeile && m.a[j] > 0) {
      ring(x, y, 23, FARBE.senf, 2.5);
    }
    teilZeichen(x, y, daten.k[j], 6.5);
    if ((m.f(p) >= 0 ? 1 : -1) !== daten.k[j]) {
      stroke(...FARBE.text);
      strokeWeight(2.5);
      line(x - 9, y - 9, x + 9, y + 9);
      line(x - 9, y + 9, x + 9, y - 9);
    }
  });
  ausschnittEnde();
  const teile = [[-1, "in Ordnung"], [1, "Ausschuss"]];
  if (!pruefTeile) {
    teile.push(["ring", "Stützvektor"]);
  }
  legende(48, 850, teile);
  schreibe("×  falsch eingeordnet", 580, 850, 13.5, FARBE.grau);

  zeichneRbfStand(m, i);
  zeichneGammaKurve();
  panel(P_GWAHL);
  schreibe("γ", 798, 724, 18, FARBE.text, { fett: true });
  schreibe(gammaText(i), 1240, 724, 17, FARBE.text, { mono: true, fett: true });
  schreibe("C", 798, 770, 16, FARBE.text, { fett: true });
  schreibeAbsatz("Für die Praxis zählt die Prüfkurve: Gesucht ist das γ, bei dem auch unbekannte Teile richtig erkannt werden.", 798, 810, 760, 15, FARBE.text);
}

function gammaText(i) {
  const g = gammaWert(i);
  return g < 0.0095 ? zahl(g, 4) : g < 0.095 ? zahl(g, 3) : g < 9.5 ? zahl(g, 2) : zahl(g, 1);
}

function zeichneRbfStand(m, i) {
  const p = P_GSTAND;
  const g = gammaWert(i);
  const klein = g < 0.03;
  const gross = g > 0.9;
  p.titel = klein ? "Kleines γ: Jeder Punkt wirkt weit, die Grenze ist fast glatt" : gross ? "Großes γ: Jeder Punkt wirkt nur ganz nah" : "Mittleres γ: Die Grenze folgt dem Prozessfenster";
  panel(p);
  schreibe("k(a, b) = e^(−γ · |a − b|²)", p.x + 20, p.y + 60, 17, FARBE.text, { mono: true, fett: true });
  const t = klein
    ? "Der Kernel misst, wie ähnlich sich zwei Teile sind. Bei kleinem γ gelten auch weit entfernte Teile als ähnlich. Die Grenze kann sich kaum biegen."
    : gross
      ? "Um einzelne Teile entstehen eigene Inseln. Die Trainingsteile sitzen fast perfekt, aber neue Teile werden schlechter erkannt. Das ist Überanpassung (Overfitting): auswendig gelernt statt verstanden."
      : "Untypische Teile bleiben als Fehler stehen, der große Zusammenhang stimmt. So sollte eine Grenze aussehen, die auch bei neuen Teilen funktioniert.";
  schreibeAbsatz(t, p.x + 20, p.y + 84, p.w - 40, 15, FARBE.text);
  const werte = [
    ["Trainingsteile richtig", prozent(m.training, 0), FARBE.senf],
    ["neue Prüfteile richtig", prozent(m.pruefung, 0), FARBE.gruen],
    ["Stützvektoren", `${m.anzahl} von ${PROZESS.P.length}`, FARBE.text],
  ];
  werte.forEach(([name, wert, farbe], j) => {
    schreibe(name, p.x + 20 + j * 250, p.y + 188, 13.5, FARBE.grau);
    schreibe(wert, p.x + 20 + j * 250, p.y + 218, 23, farbe, { mono: true, fett: true });
  });
}

function zeichneGammaKurve() {
  const r = R_GKURVE;
  panel(P_GKURVE);
  feld(r);
  const e = ebene(r, [0, GAMMA_STUFEN], [0.5, 1.02]);
  for (const v of [0.6, 0.7, 0.8, 0.9, 1]) {
    stroke(...FARBE.linie);
    strokeWeight(1);
    line(...e.zu(0, v), ...e.zu(GAMMA_STUFEN, v));
    schreibe(prozent(v, 0), r.x - 8, e.zu(0, v)[1], 12, FARBE.grau, { h: RIGHT });
  }
  for (const g of [0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10, 30]) {
    const x = e.zu((Math.log10(g) + 2.7) * 10, 0)[0];
    stroke(...FARBE.linie);
    line(x, r.y, x, r.y + r.h);
    schreibe(String(g).replace(".", ","), x, r.y + r.h + 15, 12.5, FARBE.grau, { h: CENTER });
  }
  const bis = Math.round(gammaStelle);
  const alle = [];
  for (let i = 0; i <= GAMMA_STUFEN; i++) {
    alle.push(rbfModell(i, rbfC));
  }
  linienzug(alle.map((m, i) => e.zu(i, m.training)), FARBE.senf, 3.5, 1);
  linienzug(alle.map((m, i) => e.zu(i, m.pruefung)), FARBE.gruen, 3.5, 1);
  const x = e.zu(bis, 0)[0];
  stroke(...FARBE.text);
  strokeWeight(2);
  line(x, r.y, x, r.y + r.h);
  punkt(x, e.zu(0, alle[bis].training)[1], 13, FARBE.senf);
  punkt(x, e.zu(0, alle[bis].pruefung)[1], 13, FARBE.gruen);
  schreibe("Trainingsteile", r.x, r.y - 18, 13.5, FARBE.senf, { fett: true });
  schreibe("neue Prüfteile", r.x + 130, r.y - 18, 13.5, FARBE.gruen, { fett: true });
  schreibe("γ (logarithmisch)", r.x + r.w / 2, r.y + r.h + 36, 13.5, FARBE.text, { h: CENTER, fett: true });
}
