# Mein Semester

Persönlicher Organizer fürs Studium als Web-App: Stundenplan, Kalender mit Prüfungen, To-Dos, Trainingsplan, Trinkziel und ein tägliches Allgemeinwissen-Quiz.

**App öffnen:** https://tobiasabeltshauser08-hash.github.io/mein-semester/

## Auf dem iPhone installieren
1. Link in **Safari** öffnen.
2. Teilen-Symbol → **Zum Home-Bildschirm**.
3. Die App startet danach wie eine normale App, auch offline.

## Funktionen
- **Stundenplan:** Foto, Screenshot oder PDF einlesen. Die Texterkennung läuft direkt auf dem Gerät (Tesseract.js, pdf.js). Jeder Eintrag lässt sich bearbeiten. Prüfungen und Termine erscheinen in der Woche.
- **Kalender & Prüfungen:** Monatsansicht mit Prüfungen, Terminen, fälligen To-Dos und Trainingstagen. Dazu eine Prüfungsspalte mit Countdown.
- **To-Do:** Prioritäten, Fälligkeit, Gruppierung nach Überfällig/Heute/Woche/Später.
- **Training:** PDF-Seiten oder Fotos eines Trainingsprogramms hochladen. Die App erkennt Übungen, Sätze und Wiederholungen und verteilt sie auf die Woche.
- **Trinken:** Tagesziel, schnelle Buttons, 7-Tage-Verlauf.
- **Tagesquiz:** 5 Fragen pro Tag aus 150 Allgemeinwissen-Fragen, mit Serie.

## Daten
Alles bleibt auf dem Gerät (localStorage). Kein Konto, kein Server. Unter **Heute → Backup** lässt sich eine Sicherungsdatei speichern und wieder laden.

## Entwicklung
Reines HTML/CSS/JS ohne Build-Schritt. Tests der Erkennung: `npm test`.
Nach Änderungen die Versionsnummer in `sw.js` erhöhen.
