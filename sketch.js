// =============================================================================
//  Support Vector Machine (SVM) · die breiteste Straße zwischen zwei Klassen
// =============================================================================
//  Dateien
//    basis.js       gemeinsame Grundlage (Layout, Farben, Kopfzeile, UI-Helfer)
//    themen.js      die fünf Themen der Leiste
//    mathe.js       Messdaten und Lösungsverfahren (ohne p5)
//    bausteine.js   Texte, Pfeile, Achsen, Kamera
//    strasse.js     Themen 1 bis 3: Straße, Stützvektoren, Ausreißer und C
//    kernel.js      Themen 4 und 5: dritte Dimension, gebogene Grenzen
//    ui.js          Knöpfe und Regler
//    sketch.js      Ablauf, Maus und Tastatur (diese Datei)
//
//  Bedienung
//    Leertaste abspielen / anhalten     R  von vorne     →  ein Schritt
//    Maus      Gerade ziehen, Lager verschieben, 3D-Bild drehen
//
//  Farben: in Ordnung blau (Kreis), defekt rot (Dreieck), Straße und Ringe senf
// =============================================================================

const APP_TITEL = "Support Vector Machine (SVM)";

let thema = "strasse";
let laeuft = false; // jede Bewegung wird bewusst gestartet
let zieht = null;

function setup() {
  ladeSchriften();
  const [cw, ch] = zeichenflaeche();
  cnv = createCanvas(cw, ch);
  S = width / W;
  erstelleUi();
  cnv.parent(huelle);
  layoutUi();
  vonVorne();
}

function nachFehler() {
  laeuft = false;
}

function draw() {
  try {
    aktualisiereViolett();
    if (laeuft) {
      THEMA_LOGIK[thema](Math.min(0.05, deltaTime / 1000));
    }
    zeichneRahmen(() => {
      zeichneStatusZeile(STATUS[thema]);
      cursor(ARROW);
      THEMA_ZEICHNEN[thema]();
    });
    aktualisiereUi();
  } catch (err) {
    behandleFehler(err);
  }
}

const STATUS = {
  strasse: "Gerade mit den Reglern oder der Maus einstellen · Ziel: die Straße zwischen den Klassen so breit wie möglich machen",
  stuetz: "Lager mit der Maus verschieben und beobachten, ob sich die Straße mitbewegt · das neue Lager lässt sich ebenfalls ziehen",
  weich: "Mit dem Regler C zwischen breiter Straße und wenigen Fehlern abwägen",
  kernel: "Mit „Weiter“ durch die vier Schritte · das 3D-Bild lässt sich mit der Maus drehen",
  rbf: "γ langsam erhöhen und beide Kurven vergleichen: Trainingsteile und neue Prüfteile",
};

const THEMA_ZEICHNEN = {
  strasse: zeichneThemaStrasse,
  stuetz: zeichneThemaStuetz,
  weich: zeichneThemaWeich,
  kernel: zeichneThemaKernel,
  rbf: zeichneThemaRbf,
};

const THEMA_LOGIK = {
  strasse: strasseLogik,
  stuetz: (dt) => {
    const ziel = nurStuetzen ? 1 : 0;
    ausblendT = ziel > ausblendT ? Math.min(ziel, ausblendT + dt / 1.2) : Math.max(ziel, ausblendT - dt / 1.2);
    if (ausblendT === ziel) {
      laeuft = false;
    }
  },
  weich: weichLogik,
  kernel: kernelLogik,
  rbf: rbfLogik,
};

const THEMA_START = {
  strasse: strasseVonVorne,
  stuetz: stuetzVonVorne,
  weich: weichVonVorne,
  kernel: kernelVonVorne,
  rbf: rbfVonVorne,
};

function themaWechseln(id) {
  thema = id;
  SZ = SZENARIEN[id];
  zieht = null;
  vonVorne();
}

function vonVorne() {
  laeuft = false;
  THEMA_START[thema]();
}

function laufUmschalten() {
  if (laeuft) {
    laeuft = false;
    return;
  }
  if (thema === "strasse" && (suchT === 0 || suchT >= 2)) {
    sucheStarten();
  } else if (thema === "stuetz") {
    nurStuetzen = !nurStuetzen;
  } else if (thema === "weich" && cStelle >= 40) {
    cStelle = 0;
  } else if (thema === "rbf" && gammaStelle >= GAMMA_STUFEN) {
    gammaStelle = 0;
  } else if (thema === "kernel") {
    if (kernelFertig()) {
      kernelVonVorne();
    }
    kernelEinzeln = false;
    kernelPause = 2.5;
  }
  laeuft = true;
}

function einzelSchritt() {
  if (thema === "strasse") {
    handSetzen({ grad: Math.min(180, Math.round(hand.grad) + 1) });
  } else if (thema === "weich") {
    laeuft = false;
    cStelle = Math.min(40, Math.floor(cStelle) + 1);
  } else if (thema === "rbf") {
    laeuft = false;
    gammaStelle = Math.min(GAMMA_STUFEN, Math.floor(gammaStelle) + 1);
  } else if (thema === "kernel") {
    if (kernelS < KERNEL_SCHRITTE.length - 1) {
      kernelZu(kernelS + 1);
    } else {
      kernelT = 1;
    }
  }
}

// =============================================================================
// Maus und Tastatur
// =============================================================================
function mousePressed(ev) {
  if (ev && ev.target && cnv && ev.target !== cnv.elt) {
    return;
  }
  const mx = mausX();
  const my = mausY();
  if (thema === "strasse") {
    zieht = innen(R_EBENE, mx, my) ? "gerade" : null;
  } else if (thema === "stuetz" && innen(R_EBENE, mx, my)) {
    zieht = lagerZiehenStart(mx, my);
  } else if (thema === "kernel") {
    zieht = innen(P_KBILD, mx, my) ? "dreh" : null;
  }
  if (zieht === "gerade") {
    ziehen();
  }
}

function mouseDragged() {
  if (zieht === "dreh") {
    kernelDrehung += ((mouseX - pmouseX) / S) * 0.008;
    return false;
  }
  ziehen();
  return zieht ? false : undefined;
}

function mouseReleased() {
  zieht = null;
}

function ziehen() {
  if (!zieht) {
    return;
  }
  const p = messEbene().von(mausX(), mausY());
  if (zieht === "gerade") {
    // die Gerade läuft durch die Maus, der Winkel bleibt
    const n = normale(hand.grad);
    handSetzen({ c: begrenzen(n[0] * (p[0] - 50) + n[1] * (p[1] - 50), -30, 30) });
  } else if (zieht === "neu") {
    neuesLager = p.map((v) => begrenzen(v, 1, 99));
  } else if (zieht === "lager") {
    lagerZiehen(p);
  }
}

function keyPressed() {
  if (!tastaturFrei()) {
    return;
  }
  if (key === " ") {
    laufUmschalten();
    return false;
  }
  if (key === "r" || key === "R") {
    vonVorne();
  } else if (keyCode === 39 || key === "ArrowRight") {
    einzelSchritt();
    return false;
  }
}
