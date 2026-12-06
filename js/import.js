// Import-Parser für Stundenplan (OCR-Wörter / PDF-Text) und Trainingsplan (PDF-Text).
// Reines JS ohne Abhängigkeiten, ohne Netz: läuft als klassisches <script> (window.Importer) und in Node.
(function () {
  "use strict";

  const LETTER = /[A-Za-zÄÖÜäöüß]/;
  const ALNUM = /[A-Za-zÄÖÜäöüß0-9]/;
  const pad = n => String(n).padStart(2, "0");
  const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const fromMin = m => { m = Math.max(0, Math.min(23 * 60 + 59, m)); return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
  const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const letters = s => (String(s).match(/[A-Za-zÄÖÜäöüß]/g) || []).length;

  // ================================================================
  // Uhrzeiten
  // ================================================================

  // Typische OCR-Verwechsler in Zahlen
  const OCR_DIGIT = { O: "0", o: "0", Q: "0", l: "1", I: "1", "|": "1", S: "5", B: "8" };
  const TD = "[\\dOoQlI|SB]";
  const TIME_TOK = new RegExp("^[-–—]?" + TD + "{1,2}[:.,;]?" + TD + "{2}(?:h|Uhr)?(?:[-–—]" + TD + "{1,2}[:.,;]?" + TD + "{2}(?:h|Uhr)?)?[-–—]?$");

  // „O8:15“ → „08:15“, „1O.OO“ → „10.00“; nur bei Tokens, die wie eine Uhrzeit aussehen
  function fixTimeTok(t) {
    t = String(t);
    if (!/\d/.test(t) || !TIME_TOK.test(t)) return t;
    if (!/[:.,;]/.test(t) && /[OoQlI|SB]/.test(t)) return t; // ohne Trenner nur echte Ziffern („0815“)
    return t.replace(/[OoQlI|SB]/g, c => OCR_DIGIT[c]);
  }

  const mkTime = (h, m) => { h = +h; m = +m; return h < 24 && m < 60 ? pad(h) + ":" + pad(m) : null; };

  // „8.15“, „0815“, „8:15h“, „8 Uhr“ → „08:15“ (sonst null)
  function normTime(s) {
    const raw = String(s == null ? "" : s).trim();
    const t = fixTimeTok(raw.replace(/\s*(?:uhr|h)$/i, ""));
    const m = t.match(/^(\d{1,2})(?:[:.,;]?(\d{2}))?$/);
    if (!m) return null;
    if (m[2] === undefined && !/(?:uhr|h)$/i.test(raw)) return null;
    return mkTime(m[1], m[2] === undefined ? 0 : m[2]);
  }

  // Erste Zeitspanne „08:15 - 09:45“, „8.15–9.45“, „0815-0945“, „14:00 bis 15:30“
  const RANGE_RE = /(?<![\d.:])(\d{1,2})[:.,]?(\d{2})\s*(?:h|uhr)?\s*(?:-|–|—|bis)\s*(\d{1,2})[:.,]?(\d{2})(?:\s*(?:h|uhr)(?![a-zäöü]))?(?!\d)/gi;
  function findRange(str) {
    RANGE_RE.lastIndex = 0;
    let m;
    while ((m = RANGE_RE.exec(str))) {
      const a = mkTime(m[1], m[2]), b = mkTime(m[3], m[4]);
      if (a && b && toMin(b) > toMin(a)) return { start: a, end: b, text: m[0] };
    }
    return null;
  }

  // Einzelne Uhrzeiten mit Trenner (Datumsangaben wie „07.10.“ werden übersprungen)
  function findTimes(str) {
    const out = [], re = /(?<![\d.:])(\d{1,2})[:.](\d{2})(?![\d.:])/g;
    let m;
    while ((m = re.exec(str))) { const t = mkTime(m[1], m[2]); if (t) out.push({ t, text: m[0] }); }
    return out;
  }

  const isTimeTok = c => /^[-–—]?\d{1,2}[:.,]?\d{2}(?:h|uhr)?(?:[-–—]\d{1,2}[:.,]?\d{2}(?:h|uhr)?)?[-–—]?$/i.test(c) || /^(?:bis|uhr)$/i.test(c);
  const isDateTok = c => /^\d{1,2}\.\d{1,2}\.(?:\d{2,4})?$/.test(c);

  // ================================================================
  // Wochentage, Räume, Veranstaltungsart
  // ================================================================

  const DAY_WORDS = {
    mo: 0, montag: 0, monday: 0, di: 1, dienstag: 1, tuesday: 1, mi: 2, mittwoch: 2, wednesday: 2,
    do: 3, donnerstag: 3, thursday: 3, fr: 4, freitag: 4, friday: 4, sa: 5, samstag: 5, saturday: 5,
    so: 6, sonntag: 6, sunday: 6,
  };
  function dayOf(tok) {
    const t = String(tok || "").toLowerCase().replace(/[.,:;|()[\]]/g, "").replace(/0/g, "o");
    return Object.prototype.hasOwnProperty.call(DAY_WORDS, t) ? DAY_WORDS[t] : -1;
  }

  // „G105“, „K012“, „A-201“, „G1O5“ (OCR), „B2.0.15“, „Online“
  function roomOf(tok) {
    const t = tok.replace(/^[([]+|[)\],;:]+$/g, "");
    if (/^(?:online|zoom|digital|virtuell)$/i.test(t)) return "Online";
    const m = t.match(/^([A-Z]{1,2})(-?)([\dOoIl]{3,4})([a-z]?)$/);
    if (m && (m[3].match(/\d/g) || []).length >= 2) return m[1] + m[2] + m[3].replace(/[Oo]/g, "0").replace(/[Il]/g, "1") + m[4];
    if (/^[A-Z]{1,3}\d{0,2}[.-]\d{1,3}(?:\.\d{1,3})?$/.test(t)) return t;
    return "";
  }

  const KIND = {
    v: "Vorlesung", vl: "Vorlesung", vorl: "Vorlesung", vorlesung: "Vorlesung", su: "Vorlesung",
    "ü": "Übung", ue: "Übung", "üb": "Übung", "übung": "Übung", uebung: "Übung", ubung: "Übung", "übungen": "Übung",
    p: "Praktikum", pr: "Praktikum", prakt: "Praktikum", praktikum: "Praktikum", labor: "Praktikum", lab: "Praktikum",
    tut: "Sonstiges", tutorium: "Sonstiges", seminar: "Sonstiges", repetitorium: "Sonstiges", kolloquium: "Sonstiges",
  };
  // Art aus einem Token („V“, „VL“, „V+Ü“, „Übung“); „Übung zur …“ bleibt zusätzlich im Titel
  function kindOf(c, next) {
    for (const part of c.split(/[+/&]/)) {
      const k = part.replace(/[.:]/g, ""), low = k.toLowerCase();
      if (!Object.prototype.hasOwnProperty.call(KIND, low)) continue;
      if (k.length === 1 && k !== k.toUpperCase()) continue; // „v“/„p“ klein → kein Kürzel
      const kind = KIND[low];
      const keep = k.length > 3 && next && /^(?:zu|zur|zum|in|im|für)$/i.test(next);
      return { kind, keep, label: kind === "Sonstiges" ? k : "" };
    }
    return null;
  }

  // Beginn eines Dozenten-/Gruppenteils
  const LECT = /^(?:prof|dr|dipl|herr|frau|hr|fr|doz|dozent|dozentin|gr|grp|gruppe)(?![a-zäöüß])/i;

  // Zelleninhalt (Zeilen aus Tokens) → Titel, Raum, Art, Notiz, evtl. eigene Zeitspanne
  function parseCell(lines) {
    let room = "", kind = "", range = null;
    const title = [], note = [], extra = [];
    for (const raw of lines) {
      const toks = raw.map(w => fixTimeTok(typeof w === "string" ? w : w.text));
      const r = findRange(toks.join(" "));
      if (r && !range) range = r;
      let inNote = false, nextRoom = false;
      for (let i = 0; i < toks.length; i++) {
        const c = toks[i].replace(/^[([{"'„|]+|[)\]}"'“|,;]+$/g, "");
        if (!c || !ALNUM.test(c) || isTimeTok(c) || isDateTok(c)) continue;
        if (nextRoom) { room = room || c; nextRoom = false; continue; }
        if (/^(?:raum|room|ort)[.:]?$/i.test(c)) { nextRoom = true; continue; }
        const rm = roomOf(c);
        if (rm) { if (!room) room = rm; continue; }
        const k = kindOf(c, toks[i + 1]);
        if (k) {
          if (!kind) kind = k.kind;
          if (k.label) extra.push(k.label);
          if (k.keep) title.push(c);
          continue;
        }
        if (LECT.test(c)) inNote = true;
        // „Huber, H.“ → Nachname gehört zur Notiz
        if (!inNote && /^[A-ZÄÖÜ]\.$/.test(c) && /,$/.test(toks[i - 1] || "") && title.length) { note.push(title.pop() + ","); inNote = true; }
        (inNote ? note : title).push(c);
      }
    }
    // Wörter verbinden, Silbentrennung „Ingenieur-“ + „mathematik“ auflösen
    let t = "";
    for (const w of title) {
      if (t.endsWith("-") && /^[a-zäöüß]/.test(w)) t = t.slice(0, -1) + w;
      else t += (t ? " " : "") + w;
    }
    t = t.replace(/\s+/g, " ").trim().slice(0, 80).trim();
    if (!t && extra.length) t = extra.shift();
    return { title: t, room, kind: kind || "Sonstiges", note: [...extra, ...note].join(" ").trim(), range };
  }

  function mkEntry(day, start, end, p) {
    if (!p || letters(p.title) < 2 || !start) return null;
    if (!end || toMin(end) <= toMin(start)) end = fromMin(toMin(start) + 90);
    return { day, start, end, title: p.title, room: p.room, kind: p.kind, note: p.note };
  }

  // ================================================================
  // Wörter → Zeilen
  // ================================================================

  // Eingabe prüfen; Mehrwort-Items (pdf.js) in einzelne Wörter mit geschätzter Breite zerlegen
  function prepWords(words) {
    if (typeof words === "string") {
      // Bequemlichkeit: reiner Text, eine Zeile pro Termin
      const out = [];
      words.split(/\r?\n/).forEach((ln, i) => {
        const re = /\S+/g; let m;
        while ((m = re.exec(ln))) out.push({ text: m[0], x0: m.index * 7, x1: (m.index + m[0].length) * 7, y0: i * 18, y1: i * 18 + 12 });
      });
      words = out;
    }
    if (!Array.isArray(words)) return [];
    const out = [];
    for (const w of words) {
      if (!w || typeof w.text !== "string") continue;
      const x0 = +w.x0, x1 = +w.x1, y0 = +w.y0, y1 = +w.y1;
      if (![x0, x1, y0, y1].every(Number.isFinite) || x1 < x0 || y1 <= y0) continue;
      const txt = w.text, cw = txt.length ? (x1 - x0) / txt.length : 0;
      const re = /\S+/g; let m;
      while ((m = re.exec(txt))) {
        const a = x0 + m.index * cw, b = x0 + (m.index + m[0].length) * cw;
        out.push({ text: m[0], x0: a, x1: b, y0, y1, xc: (a + b) / 2, yc: (y0 + y1) / 2 });
      }
    }
    return out;
  }

  // Wörter mit vertikaler Überlappung zu Zeilen gruppieren; eng anliegende Buchstabenteile verkleben
  function toLines(ws) {
    const sorted = [...ws].sort((a, b) => a.yc - b.yc || a.x0 - b.x0);
    const lines = [];
    for (const w of sorted) {
      const ln = lines[lines.length - 1], h = w.y1 - w.y0;
      if (ln) {
        const ov = Math.min(ln.b1, w.y1) - Math.max(ln.b0, w.y0);
        if (ov > 0.5 * Math.min(ln.b1 - ln.b0, h)) { ln.words.push(w); ln.y0 = Math.min(ln.y0, w.y0); ln.y1 = Math.max(ln.y1, w.y1); continue; }
      }
      lines.push({ words: [w], b0: w.y0, b1: w.y1, y0: w.y0, y1: w.y1 });
    }
    for (const ln of lines) {
      ln.words.sort((a, b) => a.x0 - b.x0);
      const merged = [];
      for (const w of ln.words) {
        const p = merged[merged.length - 1];
        if (p && w.x0 - p.x1 < 0.15 * (w.y1 - w.y0) && LETTER.test(p.text.slice(-1)) && LETTER.test(w.text[0])) {
          merged[merged.length - 1] = { ...p, text: p.text + w.text, x1: w.x1, xc: (p.x0 + w.x1) / 2, y0: Math.min(p.y0, w.y0), y1: Math.max(p.y1, w.y1) };
        } else merged.push(w);
      }
      ln.words = merged;
      ln.fixed = merged.map(w => fixTimeTok(w.text)).join(" ");
    }
    return lines;
  }

  const hasTime = s => !!findRange(s) || findTimes(s).length > 0;

  // ================================================================
  // Stundenplan
  // ================================================================

  function parseTimetable(words, opts) {
    const warnings = [];
    try { return ttInner(words, opts || {}, warnings); }
    catch (e) { warnings.push("Der Stundenplan konnte nicht gelesen werden."); return { entries: [], warnings }; }
  }

  function ttInner(words, opts, warnings) {
    const ws = prepWords(words);
    if (!ws.length) { warnings.push("Kein Text erkannt."); return { entries: [], warnings }; }
    const H = median(ws.map(w => w.y1 - w.y0)) || 10;
    const lines = toLines(ws);

    // Kopfzeile = Zeile mit den meisten verschiedenen Wochentagen
    let hdr = null, hdrDays = [];
    for (const ln of lines) {
      const ds = [];
      for (const w of ln.words) { const d = dayOf(w.text); if (d >= 0 && !ds.some(x => x.day === d)) ds.push({ day: d, w }); }
      if (ds.length >= 2 && ds.length > hdrDays.length) { hdr = ln; hdrDays = ds; }
    }

    // Listenformat: Zeilen „Montag 08:15 - 09:45 …“ oder Tagesüberschrift + Zeitzeilen
    let listScore = 0, dayOnly = 0, timeLines = 0;
    for (const ln of lines) {
      if (ln === hdr) continue;
      const d = dayOf(ln.words[0].text), t = hasTime(ln.fixed);
      if (t) timeLines++;
      if (d >= 0 && t) listScore++;
      else if (d >= 0 && ln.words.length <= 3) dayOnly++;
    }

    let entries;
    if (listScore >= 2 || (!hdr && (listScore >= 1 || (dayOnly >= 1 && timeLines >= 1)))) entries = parseList(lines, H, warnings);
    else if (hdr) entries = parseGrid(lines, hdr, hdrDays, H, warnings);
    else { warnings.push("Keine Wochentage erkannt."); return { entries: [], warnings }; }

    // Doppelte entfernen, nach Tag und Beginn sortieren
    const seen = new Set(), out = [];
    for (const e of entries) {
      if (!e) continue;
      const k = [e.day, e.start, e.end, e.title.toLowerCase()].join("|");
      if (!seen.has(k)) { seen.add(k); out.push(e); }
    }
    out.sort((a, b) => a.day - b.day || toMin(a.start) - toMin(b.start));
    if (!out.length) warnings.push("Keine Termine erkannt.");
    return { entries: out, warnings };
  }

  function parseList(lines, H, warnings) {
    const raw = [];
    let cur = -1, last = null, lastLn = null, noDay = 0;
    for (const ln of lines) {
      const toks = ln.words.map(w => fixTimeTok(w.text)).filter(t => ALNUM.test(t) || /^[-–—]$/.test(t));
      // Führender Wochentag (evtl. mit Datum)
      let d = -1;
      while (toks.length && (dayOf(toks[0]) >= 0 || isDateTok(toks[0]))) { if (d < 0 && dayOf(toks[0]) >= 0) d = dayOf(toks[0]); toks.shift(); }
      if (d >= 0) cur = d;
      let str = toks.join(" ");
      let r = findRange(str);
      if (!r) { const ts = findTimes(str); if (ts.length && d >= 0) r = { start: ts[0].t, end: null, text: ts[0].text }; }
      if (!r) {
        // Folgezeile (Raum/Dozent darunter) an den letzten Termin hängen
        if (d < 0 && last && lastLn && ln.y0 - lastLn.y1 < H * 1.2) { last.toks.push(...toks); lastLn = ln; }
        else if (d < 0) last = null;
        continue;
      }
      if (cur < 0) { noDay++; continue; }
      str = str.replace(r.text, " ");
      last = { day: cur, start: r.start, end: r.end, toks: str.split(/\s+/).filter(Boolean) };
      raw.push(last); lastLn = ln;
    }
    if (noDay) warnings.push(noDay + " Zeile(n) mit Uhrzeit, aber ohne Wochentag übersprungen.");
    return raw.map(e => mkEntry(e.day, e.start, e.end, parseCell([e.toks])));
  }

  function parseGrid(lines, hdr, hdrDays, H, warnings) {
    // Spalten: Mitte der Tagesüberschriften, Grenzen jeweils in der Mitte dazwischen
    const cols = hdrDays.map(d => ({ day: d.day, xc: d.w.xc })).sort((a, b) => a.xc - b.xc);
    cols.forEach((c, i) => {
      const prev = cols[i - 1], next = cols[i + 1];
      const half = (next ? next.xc - c.xc : c.xc - prev.xc) / 2;
      c.left = prev ? (prev.xc + c.xc) / 2 : c.xc - half;
      c.right = next ? (c.xc + next.xc) / 2 : c.xc + half;
    });
    const left = cols[0].left;
    const body = lines.filter(ln => ln !== hdr && ln.b0 >= hdr.b1 - H * 0.3);

    // Zeitleiste links: Spannen „08:15-09:45“, Einzelzeiten „08:15“ (Slotnummern wie „1.“ ignoriert)
    const rawLabels = [];
    for (const ln of body) {
      const lw = ln.words.filter(w => w.xc < left);
      if (!lw.length) continue;
      const toks = lw.map(w => fixTimeTok(w.text)), y = Math.min(...lw.map(w => w.y0));
      const r = findRange(toks.join(" "));
      if (r) { rawLabels.push({ y, start: r.start, end: r.end }); continue; }
      const ts = toks.map(t => normTime(t.replace(/^[-–—]|[-–—]$/g, ""))).filter(Boolean);
      if (ts.length >= 2 && toMin(ts[1]) > toMin(ts[0])) rawLabels.push({ y, start: ts[0], end: ts[1] });
      else if (ts.length) rawLabels.push({ y, start: ts[0], end: null });
    }
    rawLabels.sort((a, b) => a.y - b.y);
    // Übereinander stehende Einzelzeiten („10:00“ / „11:30“) zu einer Spanne zusammenfassen
    const labels = [];
    for (let i = 0; i < rawLabels.length; i++) {
      const a = rawLabels[i], b = rawLabels[i + 1];
      if (!a.end && b && !b.end && b.y - a.y < H * 2.5) {
        const d = toMin(b.start) - toMin(a.start);
        if (d >= 30 && d <= 120) { labels.push({ y: a.y, start: a.start, end: b.start }); i++; continue; }
      }
      const p = labels[labels.length - 1];
      if (!p || toMin(a.start) > toMin(p.start)) labels.push(a);
    }
    if (!labels.length) warnings.push("Keine Uhrzeiten am linken Rand erkannt – nur Zellen mit eigener Uhrzeit übernommen.");
    const gaps = labels.slice(1).map((l, i) => l.y - labels[i].y);
    const tol = Math.max(H * 0.6, 0.3 * (median(gaps) || 0));
    const slotIdx = y => { let k = -1; labels.forEach((l, i) => { if (l.y <= y + tol) k = i; }); return k; };

    // Wörter rechts der Zeitleiste in Spalten verteilen; zusammenhängende Wortgruppen als Einheit
    const colWords = cols.map(() => []);
    const colOf = x => cols.findIndex(c => x >= c.left && x < c.right);
    for (const ln of body) {
      const ws = ln.words.filter(w => w.xc >= left && ALNUM.test(w.text));
      const runs = [];
      for (const w of ws) {
        const r = runs[runs.length - 1];
        if (r && w.x0 - r[r.length - 1].x1 <= 0.8 * H) r.push(w); else runs.push([w]);
      }
      for (const r of runs) {
        const x0 = r[0].x0, x1 = r[r.length - 1].x1, i = colOf((x0 + x1) / 2);
        const cw = i >= 0 ? cols[i].right - cols[i].left : 0;
        if (i >= 0 && x1 - x0 <= 1.2 * cw) colWords[i].push(...r);
        else r.forEach(w => { const j = colOf(w.xc); if (j >= 0) colWords[j].push(w); });
      }
    }

    // Spaltenweise Zellen bilden: Trennung bei großer Lücke oder neuer Zeitzeile
    const between = (a, b) => labels.some(l => l.y > a - H * 0.3 && l.y <= b + H * 0.3);
    const entries = [];
    let noSlot = 0;
    cols.forEach((col, ci) => {
      const cells = [];
      let cur = null;
      for (const ln of toLines(colWords[ci])) {
        if (cur && (ln.y0 - cur.y1 > H * 1.2 || between(cur.y1, ln.y0))) { cells.push(cur); cur = null; }
        if (!cur) cur = { y0: ln.y0, y1: ln.y1, lines: [] };
        cur.lines.push(ln.words); cur.y1 = Math.max(cur.y1, ln.y1);
      }
      if (cur) cells.push(cur);
      // Zellenteile ohne Titel (z. B. nur Raum/Dozent) an die vorige Zelle im selben Slot hängen
      const merged = [];
      for (const c of cells) {
        const p = merged[merged.length - 1];
        if (p && !parseCell(c.lines).title && slotIdx(c.y0) === slotIdx(p.y0)) { p.lines.push(...c.lines); p.y1 = Math.max(p.y1, c.y1); }
        else merged.push(c);
      }
      for (const c of merged) {
        const p = parseCell(c.lines);
        if (letters(p.title) < 2) continue;
        let start, end;
        if (p.range) { start = p.range.start; end = p.range.end; }
        else {
          const si = slotIdx(c.y0);
          if (si < 0) { noSlot++; continue; }
          start = labels[si].start;
          let li = si;
          labels.forEach((l, i) => { if (l.y <= c.y1 - tol && i > li) li = i; });
          const last = labels[li], next = labels[li + 1];
          end = last.end || fromMin(Math.min(next ? toMin(next.start) : Infinity, toMin(last.start) + 90));
        }
        entries.push(mkEntry(col.day, start, end, p));
      }
    });
    if (noSlot) warnings.push(noSlot + " Zelle(n) ohne erkennbare Uhrzeit übersprungen.");
    return entries;
  }

  // ================================================================
  // Trainingsplan
  // ================================================================

  const GOALS = {
    "Muskelaufbau": { sets: "3", reps: "8–12", rest: "90 s", note: "Ziel Muskelaufbau: 8–12 saubere Wiederholungen pro Satz – schaffst du in allen Sätzen das obere Ende, das Gewicht leicht erhöhen." },
    "Kraft": { sets: "4", reps: "5", rest: "180 s", note: "Ziel Kraft: schwere Sätze mit wenigen Wiederholungen und langen Pausen – das Gewicht in kleinen Schritten steigern." },
    "Ausdauer": { sets: "3", reps: "15–20", rest: "45 s", note: "Ziel Ausdauer: viele Wiederholungen mit kurzen Pausen – erst die Wiederholungen, dann das Gewicht steigern." },
    "Allgemeine Fitness": { sets: "3", reps: "10–12", rest: "60 s", note: "Ziel allgemeine Fitness: regelmäßig trainieren und Gewicht oder Wiederholungen langsam steigern, sobald es leicht fällt." },
    "Abnehmen": { sets: "3", reps: "12–15", rest: "45 s", note: "Ziel Abnehmen: zügig mit kurzen Pausen trainieren und die Belastung Woche für Woche leicht steigern; dazu viel Alltagsbewegung." },
  };

  // Muskelgruppen-Kategorie für die Aufteilung (Reihenfolge = Vorrang)
  const CATS = [
    ["cardio", /lauf|jogg|\brad\b|fahrrad|ergometer|rudergerät|crosstrainer|seilspring|rope|burpee|jumping|hampelmann|schwimm|sprint|intervall|hiit|cardio|stepper|walking/i],
    ["core", /plank|unterarmstütz|seitstütz|crunch|sit-?up|bauch|core|twist|beinheben|leg raise|hollow|dead ?bug|rumpf|ab ?wheel|bird ?dog/i],
    ["legs", /kniebeug|squat|bein|leg|ausfall|lunge|kreuzheb|deadlift|wade|calf|hip ?thrust|glute|gesäß|hüft|step-?up|bulgar|goblet|sumo/i],
    ["pull", /(?<!d)rücken|rudern|row|klimmz|pull|latz|\blat\b|bizeps|biceps|curl|face ?pull|shrug|reverse fly|chin/i],
    ["push", /brust|bank|bench|schulter|shoulder|press|drück|trizeps|triceps|dips|liegestütz|push|fliegende|butterfly|seitheben|lateral|overhead|military|arnold/i],
  ];
  const catOf = name => { for (const [c, re] of CATS) if (re.test(name)) return c; return "other"; };
  const FOCUS = [
    ["Brust", /brust|bank|bench|liegestütz|push-?up|dips|fliegende|butterfly/i],
    ["Rücken", /(?<!d)rücken|rudern|row|klimmz|pull|latz|kreuzheb|deadlift|face ?pull|chin/i],
    ["Schultern", /schulter|shoulder|overhead|military|seitheben|lateral|arnold/i],
    ["Arme", /bizeps|biceps|trizeps|triceps|curl|dips/i],
    ["Beine", /kniebeug|squat|bein|leg|ausfall|lunge|kreuzheb|deadlift|wade|calf|step-?up|bulgar|goblet/i],
    ["Gesäß", /hip ?thrust|glute|gesäß|hüft/i],
  ];
  function focusOf(exs) {
    const set = new Set();
    for (const e of exs) {
      const c = catOf(e.name);
      if (c === "cardio") set.add("Ausdauer");
      else if (c === "core") set.add("Rumpf");
      else FOCUS.forEach(([g, re]) => { if (re.test(e.name)) set.add(g); });
    }
    return ["Brust", "Rücken", "Schultern", "Arme", "Beine", "Gesäß", "Rumpf", "Ausdauer"].filter(g => set.has(g)).join(", ");
  }

  // Notations-Bausteine
  const U_TIME = "(?:sekunden|sek\\.?|secs?|seconds|s|minuten|minutes|min\\.?|')";
  const RNG = "\\d{1,3}(?:\\s*[-–]\\s*\\d{1,3})?";
  const NOT_WORD = "(?![a-zäöüß])";
  const RE_NXM = new RegExp("(?<![\\d.,])(\\d{1,2})\\s*[x×]\\s*(" + RNG + ")(?:\\s*(" + U_TIME + ")" + NOT_WORD + ")?", "i");
  const RE_SETS = new RegExp("(?<![\\d.,])(\\d{1,2})\\s*(?:sätze|satz|saetze|sets?|durchgänge|durchgang|runden|rounds?)" + NOT_WORD, "i");
  const RE_REPS = new RegExp("(?<![\\d.,])(" + RNG + ")\\s*(?:wiederholungen|wiederholung|wdh\\.?|whd\\.?|wh\\.?|reps?\\.?)" + NOT_WORD, "i");
  const RE_AFTER_SETS = new RegExp("^\\s*(?:[,;:]|à|a|je|mit|zu|of|x)?\\s*(" + RNG + ")\\s*(?:(" + U_TIME + ")" + NOT_WORD + ")?(?![\\d])", "i");
  const RE_REST1 = new RegExp("(?:satzpause|pause|rest|erholung)\\s*[:=]?\\s*(?:von\\s*)?(\\d{1,3}(?:[.,]\\d)?(?:\\s*[-–]\\s*\\d{1,3})?)\\s*(?:(" + U_TIME + ")" + NOT_WORD + ")?", "i");
  const RE_REST2 = new RegExp("(?<![\\d.,])(\\d{1,3}(?:[.,]\\d)?(?:\\s*[-–]\\s*\\d{1,3})?)\\s*(" + U_TIME + ")\\s*(?:satzpause|pause|rest|erholung)" + NOT_WORD, "i");
  const RE_DUR = new RegExp("(?<![\\d.,])(" + RNG + ")\\s*(" + U_TIME + ")" + NOT_WORD, "i");
  const RE_BARE = /^(.*?[A-Za-zÄÖÜäöüß)\]])\s+(\d{1,2})\s+(\d{1,3}(?:\s*[-–]\s*\d{1,3})?)(?:\s+(\d{1,3})\s*(s|sek|sec|min)?)?\s*$/i;
  const hasNotation = s => RE_NXM.test(s) || RE_SETS.test(s) || RE_REPS.test(s);

  const unitOf = u => !u ? "" : /^min|^'/i.test(u) ? "min" : "s";
  const fmtNum = n => String(n).replace(/\s*[-–]\s*/g, "–").replace(/\s+/g, "");
  const fmtReps = (n, u) => fmtNum(n) + (u ? " " + unitOf(u) : "");
  const fmtRest = (n, u) => fmtNum(n) + " " + (unitOf(u) || "s");

  // Aufzählungszeichen/Nummern vorn, Trenner hinten entfernen
  const cleanName = s => s.replace(/^\s*(?:[-•●▪◦·*►>]+|\d{1,2}[.)])\s*/, "").replace(/[\s:–\-—,|(@/]+$/, "").replace(/\s+/g, " ").trim();
  const FILLER = /\b(?:sätze|satz|wiederholungen|wdh|reps?|sets?|pause|à|je|mit|und|x)\b/gi;

  // Eine Zeile → Übung {name, sets, reps, rest, notes} oder null; Tabellenkopf → {header}
  function parseEx(line, cols) {
    const s = line.replace(/×/g, "x").replace(/—/g, "–").trim();
    if (s.includes("|")) return parseRow(s, cols);
    let w = s, first = s.length, sets = "", reps = "", rest = "", m;
    const cut = (idx, len) => { first = Math.min(first, idx); w = w.slice(0, idx) + " ".repeat(len) + w.slice(idx + len); };

    if ((m = RE_NXM.exec(w))) { sets = m[1]; reps = fmtReps(m[2], m[3]); cut(m.index, m[0].length); }
    else {
      const sm = RE_SETS.exec(w);
      if (sm) { sets = sm[1]; cut(sm.index, sm[0].length); }
      const rm = RE_REPS.exec(w);
      if (rm) { reps = fmtReps(rm[1]); cut(rm.index, rm[0].length); }
      else if (sm) {
        const at = sm.index + sm[0].length, am = RE_AFTER_SETS.exec(w.slice(at));
        if (am) { reps = fmtReps(am[1], am[2]); cut(at + am.index, am[0].length); }
      }
    }
    if ((m = RE_REST1.exec(w) || RE_REST2.exec(w))) { rest = fmtRest(m[1], m[2]); cut(m.index, m[0].length); }

    let name = "";
    if (!sets && !reps) {
      // „Kreuzheben 3 5 120s“ (Spalten ohne Trenner)
      const b = s.match(RE_BARE);
      if (b && !/^(?:tag|woche|training|einheit|seite)\b/i.test(b[1])) {
        name = cleanName(b[1]); sets = b[2]; reps = fmtReps(b[3]);
        if (b[4]) rest = fmtRest(b[4], b[5]);
        first = s.length; w = "";
      } else if ((m = RE_DUR.exec(w))) {
        // „Seilspringen 10 min“
        sets = "1"; reps = fmtReps(m[1], m[2]); cut(m.index, m[0].length);
      } else return null;
    } else if (!rest && (m = RE_DUR.exec(w))) { rest = fmtRest(m[1], m[2]); cut(m.index, m[0].length); }

    // Zusätze in die Notiz
    const notes = [];
    if ((m = /@?\s*\b(RPE|RIR)\s*[:=]?\s*(\d+(?:[.,]\d)?)/i.exec(w))) { notes.push(m[1].toUpperCase() + " " + m[2]); cut(m.index, m[0].length); }
    if ((m = /\b(pro|je)\s+(seite|bein|arm|richtung)\b/i.exec(w))) { notes.push(m[1].toLowerCase() + " " + m[2][0].toUpperCase() + m[2].slice(1).toLowerCase()); cut(m.index, m[0].length); }
    if ((m = /\btempo\s*[:=]?\s*([\dx]+(?:[-–/][\dx]+){2,3})/i.exec(w))) { notes.push("Tempo " + m[1]); cut(m.index, m[0].length); }

    if (!name) name = cleanName(s.slice(0, first));
    let tail = w.slice(first).replace(FILLER, " ").replace(/[(),;:.–\-@|]+/g, " ").replace(/\s+/g, " ").trim();
    if (!LETTER.test(name)) { name = cleanName(tail); tail = ""; } // „4x8 Kniebeugen“
    if (!LETTER.test(name) || name.length > 60 || name.split(" ").length > 6) return null;
    if (LETTER.test(tail) && tail.length <= 60) notes.push(tail);
    return { name, sets, reps, rest, notes: notes.join("; ") };
  }

  // Tabellenzeile „Kreuzheben | 3 | 5 | 120s“ (Spaltenrollen aus einer Kopfzeile, sonst Reihenfolge)
  function parseRow(s, cols) {
    const cells = s.split("|").map(c => c.trim());
    if (cells[0] === "") cells.shift();
    if (cells[cells.length - 1] === "") cells.pop();
    if (cells.length < 2) return null;
    if (cells.some(c => /^(?:übung|uebung|exercise|name)$/i.test(c)) && cells.some(c => /sätze|sets|satz|wdh|wiederh|reps/i.test(c))) {
      return { header: cells.map(c => /sätze|sets|satz/i.test(c) ? "sets" : /wdh|wiederh|reps/i.test(c) ? "reps" : /pause|rest/i.test(c) ? "rest" : /übung|uebung|exercise|name/i.test(c) ? "name" : "notes") };
    }
    if (cells.some(c => RE_NXM.test(c) || RE_SETS.test(c) || RE_REPS.test(c))) return parseEx(cells.join(" "));
    const ex = { name: "", sets: "", reps: "", rest: "", notes: "" }, notes = [];
    const numRe = new RegExp("^(" + RNG + ")\\s*(" + U_TIME + ")?\\.?$", "i");
    cells.forEach((c, i) => {
      if (!c) return;
      const role = cols && cols[i], n = c.match(numRe);
      if (role === "name") ex.name = cleanName(c);
      else if (role === "sets" && n) ex.sets = fmtNum(n[1]);
      else if (role === "reps" && n) ex.reps = fmtReps(n[1], n[2]);
      else if (role === "rest" && n) ex.rest = fmtRest(n[1], n[2]);
      else if (role) { if (LETTER.test(c)) notes.push(c); }
      else if (!n) { if (!ex.name && LETTER.test(c)) ex.name = cleanName(c); else if (LETTER.test(c)) notes.push(c); }
      else if (n[2] && ex.sets && ex.reps) ex.rest = fmtRest(n[1], n[2]);
      else if (!ex.sets && !n[2] && !/[-–]/.test(n[1])) ex.sets = n[1];
      else if (!ex.reps) ex.reps = fmtReps(n[1], n[2]);
      else if (!ex.rest) ex.rest = fmtRest(n[1], n[2]);
    });
    if (!LETTER.test(ex.name) || (!ex.sets && !ex.reps)) return null;
    ex.notes = notes.join("; ");
    return ex;
  }

  // Überschriften: „Tag 1“, „Training A“, „Woche 1 – Tag 2“, „Montag“, „Push“, „Oberkörper“ …
  const SPLIT = "push|pull|beine|legs|oberkörper|unterkörper|ganzkörper|upper(?:\\s*body)?|lower(?:\\s*body)?|full\\s*body|brust|rücken|schultern?|arme|bauch|core";
  const RE_SPLIT = new RegExp("^(" + SPLIT + ")(?![a-zäöüß])(.*)$", "i");
  const RE_SPLIT_LIST = /(?:push|pull|beine|legs|oberkörper|unterkörper|upper|lower)\s*[/,]\s*(?:push|pull|beine|legs|oberkörper|unterkörper|upper|lower)/i;
  const restOk = r => !r.trim() || /^\s*[-–:(,./|&+]/.test(r) || new RegExp("^\\s*(?:" + SPLIT + "|und|tag|day)\\b", "i").test(r);
  const tidy = s => s.replace(/\s+/g, " ").replace(/[\s:–\-]+$/, "").trim().slice(0, 40);

  function headingOf(line) {
    const s = line.replace(/^[#*•\s]+/, "").replace(/[\s:–\-]+$/, "").trim();
    if (!s || s.length > 60 || s.includes("|") || hasNotation(s)) return null;
    let m;
    if ((m = s.match(/^(?:woche|week)\s*(\d{1,2})(?!\d)\s*[-–:,.|/]*\s*(.*)$/i))) {
      const sub = m[2] ? headingOf(m[2]) : null;
      return { week: +m[1], name: sub ? sub.name : null, weekday: sub ? sub.weekday : undefined };
    }
    if ((m = s.match(/^(?:trainingstag|training|tag|day|workout|einheit|session)\s*(?:\d{1,2}|[a-f])(?![\wäöüß])(.*)$/i)) && restOk(m[1])) return { name: tidy(s) };
    if ((m = s.match(/^(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?![a-zäöüß])(.*)$/i)) && restOk(m[2]) && m[2].split(/\s+/).length <= 5)
      return { name: tidy(s), weekday: dayOf(m[1]) };
    if ((m = s.match(RE_SPLIT)) && restOk(m[2]) && !RE_SPLIT_LIST.test(s) && s.split(/\s+/).length <= 6 && !/\d/.test(s)) return { name: tidy(s) };
    return null;
  }

  // Seitenumbrüche/Seitenzahlen entfernen; Tabs als Spaltentrenner
  function rawLines(text) {
    return text.replace(/\r/g, "").replace(/\t+/g, " | ").split(/\n|\f/)
      .map(l => l.replace(/[  ]+/g, " ").trim())
      .filter(l => l && !/^(?:seite\s*)?\d{1,3}(?:\s*(?:\/|von)\s*\d{1,3})?$/i.test(l));
  }

  // Mitten im Satz umbrochene Zeilen wieder zusammenfügen
  const CONT = /^(?:wiederholung|wdh|sätze|satz|pause|sek|sekunden|reps?\b|sets?\b|à\s|@|rpe|rir)/i;
  const NOTWORDS = /sätze|satz|wiederholungen|wiederholung|wdh|reps?|sets?|pause|sekunden|sek|minuten|min|pro|je|seite|bein|arm|rpe|rir|rest/gi;
  const notationOnly = b => /^\d/.test(b) && hasNotation(b) && !/[A-Za-zÄÖÜäöüß]{4,}/.test(b.replace(NOTWORDS, ""));
  function canJoin(a, b) {
    if (a.includes("|") || b.includes("|") || headingOf(a) || headingOf(b)) return false;
    if (hasNotation(a) && hasNotation(b)) return false;
    if (/-$/.test(a) && /^[a-zäöüß]/.test(b)) return true;
    if (/[,–\-à:/]$|\b(?:und|mit|je|pro|x)$/i.test(a)) return true;
    if (/^[a-zäöüß]/.test(b) || CONT.test(b)) return true;
    return !hasNotation(a) && LETTER.test(a) && a.split(" ").length <= 5 && notationOnly(b);
  }
  function joinLines(ls) {
    const out = [];
    for (const l of ls) {
      const i = out.length - 1;
      if (i >= 0 && canJoin(out[i], l)) out[i] = /[a-zäöüß]-$/.test(out[i]) && /^[a-zäöüß]/.test(l) ? out[i].slice(0, -1) + l : out[i] + " " + l;
      else out.push(l);
    }
    return out;
  }

  // Übungsname ohne Notation (nur innerhalb einer Einheit)
  const looksLikeName = l => {
    const n = cleanName(l);
    return LETTER.test(n) && n.length <= 40 && n.split(" ").length <= 5 && !/[.:!?]$/.test(l) && !/\d/.test(n)
      && (catOf(n) !== "other" || /^\s*(?:[-•●▪◦·*►]|\d{1,2}[.)]\s)/.test(l));
  };

  // Wochentage wählen: möglichst keine aufeinanderfolgenden Tage, Wochenende nachrangig
  function pickDays(n, avail) {
    let best = null, bestScore = Infinity;
    const score = ds => {
      let adj = 0, minGap = 7;
      for (let i = 0; i < ds.length && ds.length > 1; i++) {
        const gap = ((ds[(i + 1) % ds.length] - ds[i]) + 7) % 7 || 7;
        if (gap === 1) adj++;
        minGap = Math.min(minGap, gap);
      }
      return adj * 10 + (ds.includes(5) ? 0.5 : 0) + (ds.includes(6) ? 1.5 : 0) - minGap * 0.1;
    };
    const rec = (start, chosen) => {
      if (chosen.length === n) { const sc = score(chosen); if (sc < bestScore) { bestScore = sc; best = chosen.slice(); } return; }
      for (let i = start; i < avail.length; i++) { chosen.push(avail[i]); rec(i + 1, chosen); chosen.pop(); }
    };
    rec(0, []);
    return best || avail.slice(0, n);
  }

  // Übungen ohne Überschriften auf Einheiten verteilen (Push/Pull/Beine, Ober-/Unterkörper oder Ganzkörper)
  function autoSplit(exs, nDays) {
    const by = { push: [], pull: [], legs: [], core: [], cardio: [], other: [] };
    exs.forEach(e => by[catOf(e.name)].push(e));
    const extra = [...by.core, ...by.cardio, ...by.other];
    const spread = groups => {
      extra.forEach(e => groups.reduce((a, b) => b.exercises.length < a.exercises.length ? b : a).exercises.push(e));
      return groups;
    };
    const ppl = exs.length >= 9 && by.push.length >= 2 && by.pull.length >= 2 && by.legs.length >= 2;
    const ul = exs.length >= 8 && by.push.length + by.pull.length >= 3 && by.legs.length >= 2;
    if (nDays === 4 && ul) return spread([{ name: "Oberkörper", exercises: [...by.push, ...by.pull] }, { name: "Unterkörper", exercises: by.legs }]);
    if (nDays >= 3 && ppl) return spread([{ name: "Push", exercises: by.push }, { name: "Pull", exercises: by.pull }, { name: "Beine", exercises: by.legs }]);
    // jede Einheit soll mindestens 4 Übungen haben; bei wenigen Übungen eine Ganzkörper-Einheit, die sich wiederholt
    const k = Math.max(1, Math.min(nDays, Math.floor(exs.length / 4), 6));
    const groups = Array.from({ length: k }, (_, i) => ({ name: k === 1 ? "Ganzkörper" : "Ganzkörper " + "ABCDEF"[i], exercises: [] }));
    [...by.legs, ...by.push, ...by.pull, ...by.core, ...by.cardio, ...by.other].forEach((e, i) => groups[i % k].exercises.push(e));
    return groups;
  }

  function parseTraining(text, opts) {
    const warnings = [];
    try { return trInner(String(text == null ? "" : text), opts || {}, warnings); }
    catch (e) { warnings.push("Der Trainingsplan konnte nicht gelesen werden."); return { title: "Trainingsplan", notes: "", days: [], warnings }; }
  }

  function trInner(text, opts, warnings) {
    const goal = GOALS[opts.goal] ? opts.goal : "Allgemeine Fitness", G = GOALS[goal];
    const lines = joinLines(rawLines(text));
    let title = "", cols = null, firstWeek = null, skip = false, multi = false, cur = null;
    const workouts = [], loose = [], seen = new Set();

    for (const ln of lines) {
      const h = headingOf(ln);
      if (h) {
        if (h.week != null) {
          if (firstWeek == null) firstWeek = h.week;
          else if (h.week !== firstWeek) { skip = true; multi = true; }
          if (!h.name) continue;
        }
        if (skip) continue;
        const key = h.name.toLowerCase();
        if (seen.has(key)) { skip = true; multi = true; continue; } // gleiche Einheit noch einmal → nächste Woche
        seen.add(key);
        cur = { name: h.name, weekday: h.weekday, exercises: [] };
        workouts.push(cur);
        continue;
      }
      if (skip) continue;
      const ex = parseEx(ln, cols);
      if (ex && ex.header) { cols = ex.header; continue; }
      if (ex) { (cur ? cur.exercises : loose).push(ex); continue; }
      if (cur && looksLikeName(ln)) { cur.exercises.push({ name: cleanName(ln), sets: "", reps: "", rest: "", notes: "" }); continue; }
      if (!title && !cur && !loose.length && LETTER.test(ln) && ln.length >= 3) title = ln.slice(0, 80).trim();
    }
    if (multi) warnings.push("Mehrwöchiges Programm erkannt – nur die Einheiten der ersten Woche übernommen.");

    let wos = workouts.filter(w => w.exercises.length);
    if (wos.length && loose.length) warnings.push(loose.length + " Übung(en) vor der ersten Überschrift ignoriert.");
    const dpw = Math.round(+opts.daysPerWeek);
    let nDays = Math.max(1, Math.min(7, Number.isFinite(dpw) && dpw > 0 ? dpw : (wos.length || 3)));
    if (!wos.length && loose.length) wos = autoSplit(loose, nDays);
    const result = { title: title || "Trainingsplan", notes: G.note, days: [], warnings };
    if (!wos.length) { warnings.push("Keine Übungen erkannt."); return result; }

    // Freie Wochentage
    const blocked = new Set((Array.isArray(opts.blocked) ? opts.blocked : []).map(Number));
    const avail = [0, 1, 2, 3, 4, 5, 6].filter(d => !blocked.has(d));
    if (!avail.length) { warnings.push("Alle Wochentage sind gesperrt."); return result; }
    if (avail.length < nDays) { warnings.push("Nur " + avail.length + " freie Wochentage – Plan auf " + avail.length + " Tage gekürzt."); nDays = avail.length; }
    if (wos.length > nDays) warnings.push("Der Plan hat " + wos.length + " Einheiten, aber nur " + nDays + " Trainingstage – die ersten " + nDays + " übernommen.");
    if (wos.length < nDays && wos.length > 1) warnings.push("Einheiten werden im Wechsel wiederholt (" + Array.from({ length: nDays }, (_, i) => wos[i % wos.length].name).join(", ") + ").");
    const seq = Array.from({ length: nDays }, (_, i) => wos[i % wos.length]);

    // Wochentage aus dem Dokument übernehmen, wenn sie passen; sonst gleichmäßig verteilen
    const docDays = seq.map(w => w.weekday);
    const useDoc = wos.length === nDays && docDays.every(d => d != null && d >= 0 && !blocked.has(d)) && new Set(docDays).size === nDays;
    const weekdays = useDoc ? docDays : pickDays(nDays, avail);
    const order = weekdays.map((d, i) => ({ d, w: seq[i] }));
    if (useDoc) order.sort((a, b) => a.d - b.d);

    // Fehlende Werte mit Standardwerten zum Ziel füllen
    const fill = e => {
      const o = { name: e.name, sets: e.sets, reps: e.reps, rest: e.rest, notes: e.notes };
      let std = false;
      if (!o.sets) { o.sets = G.sets; std = true; }
      if (!o.reps) { o.reps = G.reps; std = true; }
      if (!o.rest) o.rest = G.rest;
      if (std) o.notes = o.notes ? o.notes + "; Standardwert" : "Standardwert";
      return o;
    };
    result.days = order.map(({ d, w }) => ({ day: d, name: w.name, focus: focusOf(w.exercises), exercises: w.exercises.map(fill) }));
    return result;
  }

  const api = { parseTimetable, parseTraining, normTime };
  if (typeof globalThis !== "undefined") globalThis.Importer = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
