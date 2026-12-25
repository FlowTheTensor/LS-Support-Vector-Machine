// =============================================================================
//  ui.js – HTML-Bedienelemente über der Zeichenfläche
// =============================================================================
//  Positionen im logischen 1600×900-Raster (Helfer in basis.js).
//  gruppe[thema] enthält die Elemente, die nur bei diesem Thema sichtbar sind.
// =============================================================================
const gruppe = { strasse: [], stuetz: [], weich: [], kernel: [], rbf: [] };

function regler(von, bis, wert, schritt, x, y, w, beiAenderung) {
  const el = platziere(createSlider(von, bis, wert, schritt), x, y, w);
  el.input(() => beiAenderung(Number(el.value())));
  el.changed(() => el.elt.blur());
  return el;
}

function erstelleUi() {
  erstelleHuelle();
  erstelleBeispielReiter(themaWechseln);
  for (const id of Object.keys(ui.beispiele)) {
    ui.beispiele[id].attribute("title", SZENARIEN[id].untertitel);
  }
  ui.lauf = knopf(1216, 12, 160, "", laufUmschalten, "kopf");
  ui.neu = knopf(1384, 12, 152, "↺ Von vorne (R)", vonVorne, "kopf");

  // --- Breiteste Straße ----------------------------------------------------------
  ui.handWinkel = regler(0, 180, HAND_START.grad, 1, 910, 700, 310, (v) => handSetzen({ grad: v }));
  ui.handC = regler(-30, 30, HAND_START.c, 0.5, 910, 744, 310, (v) => handSetzen({ c: v }));
  ui.suche = knopf(1318, 716, 240, "▶ Breiteste suchen", sucheStarten, "primaer");
  gruppe.strasse.push(platziere(createSpan("Winkel"), 798, 694, 100), platziere(createSpan("Verschiebung"), 798, 738, 110), ui.handWinkel, ui.handC, ui.suche);

  // --- Stützvektoren ---------------------------------------------------------------
  ui.nurStuetzen = knopf(798, 716, 330, "", () => {
    nurStuetzen = !nurStuetzen;
    laeuft = true;
  }, "primaer");
  ui.lagerZurueck = knopf(1140, 716, 270, "Lager zurücksetzen", stuetzVonVorne);
  gruppe.stuetz.push(ui.nurStuetzen, ui.lagerZurueck);

  // --- Ausreißer und C ---------------------------------------------------------------
  ui.c = regler(0, 40, C_MITTE, 1, 846, 708, 444, (v) => {
    laeuft = false;
    cStelle = v;
  });
  gruppe.weich.push(platziere(createSpan("C"), 798, 702, 40), ui.c);

  // --- Dritte Dimension --------------------------------------------------------------
  ui.kernel = KERNEL_SCHRITTE.map((s, i) => {
    const el = knopf(836 + i * 136, 134, 128, `${i + 1} · ${s.name}`, () => kernelZu(i), "kopf");
    gruppe.kernel.push(el);
    return el;
  });
  ui.kernelWeiter = knopf(1392, 134, 168, "Weiter ▶ (→)", einzelSchritt, "primaer");
  gruppe.kernel.push(ui.kernelWeiter);

  // --- Gebogene Grenzen --------------------------------------------------------------
  ui.gamma = regler(0, GAMMA_STUFEN, 0, 1, 830, 718, 390, (v) => {
    laeuft = false;
    gammaStelle = v;
  });
  ui.rbfC = RBF_C.map((c, i) => {
    const el = knopf(830 + i * 98, 756, 90, String(c).replace(".", ","), () => {
      rbfC = i;
    }, "kopf");
    gruppe.rbf.push(el);
    return el;
  });
  ui.pruef = knopf(1318, 736, 240, "", () => {
    pruefTeile = !pruefTeile;
  });
  gruppe.rbf.push(ui.gamma, ui.pruef);
}

function reglerStellen(el, wert) {
  if (Number(el.value()) !== wert) {
    el.value(wert);
  }
}

// wird in jedem Frame aufgerufen
function aktualisiereUi() {
  beschrifte(ui.lauf, laeuft ? "❚❚ Anhalten" : "▶ Abspielen");
  klasse(ui.lauf, "aktiv", !laeuft);
  aktualisiereBeispielReiter(thema, false);
  for (const id of Object.keys(gruppe)) {
    for (const el of gruppe[id]) {
      const soll = id === thema ? "" : "none";
      if (el.elt.style.display !== soll) {
        el.elt.style.display = soll;
      }
    }
  }
  reglerStellen(ui.handWinkel, Math.round(hand.grad));
  reglerStellen(ui.handC, Math.round(begrenzen(hand.c, -30, 30) * 2) / 2);
  reglerStellen(ui.c, Math.round(cStelle));
  reglerStellen(ui.gamma, Math.round(gammaStelle));
  beschrifte(ui.nurStuetzen, nurStuetzen ? "Alle Lager zeigen" : "Nur Stützvektoren behalten");
  ui.kernel.forEach((el, i) => klasse(el, "aktiv", i === kernelS));
  sperre(ui.kernelWeiter, kernelFertig());
  ui.rbfC.forEach((el, i) => klasse(el, "aktiv", i === rbfC));
  beschrifte(ui.pruef, pruefTeile ? "Trainingsteile zeigen" : "Neue Prüfteile zeigen");
}
