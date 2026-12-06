// Mein Semester: Stundenplan, Kalender, Prüfungen, To-Dos, Training, Trinken, Tagesquiz.
// Alle Daten bleiben auf dem Gerät (localStorage).
/* ---------- Speicher ---------- */
const KEY = "mein-semester.v1";
let storageOk = true;
function defaults(){return {timetable:[],todos:[],exams:[],events:[],sport:{plan:null,done:{}},water:{goal:2500,log:{}},quiz:{}}}
function load(){
  let d=null;
  try{ d=JSON.parse(localStorage.getItem(KEY)||"null") }catch(e){ storageOk=false }
  const s=Object.assign(defaults(), d||{});
  s.sport=Object.assign({plan:null,done:{}}, s.sport||{});
  s.water=Object.assign({goal:2500,log:{}}, s.water||{});
  return s;
}
const S = load();
function normalize(){ S.sport=Object.assign({plan:null,done:{}},S.sport||{}); S.water=Object.assign({goal:2500,log:{}},S.water||{}); ["timetable","todos","exams","events"].forEach(k=>{if(!Array.isArray(S[k]))S[k]=[]}); if(!S.quiz||typeof S.quiz!=="object")S.quiz={} }
function saveLocal(){ try{ localStorage.setItem(KEY, JSON.stringify(S)) }catch(e){ storageOk=false } }
function save(){ saveLocal(); if(!storageOk) toast("Speichern nicht möglich. Bitte ein Backup sichern.") }
function softRender(){ render() }

/* ---------- Helfer ---------- */
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const pad=n=>String(n).padStart(2,"0");
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseISO=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const dow=d=>(d.getDay()+6)%7; // 0 = Montag
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const mondayOf=d=>addDays(new Date(d.getFullYear(),d.getMonth(),d.getDate()),-dow(d));
const toMin=t=>{if(!t)return null;const [h,m]=t.split(":").map(Number);return h*60+(m||0)};
const DAYS=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
const DS=["Mo","Di","Mi","Do","Fr","Sa","So"];
const MONTHS=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const fmtDate=s=>{const d=parseISO(s);return `${DS[dow(d)]}, ${d.getDate()}. ${MONTHS[d.getMonth()].slice(0,3)}.`};
const todayISO=()=>iso(new Date());
const daysUntil=s=>Math.round((parseISO(s)-parseISO(todayISO()))/864e5);
const ml=v=>v>=1000?(v/1000).toLocaleString("de-DE",{maximumFractionDigits:2})+" L":v+" ml";
function toast(msg){const t=$("#toast");t.textContent=msg;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,2600)}

/* ---------- Texterkennung auf dem Gerät (ohne Konto, ohne KI-Dienst) ---------- */
// Fotos: Tesseract.js liest den Text direkt im Browser. PDFs: pdf.js liest die Textebene.
// Die eigentliche Auswertung (Tage, Zeiten, Übungen) macht js/import.js.
function shrinkImage(file,max=2400){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file); const img=new Image();
    img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);c.toBlob(b=>b?res(b):rej(new Error("toBlob")),"image/jpeg",.88)};
    img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Bild nicht lesbar. Auf dem Mac bitte HEIC-Fotos als JPG exportieren."))};
    img.src=url;
  });
}
let pdfjsReady=null;
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=()=>rej(new Error("Skript nicht ladbar"));document.head.appendChild(s)})}
function loadPdfJs(){
  if(!pdfjsReady){
    const base="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
    pdfjsReady=loadScript(base+"pdf.min.js").then(()=>loadScript(base+"pdf.worker.min.js")).then(()=>window.pdfjsLib);
    pdfjsReady.catch(()=>{pdfjsReady=null});
  }
  return pdfjsReady;
}
let tessReady=null;
function loadTesseract(){
  if(!tessReady){ tessReady=loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js").then(()=>window.Tesseract); tessReady.catch(()=>{tessReady=null}) }
  return tessReady;
}
async function ocr(blob,onProgress){
  const T=await loadTesseract();
  const worker=await T.createWorker("deu",1,{logger:m=>{ if(m.status==="recognizing text") onProgress?.(m.progress) }});
  try{
    const {data}=await worker.recognize(blob);
    const words=(data.words||[]).filter(w=>w.text.trim()).map(w=>({text:w.text.trim(),x0:w.bbox.x0,y0:w.bbox.y0,x1:w.bbox.x1,y1:w.bbox.y1}));
    return {words,text:data.text||""};
  }finally{ await worker.terminate().catch(()=>{}) }
}
async function openPdf(file){ const lib=await loadPdfJs(); return lib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise }
// Text-Elemente einer PDF-Seite als einzelne Wörter mit Position (y wächst nach unten)
async function pdfWords(page){
  const vp=page.getViewport({scale:1}), tc=await page.getTextContent(), out=[];
  for(const it of tc.items){
    const str=(it.str||"").replace(/\s+/g," ").trim(); if(!str) continue;
    const [,,c,d,e,f]=it.transform, h=Math.hypot(c,d)||10, w=it.width||h*str.length*.5, top=vp.height-f-h;
    const parts=str.split(" "), per=w/Math.max(1,str.length); let x=e;
    for(const p of parts){ out.push({text:p,x0:x,y0:top,x1:x+p.length*per,y1:top+h}); x+=(p.length+1)*per }
  }
  return out;
}
// Wörter zu Textzeilen zusammensetzen; große Lücken werden zu " | " (hilft bei Tabellen)
function wordsToText(words){
  const ws=[...words].sort((a,b)=>a.y0-b.y0||a.x0-b.x0), lines=[];
  for(const w of ws){
    const mid=(w.y0+w.y1)/2, l=lines.find(l=>Math.abs(l.mid-mid)<Math.max(3,(w.y1-w.y0)*.45));
    if(l) l.ws.push(w); else lines.push({mid,ws:[w]});
  }
  return lines.sort((a,b)=>a.mid-b.mid).map(l=>{ l.ws.sort((a,b)=>a.x0-b.x0); let s=""; l.ws.forEach((w,i)=>{ if(i){ const gap=w.x0-l.ws[i-1].x1, h=w.y1-w.y0; s+=gap>h*2.2?" | ":" " } s+=w.text }); return s }).join("\n");
}
async function renderPdfPage(page){
  const vp=page.getViewport({scale:2}); const c=document.createElement("canvas"); c.width=vp.width; c.height=vp.height;
  const ctx=c.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,c.width,c.height);
  await page.render({canvasContext:ctx,viewport:vp}).promise;
  return new Promise(r=>c.toBlob(r,"image/png"));
}
const isPdf=f=>f.type==="application/pdf"||/\.pdf$/i.test(f.name);
const pctText=p=>Math.round((p||0)*100)+" %";
function setProgress(id,txt){ const el=document.getElementById(id); if(el) el.textContent=txt }

/* ---------- Navigation ---------- */
const ICONS={
  heute:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  stundenplan:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11"/>',
  kalender:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><circle cx="15.5" cy="15.5" r="1.5"/>',
  todo:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11"/><circle cx="5" cy="18" r="1.3"/>',
  sport:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  trinken:'<path d="M12 3c3.5 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.5 6-11z"/>',
  quiz:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>'
};
const VIEWS=[["heute","Heute","Heute"],["stundenplan","Stundenplan","Woche"],["kalender","Kalender & Prüfungen","Kalender"],["todo","To-Do","To-Do"],["sport","Training","Sport"],["trinken","Trinken","Trinken"],["quiz","Tagesquiz","Quiz"]];
let view="heute";
try{ const h=location.hash.slice(1); if(VIEWS.some(v=>v[0]===h)) view=h; else { const v=localStorage.getItem(KEY+".view"); if(VIEWS.some(x=>x[0]===v)) view=v } }catch(e){}
function buildNav(){
  const nav=$("nav.side");
  for(const [id,lbl,s] of VIEWS){
    const b=document.createElement("button"); b.className="navbtn"; b.dataset.v=id;
    b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg><span class="lbl">${lbl}</span><span class="lbl-s">${s}</span>`;
    b.onclick=()=>go(id); nav.appendChild(b);
  }
}
function go(id){ view=id; try{localStorage.setItem(KEY+".view",id)}catch(e){} render(); window.scrollTo(0,0) }
function render(){
  document.querySelectorAll(".navbtn").forEach(b=>{ if(b.dataset.v===view) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current") });
  const m=$("#main");
  const warn=storageOk?"":`<div class="banner">Dein Browser blockiert den Speicher. Änderungen gehen beim Schließen verloren. Sichere sie über „Backup“ auf der Seite Heute.</div>`;
  m.innerHTML=warn+R[view]();
  A[view]?.(m);
}

/* ---------- Formular-Dialog ---------- */
function openForm({title,fields,values={},onSave,onDelete,saveLabel="Speichern"}){
  const d=$("#dlg");
  const f=fields.map(x=>{
    const v=values[x.k]??x.def??"";
    let input;
    if(x.type==="select") input=`<select class="field" name="${x.k}" id="f-${x.k}">${x.options.map(o=>{const [val,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(val)}" ${String(val)===String(v)?"selected":""}>${esc(l)}</option>`}).join("")}</select>`;
    else if(x.type==="textarea") input=`<textarea class="field" name="${x.k}" id="f-${x.k}" rows="3">${esc(v)}</textarea>`;
    else input=`<input class="field" name="${x.k}" id="f-${x.k}" type="${x.type||"text"}" value="${esc(v)}" ${x.req?"required":""} ${x.min!=null?`min="${x.min}"`:""} ${x.step?`step="${x.step}"`:""}>`;
    return {half:x.half,html:`<label>${esc(x.label)}${input}</label>`};
  });
  let body="",i=0;
  while(i<f.length){ if(f[i].half&&f[i+1]?.half){body+=`<div class="two">${f[i].html}${f[i+1].html}</div>`;i+=2}else{body+=f[i].html;i++} }
  d.innerHTML=`<form class="dlg" method="dialog"><h2>${esc(title)}</h2>${body}<div class="acts"><div>${onDelete?'<button type="button" class="btn ghost" data-del>Löschen</button>':""}</div><div class="row"><button type="button" class="btn" data-cancel>Abbrechen</button><button class="btn primary" type="submit">${esc(saveLabel)}</button></div></div></form>`;
  const form=d.querySelector("form");
  form.onsubmit=e=>{e.preventDefault();const o={};fields.forEach(x=>o[x.k]=form.elements[x.k].value.trim());if(onSave(o)!==false){d.close()}};
  d.querySelector("[data-cancel]").onclick=()=>d.close();
  const del=d.querySelector("[data-del]");
  if(del) del.onclick=()=>{ if(del.dataset.sure){onDelete();d.close()} else {del.dataset.sure=1;del.textContent="Wirklich löschen?";del.style.color="var(--wine)"} };
  d.showModal();
}

/* ---------- Daten-Abfragen ---------- */
function itemsOn(dateStr){
  const d=parseISO(dateStr), wd=dow(d);
  return {
    exams:S.exams.filter(e=>e.date===dateStr).sort((a,b)=>(a.time||"").localeCompare(b.time||"")),
    events:S.events.filter(e=>e.date===dateStr).sort((a,b)=>(a.time||"").localeCompare(b.time||"")),
    todos:S.todos.filter(t=>t.due===dateStr&&!t.done),
    classes:S.timetable.filter(t=>+t.day===wd).sort((a,b)=>toMin(a.start)-toMin(b.start)),
    sport:(S.sport.plan?.days||[]).filter(x=>+x.day===wd)
  };
}
const upcomingExams=()=>S.exams.filter(e=>daysUntil(e.date)>=0).sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")));

/* ================= Ansichten ================= */
const R={}, A={};

/* ---------- Heute ---------- */
R.heute=()=>{
  const t=new Date(), ts=todayISO(), it=itemsOn(ts);
  const drunk=(S.water.log[ts]||[]).reduce((a,b)=>a+b,0);
  const next=upcomingExams()[0];
  const open=S.todos.filter(x=>!x.done).sort(todoSort).slice(0,5);
  const q=S.quiz[ts];
  const sportDay=it.sport[0];
  const sportDone=sportDay&&isSportDone(ts,sportDay);
  const agenda=[
    ...it.classes.map(c=>({t:c.start,e:c.end,title:c.title,sub:[c.kind,c.room].filter(Boolean).join(" · ")})),
    ...it.events.map(e=>({t:e.time||"",title:e.title,sub:"Termin"})),
    ...it.exams.map(e=>({t:e.time||"",title:e.subject,sub:"Prüfung"+(e.room?" · "+e.room:""),exam:1}))
  ].sort((a,b)=>(a.t||"99").localeCompare(b.t||"99"));
  const hour=t.getHours(), greet=hour<11?"Guten Morgen":hour<17?"Guten Tag":"Guten Abend";
  return `<div class="head"><div><div class="eyebrow">${DAYS[dow(t)]}, ${t.getDate()}. ${MONTHS[t.getMonth()]} ${t.getFullYear()}</div><h1>${greet}.</h1>${backupDue()?`<div class="sub">Dein letztes Backup ist ${lastBackup()?"über 2 Wochen alt":"noch nicht gemacht"}. <button class="linkbtn" id="bk-jump">Jetzt sichern</button></div>`:""}</div></div>
  <div class="today-grid">
    <section class="panel"><div class="panel-head"><h3>Heute auf dem Plan</h3><button class="linkbtn" data-go="stundenplan">Woche</button></div>
      ${agenda.length?`<ul class="list">${agenda.map(a=>`<li><span class="time">${a.t?esc(a.t)+(a.e?"–"+esc(a.e):""):"ganztags"}</span><div class="grow"><div>${esc(a.title)} ${a.exam?'<span class="pill solid">Prüfung</span>':""}</div><div class="muted" style="font-size:.82rem">${esc(a.sub)}</div></div></li>`).join("")}</ul>`
      :`<div class="empty"><strong>Heute ist nichts eingetragen.</strong>${S.timetable.length?"Freier Tag.":"Lade unter Stundenplan ein Foto deines Plans hoch."}</div>`}
    </section>
    <section class="panel"><div class="panel-head"><h3>Nächste Prüfung</h3><button class="linkbtn" data-go="kalender">Alle</button></div>
      ${next?`<div class="row" style="align-items:flex-end;gap:16px"><div class="stat num">${daysUntil(next.date)===0?"Heute":daysUntil(next.date)}</div><div class="muted">${daysUntil(next.date)===0?"":daysUntil(next.date)===1?"Tag":"Tage"}</div></div><div style="margin-top:10px;font-weight:600">${esc(next.subject)}</div><div class="muted" style="font-size:.88rem">${fmtDate(next.date)}${next.time?" · "+esc(next.time):""}${next.room?" · "+esc(next.room):""}</div>`
      :`<div class="empty"><strong>Keine Prüfungen eingetragen.</strong>Trage sie im Kalender ein, dann siehst du hier den Countdown.</div>`}
    </section>
    <section class="panel"><div class="panel-head"><h3>Offene To-Dos</h3><button class="linkbtn" data-go="todo">Öffnen</button></div>
      ${open.length?`<ul class="list">${open.map(todoLi).join("")}</ul>`:`<div class="empty"><strong>Alles erledigt.</strong>Neue Aufgaben legst du unter To-Do an.</div>`}
    </section>
    <section class="panel"><div class="panel-head"><h3>Getrunken</h3><button class="linkbtn" data-go="trinken">Details</button></div>
      <div class="row" style="align-items:flex-end;gap:10px"><div class="stat num">${ml(drunk)}</div><div class="muted">von ${ml(S.water.goal)}</div></div>
      <div style="height:6px;background:var(--wine-soft);border-radius:3px;margin:14px 0"><div style="height:100%;width:${Math.min(100,drunk/S.water.goal*100)}%;background:var(--wine);border-radius:3px"></div></div>
      <div class="row"><button class="btn sm" data-add-water="250">+ 250 ml</button><button class="btn sm" data-add-water="500">+ 500 ml</button></div>
    </section>
    <section class="panel"><div class="panel-head"><h3>Training</h3><button class="linkbtn" data-go="sport">Plan</button></div>
      ${!S.sport.plan?`<div class="empty"><strong>Noch kein Trainingsplan.</strong>Lade unter Sport die PDF-Seiten hoch.</div>`
      :sportDay?`<div style="font-weight:600">${esc(sportDay.name)}</div><div class="muted" style="font-size:.88rem">${sportDay.exercises?.length||0} Übungen${sportDay.focus?" · "+esc(sportDay.focus):""}</div><div style="margin-top:10px">${sportDone?'<span class="pill ok">Erledigt</span>':'<span class="pill">Heute dran</span>'}</div>`
      :`<div class="empty"><strong>Heute ist Ruhetag.</strong>Nächstes Training: ${esc(nextTraining()||"–")}</div>`}
    </section>
    <section class="panel"><div class="panel-head"><h3>Tagesquiz</h3><button class="linkbtn" data-go="quiz">${q?.done?"Ansehen":"Spielen"}</button></div>
      ${q?.done?`<div class="row" style="align-items:flex-end;gap:10px"><div class="stat num">${q.score}/${QPD}</div><div class="muted">richtig</div></div>`:`<div class="empty" style="padding:4px 0"><strong>${QPD} Fragen Allgemeinwissen warten.</strong>Serie: ${streak()} ${streak()===1?"Tag":"Tage"}</div>`}
    </section>
  </div>
  <details class="panel" id="bk" style="margin-top:28px"><summary style="cursor:pointer;font-weight:600">Backup</summary>
    <p class="muted" style="font-size:.88rem;max-width:62ch">Deine Daten liegen nur auf diesem Gerät. Sichere sie ab und zu als Datei, zum Beispiel in iCloud Drive. Mit der Datei kannst du alles wiederherstellen, auch auf einem neuen iPhone.${lastBackup()?` Letztes Backup: ${fmtDate(lastBackup())}.`:""}</p>
    <div class="row"><button class="btn primary" id="bk-save">Backup sichern</button><label class="btn" for="bk-file">Backup laden</label><input type="file" id="bk-file" accept=".json,application/json" hidden></div>
    <div id="bk-confirm" class="row" style="margin-top:12px" hidden><span>Alle aktuellen Daten durch das Backup ersetzen?</span><button class="btn primary sm" id="bk-yes">Ersetzen</button><button class="btn sm" id="bk-no">Abbrechen</button></div>
  </details>`;
};
A.heute=m=>{
  bindCommon(m);
  $("#bk-jump")&&($("#bk-jump").onclick=()=>{const d=$("#bk");d.open=true;d.scrollIntoView({behavior:"smooth"})});
  $("#bk-save").onclick=saveBackup;
  let pendingData=null;
  $("#bk-file").onchange=async e=>{
    const f=e.target.files[0]; e.target.value=""; if(!f) return;
    try{ const d=JSON.parse(await f.text()); if(!d||typeof d!=="object"||!Array.isArray(d.timetable)) throw 0; pendingData=d; $("#bk-confirm").hidden=false }
    catch(err){ toast("Diese Datei ist kein Backup von Mein Semester.") }
  };
  $("#bk-no").onclick=()=>{pendingData=null;$("#bk-confirm").hidden=true};
  $("#bk-yes").onclick=()=>{ if(!pendingData) return; Object.keys(S).forEach(k=>delete S[k]); Object.assign(S,defaults(),pendingData); normalize(); save(); toast("Backup wiederhergestellt"); render() };
};
const lastBackup=()=>{ try{ return localStorage.getItem(KEY+".backup")||"" }catch(e){ return "" } };
function backupDue(){ const has=S.timetable.length+S.todos.length+S.exams.length>0; const l=lastBackup(); return has&&(!l||daysUntil(l)<-14) }
async function saveBackup(){
  const name=`mein-semester-backup-${todayISO()}.json`, txt=JSON.stringify(S);
  const file=new File([txt],name,{type:"application/json"});
  const mark=()=>{ try{ localStorage.setItem(KEY+".backup",todayISO()) }catch(e){} };
  // iPhone: über das Teilen-Menü in „Dateien“ sichern; sonst normaler Download
  if(navigator.canShare?.({files:[file]})){
    try{ await navigator.share({files:[file],title:"Mein Semester Backup"}); mark(); toast("Backup gesichert"); render(); return }
    catch(e){ if(e?.name==="AbortError") return }
  }
  const a=document.createElement("a"); a.href=URL.createObjectURL(file); a.download=name; document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove() },1500); mark(); toast("Backup gespeichert"); render();
}
function bindCommon(m){
  m.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
  m.querySelectorAll("[data-add-water]").forEach(b=>b.onclick=()=>{addWater(+b.dataset.addWater)});
  m.querySelectorAll("[data-todo-check]").forEach(c=>c.onchange=()=>{const t=S.todos.find(x=>x.id===c.dataset.todoCheck);if(t){t.done=c.checked;t.doneAt=c.checked?todayISO():null;save();render()}});
  m.querySelectorAll("[data-todo-edit]").forEach(b=>b.onclick=()=>editTodo(S.todos.find(x=>x.id===b.dataset.todoEdit)));
}

/* ---------- Stundenplan ---------- */
let weekOffset=0, ttBusy=false, ttMsg="", ttPreview=null, ttWarn=[], ttPhoto="";
R.stundenplan=()=>{
  const mon=addDays(mondayOf(new Date()),weekOffset*7), sun=addDays(mon,6);
  const days=[0,1,2,3,4];
  const wk=[0,1,2,3,4,5,6].map(i=>iso(addDays(mon,i)));
  if(S.timetable.some(t=>+t.day===5)||S.exams.concat(S.events).some(e=>e.date===wk[5])) days.push(5);
  if(S.timetable.some(t=>+t.day===6)||S.exams.concat(S.events).some(e=>e.date===wk[6])) {if(!days.includes(5))days.push(5);days.push(6)}
  const timed=[...S.timetable.map(t=>[toMin(t.start),toMin(t.end)]),...S.exams.concat(S.events).filter(e=>wk.includes(e.date)&&e.time).map(e=>[toMin(e.time),toMin(e.time)+(+e.dur||90)])].filter(x=>x[0]!=null);
  let h0=8,h1=18; timed.forEach(([a,b])=>{h0=Math.min(h0,Math.floor(a/60));h1=Math.max(h1,Math.ceil((b||a+60)/60))});
  const PX=0.9, H=(h1-h0)*60*PX, ts=todayISO();
  const hours=[];for(let h=h0;h<=h1;h++)hours.push(h);
  const lanes=list=>{const s=[...list].sort((a,b)=>a.s-b.s);const ends=[];s.forEach(x=>{let l=ends.findIndex(e=>e<=x.s);if(l<0){l=ends.length;ends.push(0)}ends[l]=x.e;x.l=l});s.forEach(x=>x.n=s.filter(y=>y.s<x.e&&y.e>x.s).reduce((m,y)=>Math.max(m,y.l+1),1));return s};
  const cols=days.map(d=>{
    const date=wk[d];
    const items=[
      ...S.timetable.filter(t=>+t.day===d).map(t=>({s:toMin(t.start),e:toMin(t.end)||toMin(t.start)+90,html:`<button class="blk k-${esc(t.kind||"Sonstiges")}" data-tt="${t.id}" style="__POS__"><b>${esc(t.title)}</b>${esc(t.start)}–${esc(t.end)}${t.room?"<br>"+esc(t.room):""}</button>`})),
      ...S.exams.filter(e=>e.date===date&&e.time).map(e=>({s:toMin(e.time),e:toMin(e.time)+(+e.dur||90),html:`<button class="blk exam" data-exam="${e.id}" style="__POS__"><b>Prüfung: ${esc(e.subject)}</b>${esc(e.time)}${e.room?" · "+esc(e.room):""}</button>`})),
      ...S.events.filter(e=>e.date===date&&e.time).map(e=>({s:toMin(e.time),e:toMin(e.time)+(+e.dur||60),html:`<button class="blk ev" data-ev="${e.id}" style="__POS__"><b>${esc(e.title)}</b>${esc(e.time)}</button>`}))
    ];
    const laid=lanes(items).map(x=>x.html.replace("__POS__",`top:${(x.s-h0*60)*PX}px;height:${Math.max(22,(x.e-x.s)*PX-2)}px;left:calc(${x.l/x.n*100}% + 3px);width:calc(${100/x.n}% - 6px)`)).join("");
    const now=new Date(); const nowM=now.getHours()*60+now.getMinutes();
    const nl=date===ts&&nowM>=h0*60&&nowM<=h1*60?`<div class="nowline" style="top:${(nowM-h0*60)*PX}px"></div>`:"";
    return {date,d,laid,nl};
  });
  const allday=cols.map(c=>`<div class="allday" style="border-left:1px solid var(--line)">${S.exams.filter(e=>e.date===c.date&&!e.time).map(e=>`<button class="chip" data-exam="${e.id}">Prüfung: ${esc(e.subject)}</button>`).join("")}${S.events.filter(e=>e.date===c.date&&!e.time).map(e=>`<button class="chip ev" data-ev="${e.id}">${esc(e.title)}</button>`).join("")}</div>`).join("");
  const gcols=`56px repeat(${days.length},minmax(0,1fr))`;
  return `<div class="head"><div><div class="eyebrow">Stundenplan</div><h1>KW ${kw(mon)}</h1><div class="sub num">${mon.getDate()}. ${MONTHS[mon.getMonth()].slice(0,3)}. – ${sun.getDate()}. ${MONTHS[sun.getMonth()].slice(0,3)}. ${sun.getFullYear()}</div></div>
    <div class="row"><button class="btn" id="wk-prev" aria-label="Vorige Woche">←</button><button class="btn" id="wk-now" ${weekOffset===0?"disabled":""}>Diese Woche</button><button class="btn" id="wk-next" aria-label="Nächste Woche">→</button><button class="btn primary" id="tt-add">+ Veranstaltung</button></div></div>
  ${ttUploadPanel()}
  ${S.timetable.length||cols.some(c=>c.laid)||allday.includes("<button")?`<div class="week-wrap"><div class="week" style="grid-template-columns:${gcols}">
    <div class="dh"></div>${cols.map(c=>`<div class="dh ${c.date===ts?"today":""}">${DS[c.d]}<span class="d num">${parseISO(c.date).getDate()}</span></div>`).join("")}
    <div class="allday"></div>${allday}
    <div class="hours" style="height:${H}px">${hours.map(h=>`<span style="top:${(h-h0)*60*PX}px">${pad(h)}:00</span>`).join("")}</div>
    ${cols.map(c=>`<div class="col" style="height:${H}px">${hours.map(h=>`<div class="hl" style="top:${(h-h0)*60*PX}px"></div>`).join("")}${c.laid}${c.nl}</div>`).join("")}
  </div></div>
  <div class="legend"><span><i style="background:var(--wine);border-color:var(--wine)"></i>Vorlesung</span><span><i style="background:var(--paper)"></i>Übung</span><span><i style="background:var(--wine-soft);border-style:dashed"></i>Praktikum</span><span><i style="background:var(--ink);border-color:var(--ink)"></i>Prüfung</span><span><i style="background:var(--wash);border-color:var(--line)"></i>Termin</span><span>Tippe auf einen Eintrag, um ihn zu ändern.</span></div>`:""}`;
};
function kw(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y)/864e5+1)/7)}
function ttUploadPanel(){
  if(ttPreview) return `<section class="panel" style="margin-bottom:20px"><div class="panel-head"><h3>${ttPreview.length} Veranstaltungen erkannt</h3></div>
    ${ttWarn.length?`<div class="banner">${ttWarn.map(esc).join(" ")}</div>`:""}
    <div class="grid g2" style="align-items:start"><ul class="list">${ttPreview.map((t,i)=>`<li><span class="time">${DS[t.day]} ${esc(t.start)}–${esc(t.end)}</span><div class="grow">${esc(t.title)} <span class="muted">${esc([t.kind,t.room].filter(Boolean).join(" · "))}</span></div><button class="xbtn" data-ttp-edit="${i}" aria-label="Bearbeiten">✎</button><button class="xbtn" data-ttp-del="${i}" aria-label="Entfernen">×</button></li>`).join("")}</ul>
    ${ttPhoto?`<img src="${ttPhoto}" alt="Dein hochgeladener Stundenplan" style="border:1px solid var(--line);border-radius:8px">`:""}</div>
    <p class="muted" style="font-size:.85rem">Vergleiche die Einträge mit deinem Plan. Fehlerhafte Zeilen korrigierst du mit ✎, überflüssige entfernst du mit ×. Fehlende trägst du danach mit „+ Veranstaltung“ nach.</p>
    <div class="row"><button class="btn primary" id="tt-replace">${S.timetable.length?"Plan ersetzen":"Übernehmen"}</button>${S.timetable.length?'<button class="btn" id="tt-merge">Zum Plan hinzufügen</button>':""}<button class="btn ghost" id="tt-discard">Verwerfen</button></div></section>`;
  const has=S.timetable.length>0;
  return `<section class="${has?"":"drop"}" id="tt-drop" style="margin-bottom:20px">
    ${has?`<div class="row"><label class="btn" for="tt-file">Neuen Plan einlesen</label><button class="btn ghost" id="tt-clear">Plan leeren</button><span class="muted" style="font-size:.85rem">${esc(ttMsg)}</span>${ttBusy?'<span class="spin"></span> <span id="tt-prog" class="muted">Plan wird gelesen …</span>':""}</div>`
    :`<h2>Lade deinen Stundenplan hoch</h2><p class="muted" style="margin:0;max-width:52ch">Ein Foto, Screenshot oder PDF reicht. Die App liest die Veranstaltungen direkt auf deinem Gerät aus und baut daraus dein Wochenraster. Danach kannst du jeden Eintrag bearbeiten.</p>
      <div class="row" style="justify-content:center"><label class="btn primary" for="tt-file">Foto oder PDF auswählen</label><button class="btn" id="tt-manual">Von Hand eintragen</button></div>
      ${ttBusy?'<div><span class="spin"></span> <span id="tt-prog">Plan wird gelesen …</span></div>':""}${ttMsg?`<div class="muted">${esc(ttMsg)}</div>`:""}`}
    <input type="file" id="tt-file" accept="image/*,.heic,.heif,application/pdf,.pdf" hidden>
  </section>`;
}
A.stundenplan=m=>{
  $("#wk-prev").onclick=()=>{weekOffset--;render()};
  $("#wk-next").onclick=()=>{weekOffset++;render()};
  $("#wk-now").onclick=()=>{weekOffset=0;render()};
  $("#tt-add").onclick=()=>editClass();
  $("#tt-manual")&&($("#tt-manual").onclick=()=>editClass());
  $("#tt-clear")&&($("#tt-clear").onclick=e=>{const b=e.currentTarget;if(b.dataset.sure){S.timetable=[];save();render()}else{b.dataset.sure=1;b.textContent="Wirklich alles löschen?"}});
  m.querySelectorAll("[data-tt]").forEach(b=>b.onclick=()=>editClass(S.timetable.find(x=>x.id===b.dataset.tt)));
  m.querySelectorAll("[data-exam]").forEach(b=>b.onclick=()=>editExam(S.exams.find(x=>x.id===b.dataset.exam)));
  m.querySelectorAll("[data-ev]").forEach(b=>b.onclick=()=>editEvent(S.events.find(x=>x.id===b.dataset.ev)));
  if(ttPreview){
    $("#tt-replace").onclick=()=>{S.timetable=ttPreview;ttPreview=null;ttMsg="";save();render();toast("Stundenplan übernommen")};
    $("#tt-merge")&&($("#tt-merge").onclick=()=>{S.timetable=S.timetable.concat(ttPreview);ttPreview=null;ttMsg="";save();render()});
    $("#tt-discard").onclick=()=>{ttPreview=null;render()};
    m.querySelectorAll("[data-ttp-del]").forEach(b=>b.onclick=()=>{ttPreview.splice(+b.dataset.ttpDel,1);if(!ttPreview.length)ttPreview=null;render()});
    m.querySelectorAll("[data-ttp-edit]").forEach(b=>b.onclick=()=>editClass(ttPreview[+b.dataset.ttpEdit],true));
    return;
  }
  const inp=$("#tt-file"); if(inp) inp.onchange=()=>inp.files[0]&&readTimetable(inp.files[0]);
  const drop=$("#tt-drop");
  if(drop&&!S.timetable.length){
    drop.ondragover=e=>{e.preventDefault();drop.classList.add("drag")};
    drop.ondragleave=()=>drop.classList.remove("drag");
    drop.ondrop=e=>{e.preventDefault();drop.classList.remove("drag");const f=e.dataTransfer.files[0];if(f&&(f.type.startsWith("image/")||isPdf(f)))readTimetable(f)};
  }
};
async function readTimetable(file){
  ttBusy=true; ttMsg=""; ttWarn=[]; if(ttPhoto){URL.revokeObjectURL(ttPhoto);ttPhoto=""} render();
  try{
    let words=[];
    if(isPdf(file)){
      setProgress("tt-prog","PDF wird gelesen …");
      const doc=await openPdf(file);
      const page=await doc.getPage(1);
      words=await pdfWords(page);
      if(words.length<15){ // eingescanntes PDF: Seite als Bild erkennen
        setProgress("tt-prog","Texterkennung wird geladen …");
        const img=await renderPdfPage(page); ttPhoto=URL.createObjectURL(img);
        words=(await ocr(img,p=>setProgress("tt-prog","Text wird erkannt … "+pctText(p)))).words;
      }
    }else{
      setProgress("tt-prog","Texterkennung wird geladen … (beim ersten Mal einige MB)");
      const img=await shrinkImage(file); ttPhoto=URL.createObjectURL(img);
      words=(await ocr(img,p=>setProgress("tt-prog","Text wird erkannt … "+pctText(p)))).words;
    }
    const res=Importer.parseTimetable(words);
    ttWarn=res.warnings||[];
    const ok=(res.entries||[]).filter(e=>e&&e.title&&/^\d{1,2}:\d{2}$/.test(e.start||"")&&Number.isInteger(+e.day)&&+e.day>=0&&+e.day<=6).map(e=>({id:uid(),day:+e.day,start:normT(e.start),end:/^\d{1,2}:\d{2}$/.test(e.end||"")?normT(e.end):addMin(normT(e.start),90),title:String(e.title).slice(0,80),room:String(e.room||"").slice(0,40),kind:["Vorlesung","Übung","Praktikum","Sonstiges"].includes(e.kind)?e.kind:"Sonstiges",note:String(e.note||"").slice(0,120)}));
    if(!ok.length) ttMsg="Im Plan wurden keine Veranstaltungen erkannt. Versuche ein gerades, scharfes Foto ohne Schatten oder trage den Plan mit „+ Veranstaltung“ von Hand ein.";
    else ttPreview=ok;
  }catch(e){ console.error(e); ttMsg=navigator.onLine===false?"Für das erste Einlesen braucht die App einmal Internet, um die Texterkennung zu laden.":"Das Einlesen hat nicht geklappt. Versuche ein anderes Foto oder trage den Plan von Hand ein." }
  ttBusy=false; render();
}
const normT=t=>{const [h,m]=t.split(":");return pad(+h)+":"+pad(+m)};
const addMin=(t,n)=>{const v=toMin(t)+n;return pad(Math.floor(v/60)%24)+":"+pad(v%60)};
function editClass(c,preview){
  openForm({title:c?"Veranstaltung bearbeiten":"Neue Veranstaltung",values:c||{},fields:[
    {k:"title",label:"Fach",req:1},
    {k:"day",label:"Tag",type:"select",options:DAYS.map((d,i)=>[i,d]),def:0,half:1},
    {k:"kind",label:"Art",type:"select",options:["Vorlesung","Übung","Praktikum","Sonstiges"],half:1},
    {k:"start",label:"Beginn",type:"time",def:"08:15",req:1,half:1},
    {k:"end",label:"Ende",type:"time",def:"09:45",req:1,half:1},
    {k:"room",label:"Raum"},
    {k:"note",label:"Notiz (Dozent, Rhythmus …)"}
  ],onSave:o=>{ if(toMin(o.end)<=toMin(o.start)){toast("Das Ende muss nach dem Beginn liegen.");return false}
    o.day=+o.day; if(c)Object.assign(c,o); else S.timetable.push({id:uid(),...o}); if(!preview) save(); render() },
  onDelete:c&&!preview?()=>{S.timetable=S.timetable.filter(x=>x!==c);save();render()}:null});
}

/* ---------- Kalender & Prüfungen ---------- */
let calMonth=(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1)})(), calSel=todayISO();
R.kalender=()=>{
  const first=calMonth, start=addDays(first,-dow(first)), ts=todayISO();
  const cells=[];for(let i=0;i<42;i++)cells.push(addDays(start,i));
  const rows=cells[35].getMonth()!==first.getMonth()?35:42;
  const sel=itemsOn(calSel);
  const ups=upcomingExams(), past=S.exams.filter(e=>daysUntil(e.date)<0).sort((a,b)=>b.date.localeCompare(a.date));
  const dayHtml=d=>{const s=iso(d),it=itemsOn(s);const show=[
      ...it.exams.map(e=>`<span class="it exam">${esc(e.subject)}</span>`),
      ...it.events.map(e=>`<span class="it ev">${esc(e.title)}</span>`),
      ...(daysUntil(s)>=0?it.sport.map(x=>`<span class="it sport">${esc(x.name)}</span>`):[]),
      ...it.todos.map(t=>`<span class="it todo">${esc(t.text)}</span>`)];
    const more=show.length>3?`<span class="muted" style="font-size:.68rem">+${show.length-3}</span>`:"";
    return `<button class="day ${d.getMonth()!==first.getMonth()?"out":""} ${s===ts?"today":""} ${s===calSel?"sel":""}" data-day="${s}" aria-label="${fmtDate(s)}"><span class="n">${d.getDate()}</span>${show.slice(0,3).join("")}${more}</button>`};
  return `<div class="head"><div><div class="eyebrow">Kalender</div><h1>${MONTHS[first.getMonth()]} <span class="muted" style="font-style:italic">${first.getFullYear()}</span></h1></div>
    <div class="row"><button class="btn" id="m-prev" aria-label="Voriger Monat">←</button><button class="btn" id="m-now">Heute</button><button class="btn" id="m-next" aria-label="Nächster Monat">→</button><button class="btn" id="ev-add">+ Termin</button><button class="btn primary" id="ex-add">+ Prüfung</button></div></div>
  <div class="cal-layout">
    <div style="min-width:0">
      <div class="month">${DS.map(d=>`<div class="wd">${d}</div>`).join("")}${cells.slice(0,rows).map(dayHtml).join("")}</div>
      <section class="panel" style="margin-top:20px"><div class="panel-head"><h3>${fmtDate(calSel)}</h3><button class="btn sm" id="ev-add-day">+ Termin an diesem Tag</button></div>
        ${(()=>{const L=[
          ...sel.exams.map(e=>`<li><span class="time">${esc(e.time||"ganztags")}</span><div class="grow"><b>${esc(e.subject)}</b> <span class="pill solid">Prüfung</span>${e.room?`<div class="muted" style="font-size:.82rem">${esc(e.room)}</div>`:""}</div><button class="xbtn" data-exam="${e.id}" aria-label="Bearbeiten">✎</button></li>`),
          ...sel.events.map(e=>`<li><span class="time">${esc(e.time||"ganztags")}</span><div class="grow">${esc(e.title)}${e.note?`<div class="muted" style="font-size:.82rem">${esc(e.note)}</div>`:""}</div><button class="xbtn" data-ev="${e.id}" aria-label="Bearbeiten">✎</button></li>`),
          ...sel.classes.map(c=>`<li><span class="time">${esc(c.start)}–${esc(c.end)}</span><div class="grow">${esc(c.title)} <span class="muted">${esc([c.kind,c.room].filter(Boolean).join(" · "))}</span></div></li>`),
          ...sel.sport.map(x=>`<li><span class="time">Training</span><div class="grow">${esc(x.name)}</div></li>`),
          ...sel.todos.map(todoLi)];
          return L.length?`<ul class="list">${L.join("")}</ul>`:`<div class="empty">An diesem Tag ist nichts eingetragen.</div>`})()}
      </section>
    </div>
    <aside class="panel exam-col"><div class="panel-head"><h3>Prüfungen</h3><span class="pill">${ups.length} offen</span></div>
      ${ups.length?ups.map(examRow).join(""):`<div class="empty"><strong>Noch keine Prüfungen.</strong>Mit „+ Prüfung“ legst du die erste an. Sie erscheint dann im Kalender, im Stundenplan und hier mit Countdown.</div>`}
      ${past.length?`<details style="margin-top:12px"><summary class="muted" style="cursor:pointer;font-size:.85rem">${past.length} vergangen</summary>${past.map(examRow).join("")}</details>`:""}
    </aside>
  </div>`;
};
function examRow(e){const n=daysUntil(e.date);return `<div class="ex ${n<0?"past":""}"><div class="cd num">${n<0?"✓":n===0?"!":n}<small>${n<0?"vorbei":n===0?"heute":n===1?"Tag":"Tage"}</small></div><div style="min-width:0"><div style="font-weight:600">${esc(e.subject)}</div><div class="muted num" style="font-size:.82rem">${fmtDate(e.date)}${e.time?" · "+esc(e.time):""}${e.room?" · "+esc(e.room):""}</div>${e.grade?`<div style="font-size:.82rem">Note: ${esc(e.grade)}</div>`:""}</div><button class="xbtn" data-exam="${e.id}" aria-label="Bearbeiten">✎</button></div>`}
A.kalender=m=>{
  bindCommon(m);
  $("#m-prev").onclick=()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()-1,1);render()};
  $("#m-next").onclick=()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()+1,1);render()};
  $("#m-now").onclick=()=>{const d=new Date();calMonth=new Date(d.getFullYear(),d.getMonth(),1);calSel=todayISO();render()};
  $("#ex-add").onclick=()=>editExam(null,calSel);
  $("#ev-add").onclick=()=>editEvent(null,calSel);
  $("#ev-add-day").onclick=()=>editEvent(null,calSel);
  m.querySelectorAll("[data-day]").forEach(b=>b.onclick=()=>{calSel=b.dataset.day;const d=parseISO(calSel);if(d.getMonth()!==calMonth.getMonth())calMonth=new Date(d.getFullYear(),d.getMonth(),1);render()});
  m.querySelectorAll("[data-exam]").forEach(b=>b.onclick=()=>editExam(S.exams.find(x=>x.id===b.dataset.exam)));
  m.querySelectorAll("[data-ev]").forEach(b=>b.onclick=()=>editEvent(S.events.find(x=>x.id===b.dataset.ev)));
};
function editExam(e,date){
  openForm({title:e?"Prüfung bearbeiten":"Neue Prüfung",values:e||{date:date||todayISO()},fields:[
    {k:"subject",label:"Fach",req:1},
    {k:"date",label:"Datum",type:"date",req:1,half:1},{k:"time",label:"Uhrzeit",type:"time",half:1},
    {k:"dur",label:"Dauer (Minuten)",type:"number",def:90,min:0,step:5,half:1},{k:"room",label:"Raum",half:1},
    {k:"notes",label:"Notizen (Stoff, Hilfsmittel …)",type:"textarea"},
    ...(e&&daysUntil(e.date)<0?[{k:"grade",label:"Note"}]:[])
  ],onSave:o=>{if(e)Object.assign(e,o);else S.exams.push({id:uid(),...o});save();render()},
  onDelete:e?()=>{S.exams=S.exams.filter(x=>x!==e);save();render()}:null});
}
function editEvent(e,date){
  openForm({title:e?"Termin bearbeiten":"Neuer Termin",values:e||{date:date||todayISO()},fields:[
    {k:"title",label:"Titel",req:1},
    {k:"date",label:"Datum",type:"date",req:1,half:1},{k:"time",label:"Uhrzeit (leer = ganztags)",type:"time",half:1},
    {k:"dur",label:"Dauer (Minuten)",type:"number",def:60,min:0,step:5},
    {k:"note",label:"Notiz"}
  ],onSave:o=>{if(e)Object.assign(e,o);else S.events.push({id:uid(),...o});save();render()},
  onDelete:e?()=>{S.events=S.events.filter(x=>x!==e);save();render()}:null});
}

/* ---------- To-Do ---------- */
let todoTab="offen";
const todoSort=(a,b)=>(b.prio-a.prio)||((a.due||"9999").localeCompare(b.due||"9999"))||a.created-b.created;
function todoLi(t){
  const n=t.due?daysUntil(t.due):null;
  const dueTxt=t.due?(n===0?"heute":n===1?"morgen":n<0?`seit ${-n} ${n===-1?"Tag":"Tagen"} fällig`:fmtDate(t.due)):"";
  return `<li class="${t.done?"done":""}"><input type="checkbox" class="check" data-todo-check="${t.id}" ${t.done?"checked":""} aria-label="Erledigt"><span class="prio p${t.prio}" title="Priorität"></span><div class="grow"><div class="txt">${esc(t.text)}</div>${t.cat?`<div class="muted" style="font-size:.78rem">${esc(t.cat)}</div>`:""}</div>${dueTxt?`<span class="due ${n<0&&!t.done?"over":""}">${dueTxt}</span>`:""}<button class="xbtn" data-todo-edit="${t.id}" aria-label="Bearbeiten">✎</button></li>`;
}
R.todo=()=>{
  const open=S.todos.filter(t=>!t.done).sort(todoSort), done=S.todos.filter(t=>t.done).sort((a,b)=>(b.doneAt||"").localeCompare(a.doneAt||""));
  const ts=todayISO();
  const groups=[["Überfällig",open.filter(t=>t.due&&t.due<ts)],["Heute",open.filter(t=>t.due===ts)],["Diese Woche",open.filter(t=>t.due&&t.due>ts&&daysUntil(t.due)<=7)],["Später",open.filter(t=>t.due&&daysUntil(t.due)>7)],["Ohne Datum",open.filter(t=>!t.due)]].filter(g=>g[1].length);
  return `<div class="head"><div><div class="eyebrow">To-Do</div><h1>${open.length} offen</h1><div class="sub">${done.filter(t=>t.doneAt===ts).length} heute erledigt</div></div></div>
  <form class="todo-add" id="todo-form"><input class="field" type="text" id="todo-text" placeholder="Neue Aufgabe, z. B. Übungsblatt 5 abgeben" required><input class="field" type="date" id="todo-due" aria-label="Fällig am"><select class="field" id="todo-prio" aria-label="Priorität"><option value="1">Niedrig</option><option value="2" selected>Normal</option><option value="3">Hoch</option></select><button class="btn primary" type="submit">Hinzufügen</button></form>
  <div class="tabs" role="tablist"><button class="tab" role="tab" data-tab="offen" aria-selected="${todoTab==="offen"}">Offen</button><button class="tab" role="tab" data-tab="erledigt" aria-selected="${todoTab==="erledigt"}">Erledigt (${done.length})</button></div>
  ${todoTab==="offen"?(groups.length?groups.map(([g,l])=>`<div class="eyebrow" style="margin-top:18px">${g}</div><ul class="list">${l.map(todoLi).join("")}</ul>`).join(""):`<div class="empty"><strong>Keine offenen Aufgaben.</strong>Tippe oben eine Aufgabe ein. Mit Datum erscheint sie auch im Kalender.</div>`)
  :(done.length?`<ul class="list">${done.map(todoLi).join("")}</ul><button class="btn ghost" id="todo-clear" style="margin-top:12px">Erledigte löschen</button>`:`<div class="empty">Noch nichts erledigt.</div>`)}`;
};
A.todo=m=>{
  bindCommon(m);
  $("#todo-form").onsubmit=e=>{e.preventDefault();const text=$("#todo-text").value.trim();if(!text)return;S.todos.push({id:uid(),text,due:$("#todo-due").value||"",prio:+$("#todo-prio").value,done:false,created:Date.now()});save();render();$("#todo-text").focus()};
  m.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{todoTab=b.dataset.tab;render()});
  $("#todo-clear")&&($("#todo-clear").onclick=()=>{S.todos=S.todos.filter(t=>!t.done);save();render()});
};
function editTodo(t){ if(!t)return;
  openForm({title:"Aufgabe bearbeiten",values:t,fields:[{k:"text",label:"Aufgabe",req:1},{k:"due",label:"Fällig am",type:"date",half:1},{k:"prio",label:"Priorität",type:"select",options:[[1,"Niedrig"],[2,"Normal"],[3,"Hoch"]],half:1},{k:"cat",label:"Fach / Bereich"}],
  onSave:o=>{o.prio=+o.prio;Object.assign(t,o);save();render()},onDelete:()=>{S.todos=S.todos.filter(x=>x!==t);save();render()}});
}

/* ---------- Sport ---------- */
let spFiles=[], spBusy=false, spMsg="", spThumbs=[];
function isSportDone(date,day){const d=S.sport.done[date];return !!d&&(day.exercises||[]).length>0&&(day.exercises||[]).every((_,i)=>d.includes(i))}
function nextTraining(){const p=S.sport.plan;if(!p?.days?.length)return null;for(let i=1;i<=7;i++){const d=addDays(new Date(),i);const x=p.days.find(y=>+y.day===dow(d));if(x)return `${DAYS[dow(d)]}: ${x.name}`}return null}
R.sport=()=>{
  const p=S.sport.plan, ts=todayISO(), wd=dow(new Date());
  const up=`<section class="drop" id="sp-drop" style="margin-bottom:24px">
    <h2>${p?"Neuen Plan erstellen":"Dein Trainingsplan aus PDF-Seiten"}</h2>
    <p class="muted" style="margin:0;max-width:56ch">Lade die PDF-Seiten mit den Übungen hoch (oder Fotos davon). Die App liest Übungen, Sätze und Wiederholungen heraus und verteilt sie auf deine Woche.</p>
    ${spThumbs.length?`<div class="thumbs">${spThumbs.map(u=>`<img src="${u}" alt="Hochgeladene Seite">`).join("")}</div>`:""}
    <div class="row" style="justify-content:center"><label class="btn ${spFiles.length?"":"primary"}" for="sp-file">${spFiles.length?"Andere Dateien wählen":"PDF oder Fotos auswählen"}</label></div>
    <input type="file" id="sp-file" accept="application/pdf,image/*,.heic,.heif" multiple hidden>
    ${spFiles.length?`<div style="width:100%;max-width:520px;display:flex;flex-direction:column;gap:10px;text-align:left">
      <div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="muted" style="font-size:.82rem">Trainingstage pro Woche<select class="field" id="sp-days" style="width:100%">${[2,3,4,5,6].map(n=>`<option ${n===3?"selected":""}>${n}</option>`).join("")}</select></label>
      <label class="muted" style="font-size:.82rem">Ziel<select class="field" id="sp-goal" style="width:100%"><option>Muskelaufbau</option><option>Kraft</option><option>Ausdauer</option><option>Allgemeine Fitness</option><option>Abnehmen</option></select></label></div>
      <fieldset style="border:0;padding:0;margin:0"><legend class="muted" style="font-size:.82rem;margin-bottom:6px">An diesen Tagen kann ich nicht trainieren</legend><div class="row" style="gap:6px">${DS.map((d,i)=>`<label class="daychip"><input type="checkbox" class="sp-block" value="${i}"><span>${d}</span></label>`).join("")}</div></fieldset>
      <button class="btn primary" id="sp-go" ${spBusy?"disabled":""} style="align-self:center">${spBusy?'<span class="spin"></span> <span id="sp-prog">Plan wird erstellt …</span>':"Trainingsplan erstellen"}</button></div>`:""}
    ${spMsg?`<div class="muted">${esc(spMsg)}</div>`:""}
  </section>`;
  if(!p) return `<div class="head"><div><div class="eyebrow">Sport</div><h1>Training</h1></div></div>${up}`;
  const sorted=[...p.days].sort((a,b)=>a.day-b.day);
  const thisWeek=[0,1,2,3,4,5,6].map(i=>iso(addDays(mondayOf(new Date()),i)));
  const doneCount=sorted.filter(d=>isSportDone(thisWeek[d.day],d)).length;
  return `<div class="head"><div><div class="eyebrow">Sport</div><h1>${esc(p.title||"Trainingsplan")}</h1><div class="sub">${doneCount} von ${sorted.length} Einheiten diese Woche erledigt</div></div><div class="row"><button class="btn ghost" id="sp-new">Neuen Plan erstellen</button></div></div>
  ${p.notes?`<p style="max-width:68ch;margin:0 0 20px">${esc(p.notes)}</p>`:""}
  <div class="panel">${sorted.map((d,di)=>{const date=thisWeek[d.day],isT=+d.day===wd,dn=S.sport.done[date]||[];
    return `<div class="wday ${isT?"today":""}"><div class="panel-head" style="margin-bottom:8px"><div><div class="eyebrow">${DAYS[d.day]}${isT?" · heute":""}</div><h2>${esc(d.name)}</h2>${d.focus?`<div class="muted" style="font-size:.88rem">${esc(d.focus)}</div>`:""}</div>${isSportDone(date,d)?'<span class="pill ok">Erledigt</span>':""}</div>
    <table class="ex-t"><tbody>${(d.exercises||[]).map((x,i)=>`<tr><td style="width:28px"><input type="checkbox" class="check" data-sp="${date}|${i}" ${dn.includes(i)?"checked":""} aria-label="${esc(x.name)} erledigt"></td><td><button class="linkbtn" style="color:var(--ink);font-weight:600;text-align:left" data-spedit="${di}|${i}">${esc(x.name)}</button>${x.notes?`<div class="muted" style="font-size:.8rem">${esc(x.notes)}</div>`:""}</td><td class="sr">${esc([x.sets&&x.reps?`${x.sets} × ${x.reps}`:x.sets||x.reps||""].join(""))}</td><td class="muted num" style="font-size:.8rem;white-space:nowrap">${x.rest?esc(x.rest)+" Pause":""}</td><td><button class="xbtn" data-spdel="${di}|${i}" aria-label="Übung entfernen">×</button></td></tr>`).join("")}</tbody></table>
    <button class="linkbtn" data-spadd="${di}" style="margin-top:8px">+ Übung</button></div>`}).join("")}</div>
  <div id="sp-new-wrap" hidden style="margin-top:24px">${up}</div>`;
};
A.sport=m=>{
  const f=$("#sp-file"); if(f) f.onchange=()=>pickSport([...f.files]);
  const drop=$("#sp-drop"); if(drop){drop.ondragover=e=>{e.preventDefault();drop.classList.add("drag")};drop.ondragleave=()=>drop.classList.remove("drag");drop.ondrop=e=>{e.preventDefault();drop.classList.remove("drag");pickSport([...e.dataTransfer.files])}}
  $("#sp-go")&&($("#sp-go").onclick=buildPlan);
  $("#sp-new")&&($("#sp-new").onclick=()=>{$("#sp-new-wrap").hidden=false;$("#sp-new-wrap").scrollIntoView({behavior:"smooth"})});
  if(spFiles.length&&$("#sp-new-wrap"))$("#sp-new-wrap").hidden=false;
  m.querySelectorAll("[data-sp]").forEach(c=>c.onchange=()=>{const [date,i]=c.dataset.sp.split("|");const arr=new Set(S.sport.done[date]||[]);c.checked?arr.add(+i):arr.delete(+i);S.sport.done[date]=[...arr];save();render()});
  m.querySelectorAll("[data-spdel]").forEach(b=>b.onclick=()=>{const [d,i]=b.dataset.spdel.split("|").map(Number);const day=[...S.sport.plan.days].sort((a,b)=>a.day-b.day)[d];day.exercises.splice(i,1);for(const k in S.sport.done){if(dow(parseISO(k))===+day.day)S.sport.done[k]=S.sport.done[k].filter(j=>j!==i).map(j=>j>i?j-1:j)}save();render()});
  m.querySelectorAll("[data-spedit]").forEach(b=>b.onclick=()=>{const [d,i]=b.dataset.spedit.split("|").map(Number);const day=[...S.sport.plan.days].sort((a,b)=>a.day-b.day)[d], x=day.exercises[i];openForm({title:"Übung bearbeiten",values:x,fields:[{k:"name",label:"Übung",req:1},{k:"sets",label:"Sätze",half:1},{k:"reps",label:"Wiederholungen / Dauer",half:1},{k:"rest",label:"Pause"},{k:"notes",label:"Hinweis"}],onSave:o=>{Object.assign(x,o);save();render()}})});
  m.querySelectorAll("[data-spadd]").forEach(b=>b.onclick=()=>{const day=[...S.sport.plan.days].sort((a,b)=>a.day-b.day)[+b.dataset.spadd];openForm({title:"Übung hinzufügen",fields:[{k:"name",label:"Übung",req:1},{k:"sets",label:"Sätze",half:1},{k:"reps",label:"Wiederholungen / Dauer",half:1},{k:"rest",label:"Pause"},{k:"notes",label:"Hinweis"}],onSave:o=>{(day.exercises=day.exercises||[]).push(o);save();render()}})});
};
function pickSport(files){
  spFiles=files.filter(f=>f.type==="application/pdf"||/\.pdf$/i.test(f.name)||f.type.startsWith("image/")||/\.(heic|heif)$/i.test(f.name));
  spThumbs.forEach(u=>URL.revokeObjectURL(u));
  spThumbs=spFiles.filter(f=>f.type.startsWith("image/")).slice(0,8).map(f=>URL.createObjectURL(f));
  spMsg=spFiles.length?`${spFiles.length} ${spFiles.length===1?"Datei":"Dateien"} ausgewählt${spFiles.some(isPdf)?" (PDF-Seiten werden beim Erstellen gelesen)":""}.`:"Bitte PDF- oder Bilddateien wählen.";
  render();
}
async function buildPlan(){
  const days=+$("#sp-days").value, goal=$("#sp-goal").value, blocked=[...document.querySelectorAll(".sp-block:checked")].map(x=>+x.value);
  if(7-blocked.length<days){ spMsg=`Bei ${blocked.length} gesperrten Tagen passen keine ${days} Trainingstage in die Woche.`; render(); return }
  spBusy=true; spMsg=""; render();
  try{
    const texts=[];
    for(const f of spFiles){
      if(isPdf(f)){
        const doc=await openPdf(f);
        for(let i=1;i<=Math.min(doc.numPages,30);i++){
          setProgress("sp-prog",`Seite ${i} von ${doc.numPages} wird gelesen …`);
          const page=await doc.getPage(i); let t=wordsToText(await pdfWords(page));
          if(t.replace(/[^A-Za-zÄÖÜäöüß]/g,"").length<40){ // eingescannte Seite
            const img=await renderPdfPage(page);
            t=wordsToText((await ocr(img,p=>setProgress("sp-prog",`Seite ${i}: Text wird erkannt … ${pctText(p)}`))).words);
          }
          texts.push(t);
        }
      }else{
        setProgress("sp-prog","Texterkennung wird geladen …");
        const img=await shrinkImage(f);
        texts.push(wordsToText((await ocr(img,p=>setProgress("sp-prog","Text wird erkannt … "+pctText(p)))).words));
      }
    }
    const res=Importer.parseTraining(texts.join("\n\f\n"),{daysPerWeek:days,goal,blocked});
    const okDays=(res?.days||[]).filter(d=>d&&Number.isInteger(+d.day)&&+d.day>=0&&+d.day<=6&&Array.isArray(d.exercises)&&d.exercises.length).map(d=>({day:+d.day,name:String(d.name||"Training").slice(0,60),focus:String(d.focus||"").slice(0,100),exercises:d.exercises.filter(x=>x&&x.name).map(x=>({name:String(x.name).slice(0,80),sets:String(x.sets??"").slice(0,10),reps:String(x.reps??"").slice(0,20),rest:String(x.rest??"").slice(0,20),notes:String(x.notes??"").slice(0,160)}))}));
    const uniq=[];okDays.forEach(d=>{if(!uniq.some(u=>u.day===d.day))uniq.push(d)});
    if(!uniq.length) throw {message:"In den Seiten wurden keine Übungen erkannt. Prüfe, ob die Seiten Übungen mit Sätzen und Wiederholungen enthalten (z. B. „Kniebeugen 3 x 10“)."};
    S.sport.plan={title:String(res.title||"Trainingsplan").slice(0,60),notes:[res.notes,...(res.warnings||[])].filter(Boolean).join(" ").slice(0,500),days:uniq,created:todayISO()};
    S.sport.done={}; save();
    spFiles=[]; spThumbs.forEach(u=>URL.revokeObjectURL(u)); spThumbs=[];
    toast("Trainingsplan erstellt. Du kannst jede Übung anpassen.");
  }catch(e){ console.error(e); spMsg=e?.message&&!(e instanceof Error)?e.message:(navigator.onLine===false?"Für das erste Einlesen braucht die App einmal Internet.":"Das Einlesen hat nicht geklappt. Versuche es mit einer anderen Datei.") }
  spBusy=false; render();
}

/* ---------- Trinken ---------- */
function addWater(v){const ts=todayISO();(S.water.log[ts]=S.water.log[ts]||[]).push(v);save();render();toast(`+ ${v} ml`)}
R.trinken=()=>{
  const ts=todayISO(), log=S.water.log[ts]||[], drunk=log.reduce((a,b)=>a+b,0), g=S.water.goal;
  const pct=Math.min(1,drunk/g), C=2*Math.PI*88;
  const week=[6,5,4,3,2,1,0].map(i=>{const d=addDays(new Date(),-i),s=iso(d);return {s,d,v:(S.water.log[s]||[]).reduce((a,b)=>a+b,0)}});
  const max=Math.max(g,...week.map(w=>w.v));
  const hit=week.filter(w=>w.v>=g).length;
  return `<div class="head"><div><div class="eyebrow">Trinken</div><h1>${drunk>=g?"Ziel erreicht":`Noch ${ml(g-drunk)}`}</h1><div class="sub">Tagesziel ${ml(g)} · <button class="linkbtn" id="w-goal">ändern</button></div></div></div>
  <div class="panel water">
    <div class="ring"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="none" stroke="var(--wine-soft)" stroke-width="12"/><circle cx="100" cy="100" r="88" fill="none" stroke="var(--wine)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}" style="transition:stroke-dashoffset .5s"/></svg>
      <div class="c"><div><div class="big num">${ml(drunk)}</div><div class="muted" style="font-size:.85rem">${Math.round(drunk/g*100)} % von ${ml(g)}</div></div></div></div>
    <div style="display:flex;flex-direction:column;gap:14px">
      <div class="row"><button class="btn primary" data-add-water="250">+ 250 ml Glas</button><button class="btn primary" data-add-water="500">+ 500 ml Flasche</button><button class="btn" data-add-water="330">+ 330 ml</button></div>
      <form class="row" id="w-custom"><input class="field num" id="w-ml" type="number" min="10" max="3000" step="10" placeholder="Menge in ml" style="width:150px" aria-label="Eigene Menge in ml"><button class="btn" type="submit">Hinzufügen</button></form>
      <div class="muted" style="font-size:.88rem">${log.length?`Heute ${log.length} ${log.length===1?"Eintrag":"Einträge"}: ${log.map(v=>v+" ml").join(" · ")}`:"Heute noch nichts eingetragen."}</div>
      ${log.length?'<div><button class="btn ghost sm" id="w-undo">Letzten Eintrag zurücknehmen</button></div>':""}
    </div>
  </div>
  <section class="panel" style="margin-top:20px"><div class="panel-head"><h3>Letzte 7 Tage</h3><span class="muted" style="font-size:.85rem">Ziel an ${hit} von 7 Tagen erreicht</span></div>
    <div class="bars">${week.map(w=>`<div class="bar ${w.s===ts?"today":""}"><span class="num">${w.v?(w.v/1000).toLocaleString("de-DE",{maximumFractionDigits:1}):""}</span><div class="b ${w.v>=g?"hit":""}" style="height:${w.v/max*110}px" title="${ml(w.v)}"></div><span>${DS[dow(w.d)]}</span></div>`).join("")}</div>
  </section>`;
};
A.trinken=m=>{
  bindCommon(m);
  $("#w-custom").onsubmit=e=>{e.preventDefault();const v=Math.round(+$("#w-ml").value);if(v>0&&v<=3000)addWater(v)};
  $("#w-undo")&&($("#w-undo").onclick=()=>{const l=S.water.log[todayISO()];if(l&&l.length){l.pop();save()}render()});
  $("#w-goal").onclick=()=>openForm({title:"Tagesziel",values:{goal:S.water.goal},fields:[{k:"goal",label:"Ziel in ml",type:"number",min:500,step:100}],onSave:o=>{const v=+o.goal;if(v>=500){S.water.goal=v;save();render()}else{toast("Mindestens 500 ml");return false}}});
};

/* ---------- Tagesquiz ---------- */
const QPD=5;
function seedRand(seed){let x=seed>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function todaysQuestions(dateStr){
  if(!QUIZ.length)return [];
  const [yy,mm,dd]=dateStr.split("-").map(Number);const dayNo=Date.UTC(yy,mm-1,dd)/864e5;
  const order=[...QUIZ.keys()]; const r=seedRand(20261206);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  const start=((dayNo*QPD)%order.length+order.length)%order.length;
  return Array.from({length:QPD},(_,i)=>order[(start+i)%order.length]);
}
function streak(){let n=0,d=new Date();if(!S.quiz[iso(d)]?.done)d=addDays(d,-1);while(S.quiz[iso(d)]?.done){n++;d=addDays(d,-1)}return n}
R.quiz=()=>{
  const ts=todayISO(), qs=todaysQuestions(ts);
  if(!qs.length) return `<div class="head"><div><div class="eyebrow">Tagesquiz</div><h1>Allgemeinwissen</h1></div></div><div class="empty">Der Fragenpool fehlt.</div>`;
  const st=S.quiz[ts]||{answers:[]}, i=st.answers.length;
  const dots=`<div class="dots">${qs.map((qi,k)=>`<i class="${k<i?(st.answers[k]===QUIZ[qi].c?"r":"w"):k===i?"cur":""}"></i>`).join("")}</div>`;
  const hist=Object.entries(S.quiz).filter(([,v])=>v.done).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7);
  const head=`<div class="head"><div><div class="eyebrow">Tagesquiz · ${fmtDate(ts)}</div><h1>Allgemeinwissen</h1><div class="sub">Jeden Tag ${QPD} neue Fragen. Serie: <b class="num">${streak()}</b> ${streak()===1?"Tag":"Tage"}</div></div></div>`;
  if(st.done){
    return head+`<div class="quiz">${dots}<div class="row" style="align-items:flex-end;gap:12px"><div class="stat num" style="font-size:3.4rem">${st.score}/${QPD}</div><div class="muted">${["Morgen wird besser.","Ein Anfang.","Solide.","Gut gemacht.","Sehr stark.","Perfekt."][st.score]}</div></div>
      <p class="muted">Morgen gibt es neue Fragen.</p>
      <ul class="list" style="margin-top:12px">${qs.map((qi,k)=>{const q=QUIZ[qi],ok=st.answers[k]===q.c;return `<li style="align-items:flex-start"><span class="pill ${ok?"ok":"solid"}">${ok?"richtig":"falsch"}</span><div class="grow"><div>${esc(q.q)}</div><div class="muted" style="font-size:.85rem">${esc(q.a[q.c])}${q.e?" · "+esc(q.e):""}</div></div></li>`}).join("")}</ul>
      ${hist.length>1?`<div class="eyebrow" style="margin-top:28px">Letzte Tage</div><ul class="list">${hist.map(([d,v])=>`<li><span class="time">${fmtDate(d)}</span><div class="grow num">${v.score}/${QPD}</div></li>`).join("")}</ul>`:""}</div>`;
  }
  const q=QUIZ[qs[i]], pending=quizPending&&quizPending.ts===ts?quizPending.k:null;
  return head+`<div class="quiz">${dots}<div class="eyebrow">Frage ${i+(pending!=null?0:1)>QPD?QPD:i+1} von ${QPD} · ${esc(q?.k||"")}</div>
    <div class="q-q">${esc(q.q)}</div>
    ${q.a.map((a,k)=>`<button class="q-opt ${pending!=null?(k===q.c?"right":k===pending?"wrong":""):""}" data-qa="${k}" ${pending!=null?"disabled":""}>${esc(a)}</button>`).join("")}
    ${pending!=null?`<p class="muted" style="margin-top:14px">${pending===q.c?"Richtig.":"Leider falsch."} ${esc(q.e||"")}</p><button class="btn primary" id="q-next">${i+1>=QPD?"Ergebnis ansehen":"Nächste Frage"}</button>`:""}
  </div>`;
};
let quizPending=null;
A.quiz=m=>{
  m.querySelectorAll("[data-qa]").forEach(b=>b.onclick=()=>{quizPending={ts:todayISO(),k:+b.dataset.qa};render()});
  $("#q-next")&&($("#q-next").onclick=()=>{
    const ts=todayISO(), qs=todaysQuestions(ts), st=S.quiz[ts]||{answers:[]};
    if(!quizPending||quizPending.ts!==ts){quizPending=null;render();return}
    st.answers.push(quizPending.k); quizPending=null;
    if(st.answers.length>=QPD){st.done=true;st.score=st.answers.filter((a,k)=>a===QUIZ[qs[k]].c).length}
    S.quiz[ts]=st; save(); render();
  });
};

/* ---------- Start ---------- */
buildNav(); render();
navigator.storage?.persist?.().catch(()=>{});
if("serviceWorker" in navigator && location.protocol==="https:") navigator.serviceWorker.register("sw.js").catch(()=>{});
setInterval(()=>{ if(!$("#dlg").open && (view==="stundenplan"||view==="heute") && !document.activeElement?.matches("input,textarea,select") && !document.querySelector("#main details[open],[data-sure]")) render() },60000);
