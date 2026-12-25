// =============================================================================
//  themen.js – die fünf Themen in der roten Leiste
// =============================================================================
const LEISTEN_TITEL = "Thema";

const SZENARIEN = {
  strasse: {
    name: "Breiteste Straße",
    untertitel: "Viele Geraden trennen die beiden Klassen. Die SVM sucht die mit dem größten Abstand zu allen Punkten",
  },
  stuetz: {
    name: "Stützvektoren",
    untertitel: "Nur die Punkte am Straßenrand bestimmen, wo die Straße verläuft. Alle anderen darf man verschieben",
  },
  weich: {
    name: "Ausreißer und C",
    untertitel: "Der Regler C entscheidet: lieber eine breite Straße oder lieber keine Fehler?",
  },
  kernel: {
    name: "Dritte Dimension",
    untertitel: "Keine Gerade trennt die Klassen. Eine Dimension mehr, und eine flache Ebene reicht aus",
  },
  rbf: {
    name: "Gebogene Grenzen",
    untertitel: "RBF-Kernel: Mit γ stellt man ein, wie stark sich die Grenze an einzelne Punkte anpasst",
  },
};

let SZ = SZENARIEN.strasse;
