// =============================================================================
//  strasse.js – Themen 1 bis 3: breiteste Straße, Stützvektoren, Ausreißer und C
// =============================================================================
const R_EBENE = { x: 100, y: 136, w: 640, h: 640 };

function klassenFarbe(k) {
  return k > 0 ? FARBE.akzent : FARBE.blau;
}

// Teil als Zeichen: in Ordnung = Kreis, defekt = Dreieck (auch ohne Farbe lesbar)
function teilZeichen(x, y, k, r, deckung) {
  stroke(...FARBE.flaeche);
  strokeWeight(1.5);
  fill(...klassenFarbe(k), deckung === undefined ? 255 : deckung);
  if (k > 0) {
    triangle(x, y - r * 1.2, x + r * 1.08, y + r * 0.75, x - r * 1.08, y + r * 0.75);
  } else {
    circle(x, y, r * 2);
  }
}

function ring(x, y, d, farbe, dicke) {
  noFill();
  stroke(...farbe);
  strokeWeight(dicke || 3);
  circle(x, y, d);
}

function neuesTeilZeichen(x, y) {
  punkt(x, y, 24, FARBE.senf);
  schreibe("?", x, y + 1, 15, [255, 255, 255], { h: CENTER, fett: true });
}

function zeichneMessAchsen(r, mx, my) {
  feld(r);
  for (let i = 0; i <= 5; i++) {
    const x = r.x + (r.w * i) / 5;
    const y = r.y + r.h - (r.h * i) / 5;
    stroke(...FARBE.linie);
    strokeWeight(1);
    line(x, r.y, x, r.y + r.h);
    line(r.x, y, r.x + r.w, y);
    schreibe(zahl(messwert(mx, i * 20), mx.stellen), x, r.y + r.h + 16, 13, FARBE.grau, { h: CENTER });
    schreibe(zahl(messwert(my, i * 20), my.stellen), r.x - 10, y, 13, FARBE.grau, { h: RIGHT });
  }
  schreibe(`${mx.name} in ${mx.einheit}`, r.x + r.w / 2, r.y + r.h + 42, 14, FARBE.text, { h: CENTER, fett: true });
  achsenText(`${my.name} in ${my.einheit}`, r, 58);
}

function messEbene() {
  return ebene(R_EBENE, [0, 100], [0, 100]);
}

// Zeichenerklärung unter dem Bild: [Art, Text] nacheinander
function legende(x, y, teile) {
  for (const [art, s] of teile) {
    if (art === "ring") {
      ring(x + 8, y, 18, FARBE.senf, 3);
    } else if (art === "neu") {
      neuesTeilZeichen(x + 8, y);
    } else {
      teilZeichen(x + 8, y, art, 6.5);
    }
    schreibe(s, x + 22, y, 13.5, FARBE.grau);
    x += 44 + textWidth(s);
  }
}

// Gerade w·x + b = wert als zwei weit entfernte Punkte
function geradenPunkte(w, b, wert) {
  const q = w[0] * w[0] + w[1] * w[1];
  const t = (wert - b - w[0] * 50 - w[1] * 50) / q;
  const p = [50 + w[0] * t, 50 + w[1] * t];
  const l = 300 / Math.sqrt(q);
  return [
    [p[0] - w[1] * l, p[1] + w[0] * l],
    [p[0] + w[1] * l, p[1] - w[0] * l],
  ];
}

// Straße: beide Seiten eingefärbt, Fahrbahn hell, Ränder gestrichelt, Trennlinie in der Mitte
function zeichneStrasse(e, w, b, opt) {
  const o = opt || {};
  const flaeche = (von, bis, farbe, alpha) => {
    const c = drawingContext;
    const [a1, a2] = geradenPunkte(w, b, von).map((p) => e.zu(...p));
    const [b1, b2] = geradenPunkte(w, b, bis).map((p) => e.zu(...p));
    c.save();
    c.fillStyle = rgb(farbe, alpha);
    c.beginPath();
    c.moveTo(...a1);
    c.lineTo(...a2);
    c.lineTo(...b2);
    c.lineTo(...b1);
    c.fill();
    c.restore();
  };
  if (!o.nurLinien) {
    const weit = 400 * Math.hypot(...w);
    flaeche(1, weit, FARBE.akzent, 0.1);
    flaeche(-1, -weit, FARBE.blau, 0.1);
    flaeche(-1, 1, FARBE.senf, 0.2);
  }
  const farbe = o.farbe || FARBE.text;
  gestrichelt(true);
  stroke(...farbe);
  strokeWeight(o.nurLinien ? 1.4 : 2);
  for (const v of [-1, 1]) {
    const [p, q] = geradenPunkte(w, b, v).map((z) => e.zu(...z));
    line(...p, ...q);
  }
  gestrichelt(o.nurLinien);
  strokeWeight(o.nurLinien ? 1.4 : 4);
  const [p, q] = geradenPunkte(w, b, 0).map((z) => e.zu(...z));
  line(...p, ...q);
  gestrichelt(false);
}

// Doppelpfeil quer über die Straße mit der Breite als Zahl
function breitenPfeil(e, w, b, breite, wo) {
  const l = Math.hypot(...w);
  const u = [w[0] / l, w[1] / l];
  const t = -(b + w[0] * 50 + w[1] * 50) / l;
  const m = [50 + u[0] * t - u[1] * wo, 50 + u[1] * t + u[0] * wo];
  const enden = [-1, 1].map((v) => e.zu(m[0] + (u[0] * v * breite) / 2, m[1] + (u[1] * v * breite) / 2));
  const mitte = e.zu(...m);
  if (breite > 3) {
    pfeil(...mitte, ...enden[0], FARBE.gruen, 3, 11);
    pfeil(...mitte, ...enden[1], FARBE.gruen, 3, 11);
  }
  marke(zahl(breite, 1), mitte[0], mitte[1], FARBE.gruen, CENTER);
}

// =============================================================================
// Thema 1: Breiteste Straße
// =============================================================================
const P_SBILD = { x: 24, y: 84, w: 740, h: 800, titel: "28 Kugellager aus der Prüfung" };
const P_SBREIT = { x: 780, y: 84, w: 796, h: 212, titel: "Wie breit ist deine Straße?" };
const P_SKURVE = { x: 780, y: 312, w: 796, h: 322, titel: "Breiteste Straße, die bei einem Winkel möglich ist" };
const P_SWAHL = { x: 780, y: 650, w: 796, h: 234, titel: "Gerade einstellen" };
const R_SKURVE = { x: 846, y: 366, w: 704, h: 206 };
const HAND_START = { grad: 112, c: 1.5 };

let hand = { ...HAND_START };
let handRekord = 0;
let handBesucht = new Array(181).fill(false);
let suchT = 0; // 0 … 1 alle Winkel, 1 … 2 zurück zum besten

function strasseVonVorne() {
  hand = { ...HAND_START };
  handRekord = 0;
  handBesucht.fill(false);
  handBesucht[hand.grad] = true;
  suchT = 0;
  merkeRekord();
}

function merkeRekord() {
  handRekord = Math.max(handRekord, strasseVonHand(LAGER.P, LAGER.k, hand.grad, hand.c).breite);
}

function handSetzen(neu) {
  laeuft = false;
  suchT = 0;
  const alt = Math.round(hand.grad);
  Object.assign(hand, neu);
  const jetzt = Math.round(hand.grad);
  for (let i = Math.min(alt, jetzt); i <= Math.max(alt, jetzt); i++) {
    handBesucht[i] = true;
  }
  merkeRekord();
}

function sucheStarten() {
  suchT = 0;
  handBesucht.fill(false);
  laeuft = true;
}

function strasseLogik(dt) {
  suchT += dt / (suchT < 1 ? 9 : 2);
  if (suchT < 1) {
    hand.grad = 180 * suchT;
    for (let i = 0; i <= Math.round(hand.grad); i++) {
      handBesucht[i] = true;
    }
  } else {
    handBesucht.fill(true);
    hand.grad = 180 + (BESTER_WINKEL - 180) * weich(Math.min(1, suchT - 1));
    if (suchT >= 2) {
      suchT = 2;
      hand.grad = BESTER_WINKEL;
      laeuft = false;
    }
  }
  hand.c = besteStrasseBei(LAGER.P, LAGER.k, hand.grad).c;
  merkeRekord();
}

function handModell() {
  const h = strasseVonHand(LAGER.P, LAGER.k, hand.grad, hand.c);
  const n = normale(hand.grad);
  const halb = Math.max(h.breite / 2, 0.001);
  const w = n.map((v) => v / halb);
  return { h, w, b: -(hand.c / halb) - w[0] * 50 - w[1] * 50 };
}

function zeichneThemaStrasse() {
  const { h, w, b } = handModell();
  panel(P_SBILD);
  zeichneMessAchsen(R_EBENE, LAGER.x, LAGER.y);
  const e = messEbene();
  ausschnitt(R_EBENE.x, R_EBENE.y, R_EBENE.w, R_EBENE.h);
  if (h.breite > 0) {
    // Seite mit den defekten Lagern rot färben, egal wie herum die Normale zeigt
    const v = skalar(w, LAGER.P[LAGER.k.indexOf(1)]) + b > 0 ? 1 : -1;
    zeichneStrasse(e, w.map((q) => q * v), b * v);
  } else {
    const [p, q] = geradenPunkte(w, b, 0).map((z) => e.zu(...z));
    stroke(...FARBE.text);
    strokeWeight(4);
    line(...p, ...q);
  }
  LAGER.P.forEach((p, i) => {
    const [x, y] = e.zu(...p);
    if (h.anzahl > 0 && h.falsch[i]) {
      ring(x, y, 28, FARBE.neutral, 2.5);
    } else if (h.breite > 0 && Math.abs(Math.abs(h.abstand[i]) - h.breite / 2) < 0.25) {
      ring(x, y, 28, FARBE.senf, 3.5);
    }
    teilZeichen(x, y, LAGER.k[i], 7.5);
  });
  if (h.breite > 0) {
    breitenPfeil(e, w, b, h.breite, -22);
  }
  ausschnittEnde();
  legende(48, 850, [[-1, "in Ordnung"], [1, "defekt"], ["ring", "berührt den Straßenrand"]]);
  if (innen(R_EBENE, mausX(), mausY())) {
    cursor("grab");
  }

  zeichneStrassenBreite(h);
  zeichneWinkelKurve(h);
  panel(P_SWAHL);
  schreibe(`${zahl(hand.grad, 0)}°`, 1240, 706, 16, FARBE.text, { mono: true, fett: true });
  schreibe(zahl(hand.c, 1), 1240, 750, 16, FARBE.text, { mono: true, fett: true });
  let t = "Erst selbst probieren: Winkel und Verschiebung so einstellen, dass die Straße möglichst breit wird. Die Gerade lässt sich auch im Bild ziehen.";
  if (suchT >= 2) {
    t = "Gefunden. Drei Punkte liegen genau am Straßenrand, das sind die Stützvektoren. Breiter geht es bei keinem Winkel. Genau diese Gerade nimmt die SVM.";
  } else if (laeuft) {
    t = "Bei jedem Winkel wird die Straße so breit wie möglich gemacht. Das Ergebnis steht in der Kurve darüber.";
  }
  schreibeAbsatz(t, 798, 796, 760, 15, FARBE.text);
}

function zeichneStrassenBreite(h) {
  const p = P_SBREIT;
  panel(p);
  const x = p.x + 20;
  const w = p.w - 150;
  const max = BESTE_STRASSE.breite * 1.05;
  const balken = (y, wert, farbe, name) => {
    schreibe(name, x, y - 18, 14, FARBE.grau);
    noStroke();
    fill(...FARBE.flaeche2);
    rect(x, y - 6, w, 22, 5);
    fill(...farbe);
    rect(x, y - 6, (w * wert) / max, 22, 5);
    schreibe(zahl(wert, 1), x + w + 20, y + 5, 19, FARBE.text, { mono: true, fett: true });
  };
  balken(p.y + 74, h.breite, FARBE.gruen, "jetzt (in Prozentpunkten des Messbereichs)");
  balken(p.y + 128, handRekord, FARBE.senf, "deine bisher breiteste");
  let t = "Je breiter die Straße, desto sicherer bleibt ein leicht anderes Lager auf der richtigen Seite.";
  if (h.anzahl > 0) {
    t = `Keine Straße möglich: ${h.anzahl === 1 ? "Ein Lager liegt" : h.anzahl + " Lager liegen"} auf der falschen Seite der Geraden (grau umrandet).`;
  }
  schreibe(t, x, p.y + 184, 14.5, h.anzahl > 0 ? FARBE.akzent : FARBE.text);
}

function zeichneWinkelKurve(h) {
  const r = R_SKURVE;
  panel(P_SKURVE);
  const e = ebene(r, [0, 180], [0, 30]);
  feld(r);
  for (let g = 0; g <= 180; g += 30) {
    stroke(...FARBE.linie);
    strokeWeight(1);
    line(...e.zu(g, 0), ...e.zu(g, 30));
    schreibe(`${g}°`, e.zu(g, 0)[0], r.y + r.h + 15, 12.5, FARBE.grau, { h: CENTER });
  }
  for (const v of [0, 10, 20, 30]) {
    stroke(...FARBE.linie);
    line(...e.zu(0, v), ...e.zu(180, v));
    schreibe(v, r.x - 8, e.zu(0, v)[1], 12.5, FARBE.grau, { h: RIGHT });
  }
  let stueck = [];
  for (let i = 0; i <= 360; i++) {
    if (handBesucht[Math.round(i / 2)]) {
      stueck.push(e.zu(i / 2, WINKEL_KURVE[i].breite));
    }
    if (!handBesucht[Math.round(i / 2)] || i === 360) {
      if (stueck.length > 1) {
        linienzug(stueck, FARBE.senf, 3.5, 1);
      }
      stueck = [];
    }
  }
  if (suchT >= 1) {
    marke(`breiteste Straße: ${zahl(BESTE_STRASSE.breite, 1)} bei ${zahl(BESTER_WINKEL, 0)}°`, e.zu(BESTER_WINKEL, 0)[0] - 26, e.zu(0, 27.4)[1], FARBE.senf, RIGHT);
  }
  punkt(...e.zu(hand.grad, h.breite), 16, FARBE.gruen);
  schreibe("Winkel der Geraden", r.x + r.w / 2, r.y + r.h + 36, 13.5, FARBE.text, { h: CENTER, fett: true });
  achsenText("Breite", r, 38);
  schreibe("grün: deine Straße", r.x + 12, r.y + 18, 13, FARBE.gruen, { fett: true });
}

// =============================================================================
// Thema 2: Stützvektoren
// =============================================================================
const P_VBILD = { x: 24, y: 84, w: 740, h: 800, titel: "Lager verschieben: Bewegt sich die Straße?" };
const P_VMELD = { x: 780, y: 84, w: 796, h: 170, titel: "Wer hält die Straße fest?" };
const P_VFORMEL = { x: 780, y: 270, w: 796, h: 380, titel: "So entscheidet die SVM bei einem neuen Lager" };
const P_VWAHL = { x: 780, y: 666, w: 796, h: 218, titel: "Ausprobieren" };
const NEU_START = [40, 61];

let lagerP = LAGER.P.map((p) => p.slice()); // verschiebbare Kopie
let lagerModell = svmLinear(lagerP, LAGER.k, 1e5);
let lagerVorher = null; // Straße vor dem Ziehen
let lagerGezogen = -1;
let lagerMeldung = null; // {bewegt, punkt}
let nurStuetzen = false;
let ausblendT = 0;
let neuesLager = NEU_START.slice();

function stuetzVonVorne() {
  lagerP = LAGER.P.map((p) => p.slice());
  lagerModell = svmLinear(lagerP, LAGER.k, 1e5);
  lagerVorher = null;
  lagerGezogen = -1;
  lagerMeldung = null;
  nurStuetzen = false;
  ausblendT = 0;
  neuesLager = NEU_START.slice();
}

function lagerTrennbar(m) {
  return trefferquote(m.f, lagerP, LAGER.k) === 1 && Math.max(...schlupf(m, lagerP, LAGER.k)) < 0.02;
}

function istStuetze(i) {
  return lagerModell.a[i] > 1e-6;
}

function lagerZiehenStart(mx, my) {
  const e = messEbene();
  const nah = (p, d) => Math.hypot(e.zu(...p)[0] - mx, e.zu(...p)[1] - my) < d;
  if (nah(neuesLager, 17)) {
    return "neu";
  }
  lagerGezogen = lagerP.findIndex((p, i) => nah(p, 14) && (!nurStuetzen || istStuetze(i)));
  if (lagerGezogen >= 0) {
    lagerVorher = lagerModell;
    lagerMeldung = null;
    return "lager";
  }
  return null;
}

function lagerZiehen(p) {
  const alt = lagerP[lagerGezogen];
  lagerP[lagerGezogen] = p.map((v) => begrenzen(v, 1, 99));
  const m = svmLinear(lagerP, LAGER.k, 1e5);
  if (!lagerTrennbar(m)) {
    // hier gäbe es keine Straße mehr: Punkt bleibt stehen
    lagerP[lagerGezogen] = alt;
    lagerMeldung = { art: "ende" };
    return;
  }
  lagerModell = m;
  const bewegt = Math.hypot(...m.w.map((v, j) => v - lagerVorher.w[j])) * 100 + Math.abs(m.b - lagerVorher.b) > 0.02;
  lagerMeldung = { art: bewegt ? "bewegt" : "fest" };
}

function zeichneThemaStuetz() {
  panel(P_VBILD);
  zeichneMessAchsen(R_EBENE, LAGER.x, LAGER.y);
  const e = messEbene();
  const m = lagerModell;
  ausschnitt(R_EBENE.x, R_EBENE.y, R_EBENE.w, R_EBENE.h);
  zeichneStrasse(e, m.w, m.b);
  if (lagerVorher && lagerMeldung && lagerMeldung.art !== "fest") {
    zeichneStrasse(e, lagerVorher.w, lagerVorher.b, { nurLinien: true, farbe: FARBE.neutral });
  }
  lagerP.forEach((p, i) => {
    const [x, y] = e.zu(...p);
    const s = istStuetze(i);
    if (s) {
      ring(x, y, 30, FARBE.senf, 4);
    }
    const deckung = s ? 255 : 255 * (1 - 0.88 * ausblendT);
    teilZeichen(x, y, LAGER.k[i], 7.5, deckung);
  });
  breitenPfeil(e, m.w, m.b, m.breite, -30);
  neuesTeilZeichen(...e.zu(...neuesLager));
  ausschnittEnde();
  legende(48, 850, [[-1, "in Ordnung"], [1, "defekt"], ["ring", "Stützvektor"], ["neu", "neues Lager, zum Ziehen"]]);
  if (innen(R_EBENE, mausX(), mausY())) {
    cursor("grab");
  }

  const p = P_VMELD;
  panel(p);
  const n = m.a.filter((v) => v > 1e-6).length;
  let kopf = `${n} von ${lagerP.length} Lagern sind Stützvektoren`;
  let t = "Ziehe zuerst ein Lager ohne Ring. Danach eines mit Ring. Was passiert mit der Straße?";
  let farbe = FARBE.text;
  if (lagerMeldung && lagerMeldung.art === "fest") {
    kopf = "Die Straße bleibt, wo sie ist";
    t = "Dieses Lager liegt neben der Straße und hat keinen Einfluss. Erst wenn es den Rand berührt, wird es selbst zum Stützvektor.";
    farbe = FARBE.gruen;
  } else if (lagerMeldung && lagerMeldung.art === "bewegt") {
    kopf = "Die Straße hat sich verändert";
    t = "Grau gestrichelt ist die Straße von vorher. Ein Punkt am Straßenrand verschiebt oder dreht sie.";
    farbe = FARBE.senf;
  } else if (lagerMeldung) {
    kopf = "Hier geht es nicht weiter";
    t = "Läge das Lager noch weiter drüben, könnte keine Gerade mehr alle trennen. Was dann hilft, zeigt das nächste Thema.";
    farbe = FARBE.akzent;
  }
  schreibe(kopf, p.x + 20, p.y + 64, 21, farbe, { titel: true, fett: true });
  schreibeAbsatz(t, p.x + 20, p.y + 92, p.w - 40, 15, FARBE.text);
  zeichneLagerFormel(m);

  panel(P_VWAHL);
  schreibeAbsatz(
    nurStuetzen
      ? "Die Straße hat sich nicht bewegt. Zum Speichern des fertigen Modells genügen deshalb die Stützvektoren, alle anderen Trainingsdaten kann man weglassen."
      : "Was bleibt von der Straße übrig, wenn man alle Lager weglässt, die keine Stützvektoren sind?",
    798, 772, 760, 15, FARBE.text
  );
}

function klammer(s) {
  return s.startsWith("−") ? `(${s})` : s;
}

function zeichneLagerFormel(m) {
  const p = P_VFORMEL;
  panel(p);
  const x = p.x + 20;
  const [x1, x2] = neuesLager;
  const f = m.f(neuesLager);
  const mono = { mono: true };
  schreibe(`x₁ = Schwingstärke = ${zahl(messwert(LAGER.x, x1), 1)} ${LAGER.x.einheit} = ${zahl(x1, 0)} % des Messbereichs`, x, p.y + 62, 15, FARBE.senf, mono);
  schreibe(`x₂ = Temperatur    = ${zahl(messwert(LAGER.y, x2), 1)} ${LAGER.y.einheit} = ${zahl(x2, 0)} % des Messbereichs`, x, p.y + 88, 15, FARBE.senf, mono);
  schreibe("f(x) = w₁·x₁ + w₂·x₂ + b", x, p.y + 130, 16, FARBE.text, { mono: true, fett: true });
  const t = [x1, x2].map((v) => zahl(v, 0));
  schreibe(`     = ${klammer(zahl(m.w[0], 4))}·${t[0]} + ${klammer(zahl(m.w[1], 4))}·${t[1]} + ${klammer(zahl(m.b, 2))}`, x, p.y + 158, 16, FARBE.text, mono);
  const wert = m.w[0] * Math.round(x1) + m.w[1] * Math.round(x2) + m.b;
  schreibe(`     = ${zahl(wert, 2)}`, x, p.y + 186, 16, FARBE.text, { mono: true, fett: true });

  // Zahlenstrahl für f(x)
  const r = { x: x + 10, y: p.y + 216, w: p.w - 60, h: 44 };
  const zu = (v) => r.x + ((begrenzen(v, -4, 4) + 4) / 8) * r.w;
  noStroke();
  fill(...FARBE.blau, 40);
  rect(r.x, r.y, zu(-1) - r.x, r.h);
  fill(...FARBE.senf, 60);
  rect(zu(-1), r.y, zu(1) - zu(-1), r.h);
  fill(...FARBE.akzent, 40);
  rect(zu(1), r.y, r.x + r.w - zu(1), r.h);
  for (const v of [-1, 0, 1]) {
    stroke(...FARBE.text);
    strokeWeight(v === 0 ? 3 : 1.5);
    line(zu(v), r.y, zu(v), r.y + r.h);
    schreibe(zahl(v, 0), zu(v), r.y + r.h + 14, 13, FARBE.grau, { mono: true, h: CENTER });
  }
  schreibe("in Ordnung", (r.x + zu(-1)) / 2, r.y + r.h + 14, 13.5, FARBE.blau, { h: CENTER, fett: true });
  schreibe("defekt", (r.x + r.w + zu(1)) / 2, r.y + r.h + 14, 13.5, FARBE.akzent, { h: CENTER, fett: true });
  neuesTeilZeichen(zu(wert), r.y + r.h / 2);
  const k = f >= 0 ? 1 : -1;
  const sicher = Math.abs(f) < 1 ? " Es liegt aber auf der Straße, also nah an der Grenze." : "";
  schreibe(`f(x) ist ${k > 0 ? "positiv: defekt." : "negativ: in Ordnung."}${sicher}`, x, p.y + 308, 16, klassenFarbe(k), { fett: true });
  schreibe(`Breite der Straße = 2 / |w| = 2 / √(w₁² + w₂²) = ${zahl(m.breite, 1)}`, x, p.y + 344, 15, FARBE.grau, mono);
}

// =============================================================================
// Thema 3: Ausreißer und C
// =============================================================================
const P_CBILD = { x: 24, y: 84, w: 740, h: 800, titel: "Ein auffälliges Lager, das in Ordnung ist" };
const P_CSTAND = { x: 780, y: 84, w: 796, h: 232, titel: "" };
const P_CKURVE = { x: 780, y: 332, w: 796, h: 312, titel: "Straßenbreite und Fehler je nach C" };
const P_CWAHL = { x: 780, y: 660, w: 796, h: 224, titel: "C einstellen" };
const R_CKURVE = { x: 846, y: 408, w: 646, h: 174 };
const C_MITTE = 20;

let cStelle = C_MITTE; // 0 … 40, C = 10^(−2 + Stelle/10)

function weichVonVorne() {
  cStelle = C_MITTE;
}

function weichLogik(dt) {
  cStelle = Math.min(40, cStelle + dt * 4);
  if (cStelle >= 40) {
    laeuft = false;
  }
}

// Werte zwischen zwei Stufen mischen, damit die Bewegung weich ist
function cModell() {
  const i = Math.floor(cStelle);
  const t = cStelle - i;
  const a = C_STUFEN[i];
  const b = C_STUFEN[Math.min(40, i + 1)];
  const mitte = (u, v) => u + (v - u) * t;
  return {
    s: C_STUFEN[Math.round(cStelle)],
    w: a.m.w.map((v, j) => mitte(v, b.m.w[j])),
    b: mitte(a.m.b, b.m.b),
    C: Math.pow(10, -2 + cStelle / 10),
  };
}

function cText(C) {
  return C < 0.095 ? zahl(C, 3) : C < 9.5 ? zahl(C, 2) : zahl(C, 0);
}

function zeichneThemaWeich() {
  const d = cModell();
  const f = (p) => skalar(d.w, p) + d.b;
  const breite = 2 / Math.hypot(...d.w);
  panel(P_CBILD);
  zeichneMessAchsen(R_EBENE, AUSREISSER.x, AUSREISSER.y);
  const e = messEbene();
  ausschnitt(R_EBENE.x, R_EBENE.y, R_EBENE.w, R_EBENE.h);
  zeichneStrasse(e, d.w, d.b);
  const l2 = d.w[0] ** 2 + d.w[1] ** 2;
  AUSREISSER.P.forEach((p, i) => {
    const xi = 1 - AUSREISSER.k[i] * f(p);
    if (xi > 0.02) {
      // Strecke bis zum eigenen Straßenrand: der Schlupf ξ
      const z = p.map((v, j) => v + (AUSREISSER.k[i] * xi * d.w[j]) / l2);
      stroke(...klassenFarbe(AUSREISSER.k[i]));
      strokeWeight(2.5);
      line(...e.zu(...p), ...e.zu(...z));
    }
  });
  AUSREISSER.P.forEach((p, i) => {
    const [x, y] = e.zu(...p);
    if (AUSREISSER.k[i] * f(p) < 1.01) {
      ring(x, y, 28, FARBE.senf, 3);
    }
    teilZeichen(x, y, AUSREISSER.k[i], 7.5);
  });
  const a = e.zu(...AUSREISSER.P[AUSREISSER.P.length - 1]);
  marke("Ausreißer", a[0] + 20, a[1] + 26, FARBE.blau);
  breitenPfeil(e, d.w, d.b, breite, -34);
  ausschnittEnde();
  legende(48, 850, [[-1, "in Ordnung"], [1, "defekt"], ["ring", "auf der Straße oder am Rand"]]);
  schreibe("Strich: Fehler ξ", 640, 850, 13.5, FARBE.grau);

  zeichneCStand(d, breite);
  zeichneCKurve();
  panel(P_CWAHL);
  schreibe("0,01", 846, 742, 13, FARBE.grau);
  schreibe("100", 1290, 742, 13, FARBE.grau, { h: RIGHT });
  schreibe(`C = ${cText(d.C)}`, 1330, 714, 20, FARBE.text, { mono: true, fett: true });
  schreibeAbsatz("Bei neuen Lagern ist meist ein mittleres C am besten: Ein einzelner Messfehler soll die Grenze nicht verschieben. Welches C passt, probiert man mit Prüfdaten aus.", 798, 776, 760, 15, FARBE.text);
}

function zeichneCStand(d, breite) {
  const p = P_CSTAND;
  const klein = d.C < 0.25;
  const gross = d.C > 1.4;
  p.titel = klein ? "Kleines C: Fehler sind billig" : gross ? "Großes C: Fehler sind teuer" : "Mittleres C: ein Kompromiss";
  panel(p);
  schreibe("Minimiert wird   ½·|w|²  +  C · Summe aller ξ", p.x + 20, p.y + 62, 17, FARBE.text, { mono: true, fett: true });
  schreibe("breite Straße", p.x + 192, p.y + 88, 13.5, FARBE.gruen, { fett: true });
  schreibe("wenig Fehler", p.x + 356, p.y + 88, 13.5, FARBE.senf, { fett: true });
  const t = klein
    ? "Die Straße wird breit. Dafür dürfen mehrere Lager auf der Straße liegen, der Ausreißer sogar auf der falschen Seite."
    : gross
      ? "Die Straße muss um jeden Preis zwischen alle Lager passen. Ein einziger Ausreißer macht sie sehr schmal."
      : "Der Ausreißer wird als Fehler hingenommen. Die Straße verläuft fast so, als gäbe es ihn nicht.";
  schreibeAbsatz(t, p.x + 20, p.y + 112, p.w - 40, 15, FARBE.text);
  const werte = [
    ["Breite", zahl(breite, 1), FARBE.gruen],
    ["Summe ξ", zahl(d.s.summe, 2), FARBE.senf],
    ["auf der Straße", String(d.s.drin), FARBE.text],
    ["falsche Seite", String(d.s.falsch), FARBE.akzent],
  ];
  werte.forEach(([name, wert, farbe], i) => {
    schreibe(name, p.x + 20 + i * 190, p.y + 176, 13.5, FARBE.grau);
    schreibe(wert, p.x + 20 + i * 190, p.y + 204, 22, farbe, { mono: true, fett: true });
  });
}

function zeichneCKurve() {
  const r = R_CKURVE;
  panel(P_CKURVE);
  feld(r);
  const breite = ebene(r, [0, 40], [0, 65]);
  const fehler = ebene(r, [0, 40], [0, 7.8]);
  for (let i = 0; i <= 4; i++) {
    stroke(...FARBE.linie);
    strokeWeight(1);
    line(...breite.zu(i * 10, 0), ...breite.zu(i * 10, 65));
    schreibe(["0,01", "0,1", "1", "10", "100"][i], breite.zu(i * 10, 0)[0], r.y + r.h + 15, 12.5, FARBE.grau, { h: CENTER });
  }
  for (const v of [0, 20, 40, 60]) {
    schreibe(v, r.x - 8, breite.zu(0, v)[1], 12.5, FARBE.gruen, { h: RIGHT });
  }
  for (const v of [0, 2, 4, 6]) {
    schreibe(v, r.x + r.w + 8, fehler.zu(0, v)[1], 12.5, FARBE.senf);
  }
  linienzug(C_STUFEN.map((s, i) => breite.zu(i, s.m.breite)), FARBE.gruen, 3.5, 1);
  linienzug(C_STUFEN.map((s, i) => fehler.zu(i, s.summe)), FARBE.senf, 3.5, 1);
  const x = breite.zu(cStelle, 0)[0];
  stroke(...FARBE.text);
  strokeWeight(2);
  line(x, r.y, x, r.y + r.h);
  const s = C_STUFEN[Math.round(cStelle)];
  punkt(x, breite.zu(0, s.m.breite)[1], 13, FARBE.gruen);
  punkt(x, fehler.zu(0, s.summe)[1], 13, FARBE.senf);
  schreibe("Breite der Straße", r.x, r.y - 18, 13.5, FARBE.gruen, { fett: true });
  schreibe("Summe der Fehler ξ", r.x + r.w, r.y - 18, 13.5, FARBE.senf, { fett: true, h: RIGHT });
  schreibe("C (logarithmisch)", r.x + r.w / 2, r.y + r.h + 36, 13.5, FARBE.text, { h: CENTER, fett: true });
}
