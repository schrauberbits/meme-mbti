# Meme-Persönlichkeitstest: 16 Typen (angelehnt an Myers-Briggs, eigene Namen)

Live: https://schrauberbits.github.io/meme-mbti/

Eine von drei Varianten für einen A/B-Vergleich (dazu meme-bigfive, meme-mbti, meme-enneagramm; meme-typ ist die Humor-Variante). Alle Varianten nutzen dasselbe Layout und denselben Meme-Pool; nur Auswertung und Typen unterscheiden sich.

- **Ablauf:** 10 Runden, je 4 Memes nach „Welches Meme beschreibt dich am besten?“ ordnen. Jeder Test zieht 20 von 27 Memes (je 2 pro Big-Five-Richtung); jedes gezogene Meme kommt zweimal vor, nie zweimal mit demselben Partner.
- **Rechnung:** Platz 1–4 = 3/2/1/0 Punkte, je Meme Summe 0–6. Jedes Meme hat Gewichte auf O, C, E, A, N. Die Typ-Faktoren in `_werkzeug/systeme/mbti.json` sind per Simulation so gesetzt, dass bei Zufallsantworten jeder Typ etwa gleich oft vorkommt (`node _werkzeug/tune.js mbti`).
- **Bilder:** gemeinsamer Ordner https://github.com/schrauberbits/meme-typ/tree/main/bilder, Status: https://schrauberbits.github.io/meme-typ/bilder-status/. Fehlt ein Bild, zeigt die Seite eine neutrale Karte mit Name und Szene.
- **Zählung (GoatCounter):** `mbti-start/-nutzung/-fertig/-teilen/-vergleich--<ref>` und fürs Meme-Turnier `turnier-mbti-gezeigt-<meme>` und `turnier-mbti-fertig-<meme>`. Turnier-Stand: https://schrauberbits.github.io/meme-typ/turnier/
- **Bauen:** `python3 _werkzeug/bau.py mbti` (Playwright + Chrome für die Vorschaubilder; `--ohne-bilder` überspringt sie).
