// Tests für js/import.js – Aufruf: node tests/import.test.js
const assert = require("assert");
const { parseTimetable, parseTraining, normTime } = require("../js/import.js");

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("ok   " + name); }
  catch (e) { failed++; console.log("FAIL " + name + "\n     " + (e && e.message)); }
}
const find = (entries, day, start) => entries.find(e => e.day === day && e.start === start);

// Wort mit Box; Breite standardmäßig 8 px pro Zeichen
const W = (text, x0, y0, w, h = 12) => ({ text, x0, y0, x1: x0 + (w || text.length * 8), y1: y0 + h });

// ---------- Uhrzeiten ----------
test("normTime: Schreibweisen und OCR-Fehler", () => {
  assert.strictEqual(normTime("8.15"), "08:15");
  assert.strictEqual(normTime("0815"), "08:15");
  assert.strictEqual(normTime("8:15h"), "08:15");
  assert.strictEqual(normTime("O8:15"), "08:15");
  assert.strictEqual(normTime("1O.OO"), "10.00".replace(".", ":"));
  assert.strictEqual(normTime("l4:3O"), "14:30");
  assert.strictEqual(normTime("8 Uhr"), "08:00");
  assert.strictEqual(normTime("25:00"), null);
  assert.strictEqual(normTime("Mathe"), null);
});

// ---------- (1) Raster aus OCR, verrauscht (THI-ähnlich) ----------
const ocrGrid = [
  W("Stundenplan", 20, 5), W("WS", 130, 5), W("2024/25", 160, 5),
  W("Zeit", 10, 50), W("Mo", 140, 50, 20), W("Di", 290, 50, 20), W("Mi", 440, 50, 20), W("Do", 590, 50, 20), W("Fr", 740, 50, 20),
  // Zeitleiste (mit OCR-Fehlern, 10:00/11:30 übereinander, 15:45 17:15 als zwei Wörter)
  W("O8:15-09:45", 5, 100, 66), W("1O.OO", 5, 200, 40), W("11:3O", 5, 215, 40),
  W("12:00-13:30", 5, 300, 66), W("14:OO-15:3O", 5, 400, 66), W("15:45", 5, 500, 34), W("17:15", 42, 500, 30),
  // Mo 08:15: Titel mit Silbentrennung, Raum mit O statt 0, Dozent
  W("Ingenieur-", 110, 100, 80), W("mathematik", 110, 113, 80), W("1", 194, 113, 8),
  W("G1O5", 115, 126, 32), W("V", 152, 126, 8),
  W("Prof.", 105, 139, 36), W("Dr.", 144, 139, 24), W("Huber", 171, 139, 40),
  W("|", 230, 100, 4), W("—", 380, 250, 8), // Rauschen
  // Di 10:00
  W("Technische", 255, 200, 80), W("Mechanik", 255, 213, 64), W("K0l2", 260, 226, 32), W("Ü", 296, 226, 8),
  // Mi: zerrissenes Wort, eigene Zeitspanne in der Zelle
  W("Werkstoff", 410, 100, 72), W("technik", 482, 100, 56), W("A-2O1", 420, 113, 40), W("P", 464, 113, 8), W("8.15-11.30", 410, 126, 80),
  // Do 12:00
  W("Physik", 570, 300, 48), W("G2l5", 565, 313, 32), W("VL", 600, 313, 16),
  // Fr 14:00
  W("Englisch", 715, 400, 64), W("B2", 782, 400, 16), W("Online", 720, 413, 48), W("Tutorium", 770, 413, 64),
  // Mo 15:45
  W("Mathe", 120, 500, 40), W("Repetitorium", 165, 500, 90),
];

test("Raster (OCR): Termine, Zeiten, Räume, Art", () => {
  const { entries, warnings } = parseTimetable(ocrGrid);
  assert.strictEqual(entries.length, 6, JSON.stringify(entries, null, 1) + warnings);
  const im = find(entries, 0, "08:15");
  assert.ok(im, "Mo 08:15 fehlt");
  assert.strictEqual(im.title, "Ingenieurmathematik 1");
  assert.strictEqual(im.end, "09:45");
  assert.strictEqual(im.room, "G105");
  assert.strictEqual(im.kind, "Vorlesung");
  assert.strictEqual(im.note, "Prof. Dr. Huber");
  const tm = find(entries, 1, "10:00");
  assert.deepStrictEqual([tm.title, tm.end, tm.room, tm.kind], ["Technische Mechanik", "11:30", "K012", "Übung"]);
  const wt = find(entries, 2, "08:15");
  assert.deepStrictEqual([wt.title, wt.end, wt.room, wt.kind], ["Werkstofftechnik", "11:30", "A-201", "Praktikum"]);
  const ph = find(entries, 3, "12:00");
  assert.deepStrictEqual([ph.title, ph.end, ph.room, ph.kind], ["Physik", "13:30", "G215", "Vorlesung"]);
  const en = find(entries, 4, "14:00");
  assert.deepStrictEqual([en.title, en.end, en.room, en.kind], ["Englisch B2", "15:30", "Online", "Sonstiges"]);
  assert.ok(/Tutorium/.test(en.note));
  const rep = find(entries, 0, "15:45");
  assert.deepStrictEqual([rep.title, rep.end], ["Mathe", "17:15"]);
  assert.ok(!entries.some(e => /Stundenplan/.test(e.title)), "Seitentitel darf kein Termin sein");
});

// ---------- (2) Raster aus pdf.js, sauber, mehrteilige Items, nur Startzeiten ----------
function pdfGrid() {
  const items = [], H = 10;
  const it = (text, x0, y0) => items.push({ text, x0, y0, x1: x0 + text.length * 6, y1: y0 + H });
  const heads = ["Montag 07.10.", "Dienstag 08.10.", "Mittwoch 09.10.", "Donnerstag 10.10.", "Freitag 11.10."];
  heads.forEach((h, i) => { const c = 160 + i * 150; it(h, c - h.length * 3, 40); });
  for (let k = 0; k < 10; k++) { it((k + 1) + ".", 5, 80 + k * 40); it(pad(8 + k) + ":00", 25, 80 + k * 40); }
  const cell = (i, y, text) => it(text, 160 + i * 150 - 70, y);
  cell(0, 80, "Ingenieurmathematik 1"); cell(0, 92, "Vorlesung, G105"); cell(0, 104, "08:00–10:00");
  cell(1, 120, "Technische Mechanik"); cell(1, 132, "Übung K012");
  cell(2, 280, "Werkstofftechnik"); cell(2, 292, "Labor A-201");
  cell(3, 160, "Physik"); cell(3, 172, "G215 V");
  cell(4, 360, "Informatik 1"); cell(4, 372, "SU K101 Müller, H.");
  return items;
}
const pad = n => String(n).padStart(2, "0");

test("Raster (PDF): Spalten, Startzeiten-Leiste, Datum im Kopf", () => {
  const { entries, warnings } = parseTimetable(pdfGrid());
  assert.strictEqual(entries.length, 5, JSON.stringify(entries, null, 1) + warnings);
  const im = find(entries, 0, "08:00");
  assert.deepStrictEqual([im.title, im.end, im.room, im.kind], ["Ingenieurmathematik 1", "10:00", "G105", "Vorlesung"]);
  const tm = find(entries, 1, "09:00");
  assert.deepStrictEqual([tm.title, tm.end, tm.room, tm.kind], ["Technische Mechanik", "10:00", "K012", "Übung"]);
  const wt = find(entries, 2, "13:00");
  assert.deepStrictEqual([wt.title, wt.room, wt.kind], ["Werkstofftechnik", "A-201", "Praktikum"]);
  const ph = find(entries, 3, "10:00");
  assert.deepStrictEqual([ph.title, ph.end, ph.room], ["Physik", "11:00", "G215"]);
  const inf = find(entries, 4, "15:00");
  assert.deepStrictEqual([inf.title, inf.room, inf.kind, inf.note], ["Informatik 1", "K101", "Vorlesung", "Müller, H."]);
});

// ---------- (3) Listenformat ----------
const listText = [
  "Stundenplan Wintersemester",
  "Tag Zeit Fach Raum",
  "Montag 08:15 - 09:45 Ingenieurmathematik 1 G105 V",
  "Montag 10:00 - 11:30 Technische Mechanik Übung K012",
  "Dienstag 8.15-9.45 Werkstofftechnik A-201 Vorlesung Prof. Dr. Schmidt",
  "Mittwoch",
  "14:00 bis 15:30 Physik Praktikum G215",
  "Do 0815-0945 Informatik V",
  "Freitag O8:15 – O9:45 Englisch Online",
].join("\n");

test("Liste: Zeilen mit Tag und Zeitspanne (als Text und als Wörter)", () => {
  for (const input of [listText, wordsFromText(listText)]) {
    const { entries, warnings } = parseTimetable(input);
    assert.strictEqual(entries.length, 6, JSON.stringify(entries, null, 1) + warnings);
    assert.deepStrictEqual(Object.values(find(entries, 0, "08:15")).slice(0, 6), [0, "08:15", "09:45", "Ingenieurmathematik 1", "G105", "Vorlesung"]);
    const tm = find(entries, 0, "10:00");
    assert.deepStrictEqual([tm.title, tm.room, tm.kind], ["Technische Mechanik", "K012", "Übung"]);
    const wt = find(entries, 1, "08:15");
    assert.deepStrictEqual([wt.title, wt.end, wt.room, wt.note], ["Werkstofftechnik", "09:45", "A-201", "Prof. Dr. Schmidt"]);
    const ph = find(entries, 2, "14:00");
    assert.deepStrictEqual([ph.title, ph.end, ph.kind, ph.room], ["Physik", "15:30", "Praktikum", "G215"]);
    assert.strictEqual(find(entries, 3, "08:15").title, "Informatik");
    assert.strictEqual(find(entries, 4, "08:15").room, "Online");
  }
});
function wordsFromText(t) {
  const out = [];
  t.split("\n").forEach((ln, i) => { let x = 10; ln.split(" ").forEach(w => { out.push(W(w, x, 30 + i * 20, w.length * 7, 11)); x += w.length * 7 + 5; }); });
  return out;
}

// ---------- (4) Trainingsplan mit „Tag 1/2/3“ ----------
const trainText = [
  "Mein 3er-Split Trainingsplan",
  "Ziel: Muskelaufbau, 3 Tage pro Woche",
  "Tag 1 – Oberkörper",
  "Bankdrücken 3 x 8-10",
  "Klimmzüge – 4 Sätze, 6–8",
  "Wiederholungen, 90 s Pause",
  "Schulterdrücken 3x10",
  "\f",
  "2",
  "Tag 2 – Unterkörper",
  "Kniebeugen 4x8",
  "Ausfallschritte 3x10 pro Seite",
  "Plank 3x 45 s",
  "Tag 3: Ganzkörper",
  "Squat 5x5 @RPE8",
  "Liegestütze",
  "3 Sätze à 12 Wdh.",
  "Seilspringen 10 min",
  "Rudern am Kabel",
].join("\n");

test("Training: Überschriften Tag 1–3, Notationen, Wochentage Mo/Mi/Fr", () => {
  const r = parseTraining(trainText, { daysPerWeek: 3, goal: "Muskelaufbau", blocked: [] });
  assert.strictEqual(r.title, "Mein 3er-Split Trainingsplan");
  assert.ok(/Muskelaufbau/.test(r.notes));
  assert.deepStrictEqual(r.days.map(d => d.day), [0, 2, 4]);
  assert.deepStrictEqual(r.days.map(d => d.name), ["Tag 1 – Oberkörper", "Tag 2 – Unterkörper", "Tag 3: Ganzkörper"]);
  const [d1, d2, d3] = r.days;
  assert.deepStrictEqual(d1.exercises.map(e => e.name), ["Bankdrücken", "Klimmzüge", "Schulterdrücken"]);
  assert.deepStrictEqual(d1.exercises[0], { name: "Bankdrücken", sets: "3", reps: "8–10", rest: "90 s", notes: "" });
  assert.deepStrictEqual(d1.exercises[1], { name: "Klimmzüge", sets: "4", reps: "6–8", rest: "90 s", notes: "" });
  assert.ok(/Brust/.test(d1.focus) && /Rücken/.test(d1.focus) && /Schultern/.test(d1.focus), d1.focus);
  const aus = d2.exercises.find(e => e.name === "Ausfallschritte");
  assert.deepStrictEqual([aus.sets, aus.reps, aus.notes], ["3", "10", "pro Seite"]);
  const plank = d2.exercises.find(e => e.name === "Plank");
  assert.deepStrictEqual([plank.sets, plank.reps], ["3", "45 s"]);
  const sq = d3.exercises.find(e => e.name === "Squat");
  assert.deepStrictEqual([sq.sets, sq.reps, sq.notes], ["5", "5", "RPE 8"]);
  const lg = d3.exercises.find(e => e.name === "Liegestütze");
  assert.deepStrictEqual([lg.sets, lg.reps], ["3", "12"]);
  const sp = d3.exercises.find(e => e.name === "Seilspringen");
  assert.deepStrictEqual([sp.sets, sp.reps], ["1", "10 min"]);
  const ru = d3.exercises.find(e => e.name === "Rudern am Kabel");
  assert.deepStrictEqual([ru.sets, ru.reps, ru.rest, ru.notes], ["3", "8–12", "90 s", "Standardwert"]);
});

test("Training: gesperrter Montag und Rotation bei mehr Tagen", () => {
  const r = parseTraining(trainText, { daysPerWeek: 3, goal: "Kraft", blocked: [0] });
  assert.ok(!r.days.some(d => d.day === 0));
  assert.strictEqual(r.days.length, 3);
  const r4 = parseTraining(trainText, { daysPerWeek: 4, goal: "Kraft", blocked: [] });
  assert.deepStrictEqual(r4.days.map(d => d.name.slice(0, 5)), ["Tag 1", "Tag 2", "Tag 3", "Tag 1"]);
  // keine zwei Tage direkt hintereinander, wo vermeidbar (4 Tage → höchstens ein Paar)
  const ds = r4.days.map(d => d.day);
  assert.ok(ds.filter((d, i) => i && d - ds[i - 1] === 1).length <= 1, ds.join());
});

// ---------- (5) Tabelle mit „|“, ohne Überschriften ----------
const tableText = [
  "Trainingsplan Kraft",
  "Übung | Sätze | Wdh. | Pause",
  "Kniebeugen | 5 | 5 | 180s",
  "Bankdrücken | 5 | 5 | 180 s",
  "Kreuzheben | 3 | 5 | 120s",
  "Rudern vorgebeugt | 4 | 6 | 120s",
  "Schulterdrücken | 3 | 8 | 90s",
  "Klimmzüge | 3 | 6-8 | 120s",
  "Beinpresse | 3 | 10 |",
  "Bizeps Curls | 3 | 10 | 60s",
  "Trizepsdrücken | 3 | 10 | 60s",
].join("\n");

test("Training: Tabelle ohne Überschriften → Push/Pull/Beine bzw. Ganzkörper A/B", () => {
  const r3 = parseTraining(tableText, { daysPerWeek: 3, goal: "Kraft", blocked: [] });
  assert.strictEqual(r3.title, "Trainingsplan Kraft");
  assert.deepStrictEqual(r3.days.map(d => d.name), ["Push", "Pull", "Beine"]);
  const kh = r3.days[2].exercises.find(e => e.name === "Kreuzheben");
  assert.deepStrictEqual([kh.sets, kh.reps, kh.rest], ["3", "5", "120 s"]);
  const bp = r3.days[2].exercises.find(e => e.name === "Beinpresse");
  assert.deepStrictEqual([bp.sets, bp.reps, bp.rest, bp.notes], ["3", "10", "180 s", ""]);
  assert.strictEqual(r3.days[1].exercises.find(e => e.name === "Klimmzüge").reps, "6–8");
  assert.strictEqual(r3.days.reduce((n, d) => n + d.exercises.length, 0), 9);
  const r2 = parseTraining(tableText, { daysPerWeek: 2, goal: "Kraft", blocked: [] });
  assert.deepStrictEqual(r2.days.map(d => d.name), ["Ganzkörper A", "Ganzkörper B"]);
  assert.deepStrictEqual(r2.days.map(d => d.day), [0, 3]);
});

// ---------- (6) Mehrwöchiges Programm ----------
const multiText = [
  "8-Wochen-Programm für Einsteiger",
  "Woche 1",
  "Training A",
  "Kniebeugen 3x5",
  "Bankdrücken 3x5",
  "Training B",
  "Kreuzheben 1x5",
  "Schulterdrücken 3x5",
  "Woche 2",
  "Training A",
  "Kniebeugen 3x5",
  "Bankdrücken 3x5",
  "Training B",
  "Kreuzheben 1x5",
  "Woche 3 – Tag 1",
  "Kniebeugen 3x5",
].join("\n");

test("Training: mehrere Wochen → nur Woche 1, Rotation A/B/A", () => {
  const r = parseTraining(multiText, { daysPerWeek: 3, goal: "Kraft", blocked: [] });
  assert.strictEqual(r.title, "8-Wochen-Programm für Einsteiger");
  assert.deepStrictEqual(r.days.map(d => d.name), ["Training A", "Training B", "Training A"]);
  assert.ok(r.warnings.some(w => /Woche/.test(w)), r.warnings.join(" | "));
  assert.strictEqual(r.days[1].exercises[0].sets, "1");
});

test("Training: „Woche 1 – Tag 2“-Überschriften", () => {
  const t = "Woche 1 – Tag 1\nKniebeugen 3x5\nWoche 1 – Tag 2\nBankdrücken 3x5\nWoche 2 – Tag 1\nKniebeugen 3x6";
  const r = parseTraining(t, { daysPerWeek: 2, goal: "Kraft" });
  assert.deepStrictEqual(r.days.map(d => d.name), ["Tag 1", "Tag 2"]);
  assert.strictEqual(r.days[0].exercises[0].reps, "5");
});

// ---------- (7) Müll ----------
test("Müll-Eingaben: leere Ergebnisse, Warnungen, keine Exceptions", () => {
  const bad = [null, undefined, 42, "", "%%%% ###", [], [null, {}, { text: 5 }, { text: "x", x0: "a" }], [W("asdf", 0, 0), W("qwer", 50, 0), W("12", 0, 30)]];
  for (const b of bad) {
    const r = parseTimetable(b);
    assert.deepStrictEqual(r.entries, []);
    assert.ok(r.warnings.length > 0);
  }
  assert.ok(parseTimetable([W("asdf", 0, 0)]).warnings.includes("Keine Wochentage erkannt."));
  for (const b of [null, undefined, "", "asdf qwer\n 12345 ###\n\f\n???", 17, { a: 1 }]) {
    const r = parseTraining(b, { daysPerWeek: 3, goal: "Ausdauer" });
    assert.deepStrictEqual(r.days, []);
    assert.strictEqual(r.title.length > 0, true);
    assert.ok(r.warnings.length > 0);
  }
  assert.doesNotThrow(() => parseTraining("Kniebeugen 3x5", null));
  assert.doesNotThrow(() => parseTraining("Kniebeugen 3x5", { daysPerWeek: 3, blocked: [0, 1, 2, 3, 4, 5, 6] }));
});

console.log("\n" + passed + " bestanden, " + failed + " fehlgeschlagen");
if (failed) process.exit(1);
