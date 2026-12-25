# Support Vector Machine (SVM) · die breiteste Straße zwischen zwei Klassen

Viele Geraden trennen zwei Klassen. Welche ist die beste? Die Support Vector Machine nimmt die mit dem größten Abstand zu allen Punkten: Sie baut die breiteste Straße, die zwischen die Klassen passt. Die Punkte am Straßenrand heißen Stützvektoren. Die SVM lernt aus Daten mit bekannter Klasse und gehört zum **überwachten Lernen**.

Erstellt für den Unterricht an der Jakob-Preh-Schule ([bsnes.de](https://www.bsnes.de)) im Fach Konzepte der KI (KoKI).

**Live-Version:** [Hier direkt anschauen](https://flowthetensor.github.io/LS-Support-Vector-Machine/)

---

## Die fünf Themen

| Thema | Was man macht | Kernaussage |
|---|---|---|
| **1 · Breiteste Straße** | eine Gerade mit zwei Reglern zwischen gute und defekte Kugellager legen, dann suchen lassen | die SVM nimmt die Gerade mit dem größten Abstand |
| **2 · Stützvektoren** | Lager verschieben und weglassen, ein neues Lager einordnen und nachrechnen | nur die Punkte am Straßenrand halten die Straße fest |
| **3 · Ausreißer und C** | den Regler C verändern | kleines C: breite Straße, Fehler erlaubt; großes C: schmale Straße, möglichst keine Fehler |
| **4 · Dritte Dimension** | Teile anheben, eine Ebene einziehen, wieder von oben schauen | aus einer flachen Ebene in 3D wird ein Kreis in 2D (Kernel-Trick) |
| **5 · Gebogene Grenzen** | γ und C beim Prozessfenster im Spritzguss einstellen | zu großes γ lernt auswendig (Überanpassung) |

## Formeln

| | |
|---|---|
| Entscheidung | f(x) = w₁·x₁ + w₂·x₂ + b, positiv: defekt, negativ: in Ordnung |
| Straßenrand | f(x) = −1 und f(x) = +1 |
| Breite der Straße | 2 / \|w\| |
| Mit Ausreißern | ½·\|w\|² + C · Summe aller ξ soll möglichst klein werden |
| Kernel in Thema 4 | k(a, b) = a·b + \|a\|²·\|b\|², gehört zu z = x₁² + x₂² |
| RBF-Kernel | k(a, b) = e^(−γ·\|a − b\|²) |

ξ (Xi) ist der Fehler eines Punktes: 0 außerhalb der Straße, größer als 1 auf der falschen Seite der Trennlinie.

## Bedienung

| Aktion | Wirkung |
|---|---|
| **Leertaste** | abspielen / anhalten |
| **R** | von vorne |
| **→** | ein Schritt weiter (Themen 1, 3, 4 und 5) |
| Ziehen | Gerade verschieben, Lager bewegen, 3D-Bild drehen |
| Mond / Sonne | dunkles oder helles Farbschema, gilt für alle Lernsituationen |

## Ideen für den Unterricht

- **Wettbewerb:** Wer stellt von Hand die breiteste Straße ein? Danach mit „Breiteste suchen“ vergleichen.
- **Vorhersagen:** Vor dem Ziehen sagen, ob sich die Straße bewegen wird. Woran erkennt man das?
- **Nachrechnen:** f(x) für das neue Lager mit dem Taschenrechner bestimmen.
- **Messfehler:** Was würde an der Prüfstation passieren, wenn C sehr groß ist und ein einziges Lager falsch beschriftet wurde?
- **Vergleich mit dem Neuron:** Die Perzeptron-Lernregel hört bei irgendeiner passenden Geraden auf, die SVM sucht die mit dem größten Abstand. Das XOR-Problem löst das neuronale Netz mit versteckten Neuronen, die SVM mit einem Kernel.
- **Bestes γ:** Nur nach den Trainingsteilen einstellen, danach die Prüfteile ansehen. War die Wahl gut?

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Seite und Gestaltung im Corporate Design der Schule |
| `basis.js` | gemeinsame Grundlage der KI-Lernsituationen |
| `themen.js` | die fünf Themen |
| `mathe.js` | Messdaten und Lösungsverfahren (SMO), ohne p5 |
| `bausteine.js` | Texte, Pfeile, Achsen, 3D-Kamera |
| `strasse.js` | Themen 1 bis 3 |
| `kernel.js` | Themen 4 und 5 |
| `ui.js`, `sketch.js` | Bedienelemente, Ablauf, Maus und Tastatur |

Eigene Messdaten: In `mathe.js` die Punkte in `LAGER` ändern (in Prozent des Messbereichs, `k` = −1 oder 1). Für die Themen 1 und 2 müssen sie sich mit einer Geraden trennen lassen.

## Lokal starten

Ordner in VS Code öffnen und `index.html` mit Live Server starten. p5.js liegt bei; ohne Internet werden Systemschriften verwendet.

## Technische Hinweise

- Alle Messwerte sind simuliert und bei jedem Start gleich.
- Das Modell wird im Browser wirklich gelernt (Sequential Minimal Optimization, das Verfahren hinter `SVC` in scikit-learn). In Thema 1 wird die Straße zusätzlich rein geometrisch gesucht; beide Wege ergeben dieselbe Breite.
- Die Merkmale stehen in Prozent des Messbereichs, damit beide gleich viel zählen. Für C und γ werden sie durch 10 geteilt. Beim Nachrechnen in Python die Werte ebenso umrechnen, dann passen C und γ zusammen.
- In den Themen 1 und 2 sind keine Fehler erlaubt (sehr großes C).

## Lizenz

[![CC BY 4.0](https://img.shields.io/badge/Lizenz-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/deed.de)

**Support Vector Machine (SVM)** von **Christoph Rothaug, Jakob-Preh-Schule Bad Neustadt**, steht unter der Lizenz [Creative Commons Namensnennung 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.de). Der vollständige Lizenztext steht in der Datei [`LICENSE`](LICENSE).

Du darfst das Material (Quellcode, Texte, Aufgaben und Grafiken) kopieren, weitergeben und verändern, auch kommerziell. Dafür musst du

- den Urheber nennen: *Christoph Rothaug, Jakob-Preh-Schule Bad Neustadt*,
- auf die Lizenz verlinken: <https://creativecommons.org/licenses/by/4.0/deed.de>,
- angeben, ob du etwas verändert hast.

Vorschlag für die Namensnennung: *„Support Vector Machine (SVM)“ von Christoph Rothaug, Jakob-Preh-Schule Bad Neustadt, CC BY 4.0, https://github.com/FlowTheTensor/LS-Support-Vector-Machine*

**Ausgenommen** von dieser Lizenz sind:

| Bestandteil | Rechte |
|---|---|
| `libraries/p5.min.js` | [p5.js](https://p5js.org), GNU LGPL 2.1 |
| `assets/logo-jps.png`, `assets/logo-jps-hell.png` | Logo der Jakob-Preh-Schule – alle Rechte bei der Schule |
| Schriften Quicksand, Inter, JetBrains Mono | über Google Fonts eingebunden, SIL Open Font License 1.1 |
