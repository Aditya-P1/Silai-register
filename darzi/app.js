const KEEP_DAYS = 10, DAY = 864e5;
let lang = 'hi';
try { lang = localStorage.getItem('lang') || 'hi'; } catch (e) {}
const t = (hi, en) => (lang === 'en' ? en : hi);

const FIELDS = {
  len: ['लंबाई', 'Length'], ubust: ['ऊपरी छाती', 'Upper bust'], bust: ['छाती', 'Bust'], lbust: ['कमर', 'Waist'],
  waist: ['कमर', 'Waist'], hip: ['हिप (सीट)', 'Hip'], shoulder: ['तीरा (कंधा)', 'Shoulder'], sleeve: ['बाज़ू लंबाई', 'Sleeve length'],
  sround: ['बाज़ू मोहरी', 'Sleeve round'], armhole: ['मुड्ढा (आर्महोल)', 'Armhole'], fneck: ['आगे का गला', 'Front neck'],
  bneck: ['पीछे का गला', 'Back neck'], nwidth: ['गला चौड़ाई', 'Neck width'], apex: ['टक पॉइंट', 'Bust point'],
  p2p: ['टक से टक', 'Point to point'], slit: ['चाक', 'Slit'], ghera: ['घेरा', 'Flare'], thigh: ['जांघ', 'Thigh'],
  knee: ['घुटना', 'Knee'], calf: ['पिंडली', 'Calf'], bottom: ['मोहरी', 'Bottom'], asan: ['आसन', 'Crotch'], s2w: ['कंधे से कमर', 'Shoulder to waist']
};
const OPTS = {
  plain: ['सादा कट', 'Plain cut'], princess: ['प्रिंसेस कट', 'Princess cut'], katori: ['कटोरी', 'Katori'], front: ['आगे से खुला', 'Front open'],
  back: ['पीछे से खुला', 'Back open'], side: ['साइड से खुला', 'Side open'], hook: ['हुक', 'Hooks'], zip: ['ज़िप', 'Zip'], pad: ['पैड', 'Padded'],
  lining: ['अस्तर', 'Lining'], piping: ['पाइपिंग', 'Piping'], dori: ['डोरी', 'Dori'], latkan: ['लटकन', 'Tassels'], straight: ['सीधा', 'Straight'],
  aline: ['ए-लाइन', 'A-line'], anarkali: ['अनारकली', 'Anarkali'], pocket: ['जेब', 'Pocket'], lace: ['लेस', 'Lace'], salwar: ['सलवार', 'Salwar'],
  patiala: ['पटियाला', 'Patiala'], churidar: ['चूड़ीदार', 'Churidar'], pant: ['पैंट', 'Pant'], plazo: ['प्लाज़ो', 'Palazzo'],
  sharara: ['शरारा', 'Sharara'], elastic: ['इलास्टिक', 'Elastic'], nada: ['नाड़ा', 'Drawstring'], kali: ['कली वाला', 'Panelled'],
  cancan: ['कैन-कैन', 'Can-can'], belt: ['बेल्ट', 'Belt'], fall: ['फ़ॉल', 'Saree fall'], pico: ['पीको', 'Pico'],
  tight: ['टाइट करना', 'Tighten'], loose: ['ढीला करना', 'Loosen'], short: ['छोटा करना', 'Shorten']
};
const G = {
  blouse: { n: ['ब्लाउज़', 'Blouse'], i: '👚', f: 'len ubust bust lbust shoulder sleeve sround armhole fneck bneck nwidth apex p2p', o: 'plain princess katori front back side hook zip pad lining piping dori latkan' },
  suit: { n: ['सूट / कुर्ती', 'Suit / kurti'], i: '👘', f: 'len ubust bust waist hip shoulder sleeve sround armhole fneck bneck slit ghera', o: 'straight aline anarkali lining pocket lace piping' },
  salwar: { n: ['सलवार / पैंट', 'Salwar / pant'], i: '👖', f: 'len waist hip thigh knee calf bottom asan', o: 'salwar patiala churidar pant plazo sharara elastic nada pocket' },
  lehenga: { n: ['लहंगा / स्कर्ट', 'Lehenga / skirt'], i: '💃', f: 'len waist hip ghera', o: 'kali cancan lining zip nada latkan' },
  gown: { n: ['गाउन / फ्रॉक', 'Gown / frock'], i: '👗', f: 'len shoulder bust waist hip s2w sleeve sround armhole fneck bneck ghera', o: 'zip lining pad belt' },
  other: { n: ['फ़ॉल / ठीक करना', 'Fall / alteration'], i: '🪡', f: '', o: 'fall pico tight loose short' }
};
const STATUS = [['कटाई बाकी', 'To cut'], ['सिलाई', 'Stitching'], ['तैयार', 'Ready'], ['दे दिया', 'Delivered']];

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const tr = a => t(a[0], a[1]);
const gName = k => tr(G[k].n);
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const daysTo = s => Math.round((new Date(s + 'T00:00') - new Date(ymd(new Date()) + 'T00:00')) / DAY);
const niceDate = s => new Date(s + 'T00:00').toLocaleDateString(lang === 'en' ? 'en-IN' : 'hi-IN', { day: 'numeric', month: 'short', weekday: 'short' });
const tel = p => String(p || '').replace(/[^\d+]/g, '');
const money = n => '₹' + (Number(n) || 0);
const balance = o => Math.max(0, (Number(o.price) || 0) - (Number(o.adv) || 0));
const stage = o => Math.min(...o.items.map(i => i.status));

let recs = [], offline = false, newDraft = null, editDraft = null, recorder = null, installEvent = null, search = '', urls = [], lastRoute = '';
const orders = () => recs.filter(r => r.kind === 'o');
const customers = () => recs.filter(r => r.kind === 'c').sort((a, b) => a.name.localeCompare(b.name));
const byId = id => recs.find(r => r.id === id);
const route = () => location.hash.slice(1) || 'home';
const go = h => { if (route() === h) render(); else location.hash = h; };
let measDraft = null, openPerson = null, measSearch = '';
const isMeasForm = () => route().split('-')[0] === 'naapform';
const draft = () => (route() === 'new' ? newDraft : isMeasForm() ? measDraft : editDraft);

/* ---------- messages ---------- */
let toastTimer;
function toast(msg, bad) {
  const el = $('#toast');
  el.textContent = msg; el.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.className = ''), bad ? 6000 : 3000);
}
function ask(msg, yes, danger) {
  return new Promise(res => {
    const d = document.createElement('div');
    d.className = 'overlay';
    d.innerHTML = `<div class="dialog" role="alertdialog" aria-modal="true"><p>${esc(msg)}</p><button class="big ${danger ? 'danger' : 'primary'}">${esc(yes)}</button><button class="big">${t('नहीं, वापस', 'No, go back')}</button></div>`;
    const [y, n] = d.querySelectorAll('button');
    const done = v => { d.remove(); res(v); };
    y.onclick = () => done(true); n.onclick = () => done(false);
    document.body.append(d); n.focus();
  });
}
const failed = e => { console.error(e); toast(t('सेव नहीं हुआ। इंटरनेट देखें और दोबारा दबाएँ।', 'Not saved. Check the internet and try again.'), true); };

/* ---------- data ---------- */
async function load() {
  try {
    recs = await Store.all();
    offline = false;
    if (Store.cloud) await Store.kv.set('cache', recs);
  } catch (e) {
    console.error(e);
    offline = true;
    recs = (await Store.kv.get('cache')) || [];
  }
}
async function save(rec) {
  await Store.put(rec);
  const i = recs.findIndex(r => r.id === rec.id);
  if (i < 0) recs.push(rec); else recs[i] = rec;
}
const fileIds = o => [...o.voice.map(v => v.id), ...o.photos];
async function removeOrder(o) {
  for (const id of fileIds(o)) await Store.delFile(id);
  await Store.del(o.id);
  recs = recs.filter(r => r.id !== o.id);
}
// Delivered orders are deleted after KEEP_DAYS. Runs whenever the app is opened.
async function purge() {
  if (offline) return;
  for (const o of orders()) {
    if (o.deliveredAt && Date.now() - o.deliveredAt >= KEEP_DAYS * DAY) {
      try { await removeOrder(o); } catch (e) { console.error(e); }
    }
  }
}
async function refresh() { await load(); await purge(); }

/* ---------- drafts ---------- */
const blankDraft = () => ({ step: 1, blobs: {}, removed: [], order: { id: uid(), kind: 'o', cid: null, name: '', phone: '', due: '', items: [], note: '', voice: [], photos: [], price: '', adv: '', deliveredAt: null } });
function keepDraft() {
  if (newDraft) Store.kv.set('draft', newDraft).catch(console.error);
}
function prefill(d) {
  const c = byId(d.order.cid);
  for (const it of d.order.items) {
    if (it.touched) continue;
    const m = c && c.meas && c.meas[it.type];
    it.vals = m ? { ...m.vals } : {};
    it.opts = m ? [...m.opts] : [];
    it.copied = m ? m.date : null;
  }
}
async function saveOrder() {
  const d = draft(), o = d.order, isNew = route() === 'new';
  let c = byId(o.cid) || customers().find(x => tel(x.phone) === tel(o.phone) && x.name.trim().toLowerCase() === o.name.trim().toLowerCase());
  c = c ? { ...c, meas: { ...c.meas } } : { id: uid(), kind: 'c', meas: {} };
  c.name = o.name.trim(); c.phone = o.phone.trim();
  for (const it of o.items) {
    // An unchanged item from an old order must not replace newer measurements.
    if ((!it.keep || it.edited) && (Object.values(it.vals).some(Boolean) || it.opts.length)) c.meas[it.type] = { vals: { ...it.vals }, opts: [...it.opts], date: ymd(new Date()) };
  }
  o.cid = c.id; o.name = c.name; o.phone = c.phone;
  o.items.forEach(it => { delete it.keep; delete it.edited; });
  for (const id of fileIds(o)) if (d.blobs[id]) await Store.putFile(id, d.blobs[id]);
  if (!o.no) {
    const counter = byId('counter') || { id: 'counter', kind: 'n', n: 100 };
    const no = Math.max(counter.n, ...orders().map(x => x.no)) + 1;
    await save({ ...counter, n: no });
    o.no = no;
    o.created = Date.now();
  }
  setDelivered(o);
  await save(c);
  await save(o);
  for (const id of d.removed) await Store.delFile(id);
  if (isNew) { newDraft = null; await Store.kv.del('draft'); } else editDraft = null;
  if (isNew) location.replace('#order-' + o.id); else history.back();
  toast(isNew ? t(`सेव हो गया। कपड़े की पर्ची पर #${o.no} लिखें।`, `Saved. Write #${o.no} on the cloth tag.`) : t('सेव हो गया', 'Saved'));
}
function setDelivered(o) {
  if (stage(o) === 3) o.deliveredAt = o.deliveredAt || Date.now(); else o.deliveredAt = null;
}

/* ---------- voice and photo ---------- */
async function startRec() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const type = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus'].find(x => MediaRecorder.isTypeSupported(x));
    const mr = new MediaRecorder(stream, { ...(type && { mimeType: type }), audioBitsPerSecond: 32000 });
    const chunks = [], d = draft(), started = Date.now();
    const done = new Promise(res => {
      mr.ondataavailable = e => chunks.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach(x => x.stop());
        const id = uid();
        d.blobs[id] = new Blob(chunks, { type: mr.mimeType.split(';')[0] });
        d.order.voice.push({ id, sec: Math.max(1, Math.round((Date.now() - started) / 1000)) });
        res();
      };
    });
    const timer = setInterval(() => {
      const s = Math.round((Date.now() - started) / 1000), el = $('#rectime');
      if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      if (s >= 180) stopRec().then(() => { keepDraft(); render(); });
    }, 500);
    recorder = { stop: () => { clearInterval(timer); mr.stop(); return done; } };
    mr.start();
    render();
  } catch (e) {
    console.error(e);
    toast(t('माइक नहीं खुला। नीचे "आवाज़ की फ़ाइल जोड़ें" दबाएँ।', 'Microphone did not open. Use "Add audio file" below.'), true);
  }
}
async function stopRec() {
  if (!recorder) return;
  const r = recorder; recorder = null;
  await r.stop();
}
async function shrink(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(res, 'image/jpeg', 0.7));
}
async function hydrate() {
  for (const el of document.querySelectorAll('[data-file]')) {
    const d = draft(), id = el.dataset.file;
    let blob = d && d.blobs[id];
    try { blob = blob || (await Store.getFile(id)); } catch (e) { console.error(e); }
    if (blob && el.isConnected) { const u = URL.createObjectURL(blob); urls.push(u); el.src = u; }
  }
}

/* ---------- views ---------- */
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  back: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  gear: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  phone: svg('<path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  check: svg('<path d="M5 13l4 4L19 7"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  play: svg('<path class="fill" d="M8 5l12 7-12 7z"/>'),
  pause: svg('<path class="fill" d="M7 5h4v14H7zM13 5h4v14h-4z"/>')
};
const backBtn = () => `<button class="round" data-act="back" aria-label="${t('वापस', 'Back')}">${ICON.back}</button>`;
const gearBtn = () => `<a class="round" href="#setup" aria-label="${t('सेटिंग', 'Settings')}">${ICON.gear}</a>`;
const head = (title, back, sub) => `<header>${back ? backBtn() : ''}<div class="htext"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${gearBtn()}</header>`;
const callBtn = (phone, label) => (tel(phone) ? `<a class="big call" href="tel:${esc(tel(phone))}">📞 ${label || t('फ़ोन करें', 'Call')} <span>${esc(phone)}</span></a>` : '');
const itemsText = o => o.items.map(i => (i.qty > 1 ? i.qty + ' ' : '') + gName(i.type)).join(', ');

function dueText(o) {
  if (o.deliveredAt) {
    const left = Math.max(0, Math.ceil((o.deliveredAt + KEEP_DAYS * DAY - Date.now()) / DAY));
    return t(`दे दिया · ${left} दिन में मिट जाएगा`, `Delivered · deletes in ${left} days`);
  }
  const n = daysTo(o.due);
  const when = n < 0 ? t(`${-n} दिन देर`, `${-n} days late`) : n === 0 ? t('आज देना है', 'Due today') : n === 1 ? t('कल देना है', 'Due tomorrow') : niceDate(o.due);
  return when + ' · ' + tr(STATUS[stage(o)]);
}
function tone(o) {
  if (o.deliveredAt) return 'done';
  if (stage(o) === 2) return 'ready';
  const n = daysTo(o.due);
  return n < 0 ? 'late' : n <= 1 ? 'soon' : '';
}
const dayPart = (s, opt) => new Date(s + 'T00:00').toLocaleDateString(lang === 'en' ? 'en-IN' : 'hi-IN', opt);
const whenText = o => {
  const n = daysTo(o.due);
  return n < 0 ? t(`${-n} दिन देर`, `${-n} days late`) : n === 0 ? t('आज देना है', 'Due today') : n === 1 ? t('कल देना है', 'Due tomorrow') : niceDate(o.due);
};
function card(o) {
  const k = tone(o), n = daysTo(o.due);
  const tile = k === 'ready' || k === 'done' ? ICON.check
    : `<strong>${dayPart(o.due, { day: 'numeric' })}</strong><small>${n === 0 ? t('आज', 'Today') : n === 1 ? t('कल', 'Tmrw') : dayPart(o.due, { month: 'short' })}</small>`;
  const sub = k === 'done' ? dueText(o) : `${esc(itemsText(o))} · ${k === 'late' ? whenText(o) : tr(STATUS[stage(o)])}`;
  const side = k === 'ready' && tel(o.phone) ? `<a class="pill call" href="tel:${esc(tel(o.phone))}">${t('फ़ोन', 'Call')}</a>`
    : k === 'done' ? `<button class="pill" data-act="del-order" data-id="${o.id}">${t('मिटाएँ', 'Delete')}</button>`
    : `<span class="no">#${o.no}</span>`;
  return `<article class="card ${k}${route() === 'order-' + o.id ? ' on' : ''}">
    <a href="#order-${o.id}"><span class="tile">${tile}</span><span class="who"><strong>${esc(o.name)}</strong><span>${sub}</span></span></a>${side}</article>`;
}

const sorted = () => orders().sort((a, b) => a.due.localeCompare(b.due) || a.no - b.no);
function orderList() {
  const all = sorted(), open = all.filter(o => !o.deliveredAt), done = all.filter(o => o.deliveredAt);
  const active = [...open.filter(o => stage(o) < 2), ...open.filter(o => stage(o) === 2)];
  return `<div class="cards">${active.map(card).join('')}</div>` +
    (done.length ? `<h2>${t('दे दिया', 'Delivered')}</h2><div class="cards">${done.map(card).join('')}</div>` : '');
}
function homeView() {
  const open = orders().filter(o => !o.deliveredAt), work = open.filter(o => stage(o) < 2);
  const stat = (cls, n, label) => `<div class="stat ${cls}"><strong>${n}</strong><span>${label}</span></div>`;
  return `<div class="hero"><header><div class="htext"><p>${new Date().toLocaleDateString(lang === 'en' ? 'en-IN' : 'hi-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>${t('आज का काम', 'My work')}</h1></div>${gearBtn()}</header>
    <div class="stats">${stat('late', work.filter(o => daysTo(o.due) < 0).length, t('देर', 'Late'))}${stat('soon', work.filter(o => [0, 1].includes(daysTo(o.due))).length, t('आज / कल', 'Today / tmrw'))}${stat('ready', open.filter(o => stage(o) === 2).length, t('तैयार', 'Ready'))}</div></div>` +
    (newDraft && (newDraft.order.name || newDraft.order.items.length) ? `<a class="notice" href="#new">${t('एक ऑर्डर अधूरा है — पूरा करें', 'One order is unfinished. Finish it')}</a>` : '') +
    (orders().length ? orderList() : `<p class="empty">${t('अभी कोई ऑर्डर नहीं है।<br>नीचे <b>+</b> दबाकर नया ऑर्डर लिखें।', 'No orders yet.<br>Press <b>+</b> below to add one.')}</p>`);
}

const SHORT = [['कटाई', 'Cut'], ['सिलाई', 'Stitch'], ['तैयार', 'Ready'], ['दे दिया', 'Delivered']];
const stageBar = (it, i) => `<div class="stages">${SHORT.map((s, n) => `<button data-act="status" data-i="${i}" data-n="${n}" class="${n <= it.status ? 'on' : ''}" aria-pressed="${it.status === n}"><i></i>${tr(s)}</button>`).join('')}</div>`;
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const wave = id => Array.from({ length: 28 }, (_, i) => `<i style="height:${25 + (id.charCodeAt(i % id.length) * (i + 3)) % 75}%"></i>`).join('');
const voiceList = (voice, edit) => voice.map(v => `<div class="voice">
  <button class="play" data-act="play" aria-label="${t('आवाज़ सुनें', 'Play audio')}">${ICON.play}</button>
  <div class="track"><div class="wave" aria-hidden="true">${wave(v.id)}</div><small>${t('आवाज़', 'Voice')} <span class="len">${v.sec ? '· ' + clock(v.sec) : ''}</span></small></div>
  <audio preload="metadata" data-file="${v.id}"></audio>
  ${edit ? `<button class="pill" data-act="del-voice" data-id="${v.id}" aria-label="${t('आवाज़ मिटाएँ', 'Delete audio')}">✕</button>` : ''}</div>`).join('');
const photoList = (photos, edit) => photos.length ? `<div class="photos">${photos.map(id => `<figure><img data-file="${id}" data-act="zoom" alt="${t('कपड़े की फोटो', 'Cloth photo')}">${edit ? `<button data-act="del-photo" data-id="${id}" aria-label="${t('फोटो मिटाएँ', 'Delete photo')}">✕</button>` : ''}</figure>`).join('')}</div>` : '';

const Q = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
const showVal = v => {
  const n = Number(v), w = Math.floor(n), q = Q[n - w];
  return q ? (w || '') + q : String(v == null ? '' : v);
};
const measureRows = (type, vals) => `<dl>${G[type].f.split(' ').filter(f => vals[f]).map(f => `<div><dt>${tr(FIELDS[f])}</dt><dd>${esc(showVal(vals[f]))}</dd></div>`).join('')}</dl>`;
const tags = opts => (opts.length ? `<p class="tags">${opts.map(k => `<span>${tr(OPTS[k])}</span>`).join('')}</p>` : '');

function orderView(o) {
  const s = stage(o), many = o.items.length > 1;
  const next = [t('सिलाई शुरू करें', 'Start stitching'), t('तैयार हो गया', 'Mark ready'), t('दे दिया', 'Delivered')][s];
  return `<div class="order"><header class="bar">${backBtn()}<a class="pill" href="#edit-${o.id}">${t('बदलें', 'Edit')}</a></header>
    <div class="title"><div class="htext"><h1>${esc(o.name)}</h1><p>${esc(itemsText(o))} · #${o.no} · <b class="${tone(o)}">${o.deliveredAt ? dueText(o) : whenText(o)}</b></p><p>${t('देने की तारीख', 'Delivery date')}: ${niceDate(o.due)}</p></div>
    ${tel(o.phone) ? `<a class="round call" href="tel:${esc(tel(o.phone))}" aria-label="${t('फ़ोन करें', 'Call')} ${esc(o.phone)}">${ICON.phone}</a>` : ''}</div>` +
    o.items.map((it, i) => (many ? `<h3>${it.qty > 1 ? it.qty + ' × ' : ''}${gName(it.type)}</h3>` : '') + stageBar(it, i)).join('') +
    voiceList(o.voice) +
    (o.photos.length || o.note ? `<div class="brief">${photoList(o.photos)}${o.note ? `<p class="note">${esc(o.note)}</p>` : ''}</div>` : '') +
    `<div class="money"><div><span>${t('कुल', 'Total')}</span><strong>${money(o.price)}</strong></div><div><span>${t('एडवांस', 'Advance')}</span><strong>${money(o.adv)}</strong></div><div class="${balance(o) ? 'due' : ''}"><span>${t('बाकी', 'Balance')}</span><strong>${money(balance(o))}</strong></div></div>` +
    (balance(o) ? `<button class="big" data-act="paid">${t('पूरा पैसा मिल गया', 'Full money received')}</button>` : '') +
    o.items.filter(it => G[it.type].f.split(' ').some(f => it.vals[f]) || it.opts.length).map(it => `<section class="meas"><h3>${gName(it.type)} ${t('का नाप', 'measurements')}</h3>${measureRows(it.type, it.vals)}${tags(it.opts)}</section>`).join('') +
    `<button class="link danger" data-act="del-order" data-id="${o.id}">${t('ऑर्डर मिटाएँ', 'Delete order')}</button>` +
    (o.deliveredAt || !next ? '' : `<div class="cta"><button class="big primary" data-act="${s < 2 ? 'advance' : 'deliver'}">${next}</button></div>`) + `</div>`;
}

function matches(o) {
  const q = o.name.trim().toLowerCase(), p = tel(o.phone);
  return customers().filter(c => (p.length >= 3 && tel(c.phone).includes(p)) || (q && c.name.toLowerCase().includes(q))).filter(c => c.id !== o.cid).slice(0, 5)
    .map(c => `<button class="big pick" data-act="pick" data-id="${c.id}">👤 ${esc(c.name)} <span>${esc(c.phone)}</span></button>`).join('');
}
const STEPS = [['ग्राहक', 'Customer'], ['कपड़े', 'Clothes'], ['नाप', 'Measure'], ['ज़रूरी बात', 'Notes'], ['तारीख', 'Date']];

const fieldsOf = it => G[it.type].f.split(' ').filter(Boolean);
const allFields = o => o.items.flatMap((it, i) => fieldsOf(it).map(f => ({ i, f })));
// The measurement the keypad types into. "fresh" means the next digit replaces the old value.
function activeField(d) {
  const a = d.field, it = a && d.order.items[a.i];
  if (!it || !fieldsOf(it).includes(a.f)) d.field = allFields(d.order).map(x => ({ ...x, fresh: true }))[0] || null;
  return d.field;
}
const measureTitle = d => { const a = activeField(d); return gName(d.order.items[a ? a.i : 0].type) + ' ' + t('का नाप', 'measurements'); };
const keypad = () => `<div class="keypad">${[1, 2, 3, '¼', 4, 5, 6, '½', 7, 8, 9, '¾'].map(k => typeof k === 'number'
  ? `<button data-act="key" data-v="${k}">${k}</button>`
  : `<button class="frac" data-act="frac" data-v="${{ '¼': 0.25, '½': 0.5, '¾': 0.75 }[k]}">${k}</button>`).join('')}
  <button class="word" data-act="erase">${t('मिटाएँ', 'Erase')}</button><button data-act="key" data-v="0">0</button><button class="next" data-act="next-field">${t('अगला नाप', 'Next')}</button></div>`;
function typeValue(change) {
  const d = draft(), a = activeField(d);
  if (!a) return;
  const it = d.order.items[a.i], n = Number(it.vals[a.f]) || 0, whole = Math.floor(n);
  it.vals[a.f] = change(a, whole, n - whole);
  it.touched = it.edited = true;
  $(`.mrow[data-i="${a.i}"][data-f="${a.f}"] b`).textContent = showVal(it.vals[a.f]);
  keepDraft();
}
function selectField(i, f) {
  const d = draft();
  d.field = { i, f, fresh: true };
  document.querySelectorAll('.mrow').forEach(b => {
    const on = Number(b.dataset.i) === i && b.dataset.f === f;
    b.setAttribute('aria-pressed', on);
    if (on) b.scrollIntoView({ block: 'nearest' });
  });
  $('header h1').textContent = measureTitle(d);
}

function stepView(d) {
  const o = d.order;
  if (d.step === 1) return `
    <label>${t('फ़ोन नंबर', 'Phone number')}<input id="phone" data-k="phone" type="tel" inputmode="tel" autocomplete="off" value="${esc(o.phone)}"></label>
    <label>${t('नाम', 'Name')}<input id="name" data-k="name" autocomplete="off" value="${esc(o.name)}"></label>
    ${byId(o.cid) ? `<p class="found">✅ ${t('पुराने ग्राहक — पुराना नाप अपने आप भर जाएगा', 'Returning customer: old measurements will be filled in')}</p>` : ''}
    <div id="matches">${matches(o)}</div>`;
  if (d.step === 2) return `<div class="garments">${Object.keys(G).map(k => {
    const it = o.items.find(x => x.type === k);
    return `<div class="garment ${it ? 'on' : ''}"><button data-act="qty" data-g="${k}" data-n="1"><span>${G[k].i}</span>${gName(k)}</button>
      ${it ? `<div class="qty"><button class="round" data-act="qty" data-g="${k}" data-n="-1" aria-label="${t('कम करें', 'Less')}">−</button><b>${it.qty}</b><button class="round" data-act="qty" data-g="${k}" data-n="1" aria-label="${t('और जोड़ें', 'More')}">+</button></div>` : ''}</div>`;
  }).join('')}</div>`;
  if (d.step === 3) {
    const a = activeField(d);
    return o.items.map((it, i) => `<section class="meas">${o.items.length > 1 ? `<h3>${gName(it.type)}</h3>` : ''}
      ${it.copied ? `<p class="found">${t('पिछला नाप भरा है। जो बदला है, वही ठीक करें।', 'Last measurements filled in. Change only what differs.')}</p>` : ''}
      ${fieldsOf(it).map(f => `<button class="mrow" data-act="field" data-i="${i}" data-f="${f}" aria-pressed="${!!a && a.i === i && a.f === f}"><span>${tr(FIELDS[f])}</span><b>${esc(showVal(it.vals[f]))}</b></button>`).join('')}
      <div class="chips">${G[it.type].o.split(' ').map(k => `<button data-act="opt" data-i="${i}" data-o="${k}" aria-pressed="${it.opts.includes(k)}">${tr(OPTS[k])}</button>`).join('')}</div></section>`).join('');
  }
  if (d.step === 4) return `
    ${recorder ? `<button class="big recording" data-act="rec-stop">⏹️ ${t('रोकें', 'Stop')} <span id="rectime">0:00</span></button>`
      : `<button class="big primary mic" data-act="rec-start">🎤 ${t('आवाज़ रिकॉर्ड करें', 'Record voice')}</button>`}
    ${voiceList(o.voice, true)}
    <label class="filebtn">📁 ${t('आवाज़ की फ़ाइल जोड़ें', 'Add audio file')}<input id="audiofile" type="file" accept="audio/*" data-up="audio"></label>
    <label class="filebtn">📷 ${t('कपड़े या डिज़ाइन की फोटो', 'Photo of cloth or design')}<input id="photofile" type="file" accept="image/*" data-up="photo"></label>
    ${photoList(o.photos, true)}
    <label>${t('लिखकर रखें (ज़रूरी हो तो)', 'Written note (optional)')}<textarea id="note" data-k="note" rows="3">${esc(o.note)}</textarea></label>`;
  return `
    <p class="lab">${t('कब देना है?', 'When is it due?')}</p>
    <div class="chips dates">${[[3, '3 दिन', '3 days'], [7, '1 हफ्ता', '1 week'], [10, '10 दिन', '10 days'], [15, '15 दिन', '15 days']].map(x => `<button data-act="due" data-n="${x[0]}" aria-pressed="${o.due === addDays(x[0])}">${t(x[1], x[2])}</button>`).join('')}</div>
    <label>${t('या तारीख चुनें', 'Or choose a date')}<input id="due" type="date" data-k="due" value="${esc(o.due)}"></label>
    ${o.due ? `<p class="found">📅 ${niceDate(o.due)}</p>` : ''}
    <label>${t('कुल पैसे ₹', 'Total price ₹')}<input id="price" data-k="price" inputmode="numeric" value="${esc(o.price)}"></label>
    <label>${t('एडवांस मिला ₹', 'Advance received ₹')}<input id="adv" data-k="adv" inputmode="numeric" value="${esc(o.adv)}"></label>`;
}
function wizardView() {
  const d = draft(), isNew = route() === 'new';
  const measuring = d.step === 3 && allFields(d.order).length;
  return head(measuring ? measureTitle(d) : isNew ? t('नया ऑर्डर', 'New order') : t('ऑर्डर बदलें', 'Edit order'), true, d.order.name ? esc(d.order.name) : '') +
    `<nav class="steps">${STEPS.map((s, i) => `<button data-act="step" data-n="${i + 1}" ${d.step === i + 1 ? 'aria-current="step"' : ''}><b>${i + 1}</b>${tr(s)}</button>`).join('')}</nav>` +
    stepView(d) +
    `<div class="wizbtns">${d.step > 1 ? `<button class="big" data-act="step" data-n="${d.step - 1}">← ${t('पीछे', 'Back')}</button>` : ''}
     ${d.step < 5 ? `<button class="big primary" data-act="step" data-n="${d.step + 1}">${t('आगे', 'Next')} →</button>` : ''}
     ${d.step === 5 || !isNew ? `<button class="big save" data-act="save">✅ ${t('सेव करें', 'Save')}</button>` : ''}</div>` +
    (isNew ? `<button class="link" data-act="discard">${t('यह ऑर्डर छोड़ दें', 'Discard this order')}</button>` : '') +
    (measuring ? keypad() : '');
}

const custRows = () => customers().filter(c => (c.name + ' ' + c.phone).toLowerCase().includes(search.toLowerCase()))
  .map(c => `<article class="card"><a href="#customer-${c.id}"><strong>${esc(c.name)}</strong><span>${esc(c.phone)}</span></a>${tel(c.phone) ? `<a class="round call" href="tel:${esc(tel(c.phone))}" aria-label="${t('फ़ोन करें', 'Call')}">📞</a>` : ''}</article>`).join('');
const customersView = () => head(t('ग्राहक', 'Customers')) + `<label>🔍 ${t('नाम या नंबर', 'Name or number')}<input id="search" value="${esc(search)}"></label><div class="cards" id="custs">${custRows()}</div>` +
  (customers().length ? '' : `<p class="empty">${t('पहला ऑर्डर सेव करने पर ग्राहक यहाँ दिखेंगे।', 'Customers appear here after the first order.')}</p>`);

function customerView(c) {
  const mine = orders().filter(o => o.cid === c.id);
  return head(esc(c.name), true) + callBtn(c.phone) +
    `<button class="big primary" data-act="new-for" data-id="${c.id}">➕ ${t('इनका नया ऑर्डर', 'New order for her')}</button>` +
    Object.entries(c.meas || {}).map(([k, m]) => `<section class="box"><h3>${gName(k)} <small>${niceDate(m.date)}</small></h3>${measureRows(k, m.vals)}${tags(m.opts)}</section>`).join('') +
    (mine.length ? `<h2>${t('ऑर्डर', 'Orders')}</h2><div class="cards">${mine.map(card).join('')}</div>` : '') +
    `<section class="box"><label>${t('नाम', 'Name')}<input id="cname" value="${esc(c.name)}"></label><label>${t('फ़ोन नंबर', 'Phone number')}<input id="cphone" type="tel" value="${esc(c.phone)}"></label><button class="big" data-act="save-cust">${t('नाम / नंबर सेव करें', 'Save name / number')}</button></section>
     <button class="big danger" data-act="del-cust">🗑️ ${t('ग्राहक और उनका नाप मिटाएँ', 'Delete customer and measurements')}</button>`;
}

/* ---------- measurement section: saved sizes, with or without an order ---------- */
const hasMeas = c => Object.keys(c.meas || {}).length > 0;
function measPeople() {
  const q = measSearch.toLowerCase();
  return customers().filter(c => hasMeas(c) && (c.name + ' ' + c.phone).toLowerCase().includes(q)).map(c => `<details class="person" data-id="${c.id}" ${openPerson === c.id ? 'open' : ''}>
    <summary><span class="who"><strong>${esc(c.name)}</strong><span>${esc(c.phone)}${c.phone ? ' · ' : ''}${Object.keys(c.meas).map(gName).join(', ')}</span></span></summary>
    ${Object.entries(c.meas).map(([k, m]) => `<section class="box"><h3>${G[k].i} ${gName(k)} <small>${niceDate(m.date)}</small></h3>${measureRows(k, m.vals)}${tags(m.opts)}
      <div class="rowbtns"><a class="pill" href="#naapform-${c.id}-${k}">${t('बदलें', 'Edit')}</a><button class="pill danger" data-act="naap-del" data-id="${c.id}" data-g="${k}">${t('मिटाएँ', 'Delete')}</button></div></section>`).join('')}
    <a class="big" href="#naapform-${c.id}">+ ${t('दूसरे कपड़े का नाप', 'Add another garment')}</a></details>`).join('');
}
const measListView = () => head(t('नाप', 'Measurements')) +
  `<a class="big primary" href="#naapform">+ ${t('नया नाप लिखें', 'Save new measurements')}</a>` +
  (customers().some(hasMeas)
    ? `<label>${t('नाम या नंबर', 'Name or number')}<input id="nsearch" value="${esc(measSearch)}"></label><div class="cards" id="people">${measPeople()}</div>`
    : `<p class="empty">${t('अभी कोई नाप सेव नहीं है।', 'No measurements saved yet.')}</p>`);

const sizedTypes = () => Object.keys(G).filter(k => G[k].f);
function measItem(d, type) {
  return (d.all[type] = d.all[type] || { type, qty: 1, vals: {}, opts: [], status: 0 });
}
// id is "" for a new person, "<customer>" to add a garment, "<customer>-<garment>" to edit one.
function startMeas(key, id) {
  const [cid, type] = id.split('-'), c = byId(cid);
  if (measDraft && measDraft.key === key) return;
  measDraft = { key, known: !!c, step: 3, blobs: {}, removed: [], all: {}, order: { cid: c ? c.id : null, name: c ? c.name : '', phone: c ? c.phone : '', items: [] } };
  // Only "Edit" arrives with a garment. Otherwise the user chooses one.
  if (G[type]) measDraft.order.items = [measItem(measDraft, type)];
}
// Copies saved values into the form, and the new values into the screen.
function refreshRows(d) {
  prefill(d);
  const it = d.order.items[0];
  if (!it) return;
  document.querySelectorAll('.mrow').forEach(b => (b.querySelector('b').textContent = showVal(it.vals[b.dataset.f])));
  document.querySelectorAll('[data-act="opt"]').forEach(b => b.setAttribute('aria-pressed', it.opts.includes(b.dataset.o)));
}
function measFormView() {
  const d = measDraft, o = d.order;
  prefill(d);
  const type = o.items[0] && o.items[0].type;
  return head(type ? measureTitle(d) : t('नया नाप', 'New measurements'), true, d.known ? esc(o.name) : '') +
    (d.known ? '' : `<label>${t('नाम', 'Name')}<input id="name" data-k="name" autocomplete="off" value="${esc(o.name)}"></label>
      <label>${t('फ़ोन नंबर', 'Phone number')}<input id="phone" data-k="phone" type="tel" inputmode="tel" autocomplete="off" value="${esc(o.phone)}"></label>
      <div id="matches">${matches(o)}</div>`) +
    `<div class="chips types">${sizedTypes().map(k => `<button data-act="naap-type" data-g="${k}" aria-pressed="${k === type}">${gName(k)}</button>`).join('')}</div>` +
    (type ? stepView(d) + `<button class="big save" data-act="naap-save">${t('नाप सेव करें', 'Save measurements')}</button>` + keypad()
      : `<p class="empty">${t('ऊपर से कपड़ा चुनें', 'Choose a garment above')}</p>`);
}

function settingsView() {
  return head(t('सेटिंग', 'Settings'), true) +
    `<p class="lab">भाषा / Language</p><div class="chips"><button data-act="lang" data-l="hi" aria-pressed="${lang === 'hi'}">हिंदी</button><button data-act="lang" data-l="en" aria-pressed="${lang === 'en'}">English</button></div>
    <button class="big primary" data-act="install">📲 ${t('फ़ोन में ऐप लगाएँ', 'Install the app')}</button>
    <section class="box"><p>${t(`"दे दिया" वाले ऑर्डर ${KEEP_DAYS} दिन बाद अपने आप मिट जाते हैं। ग्राहक का नाम, नंबर और नाप बचे रहते हैं।`, `Delivered orders are deleted after ${KEEP_DAYS} days. Customer name, number and measurements are kept.`)}</p>
    <p>${Store.cloud ? t('जानकारी ऑनलाइन सेव होती है।', 'Data is saved online.') : t('जानकारी सिर्फ़ इसी फ़ोन में सेव है। बीच-बीच में बैकअप लें।', 'Data is saved only on this device. Take a backup now and then.')}</p></section>
    <button class="big" data-act="backup">💾 ${t('बैकअप डाउनलोड करें', 'Download backup')}</button>
    <label class="filebtn">♻️ ${t('बैकअप वापस लाएँ', 'Restore a backup')}<input id="restore" type="file" accept=".json,application/json" data-up="restore"></label>
    ${Store.cloud ? `<button class="big" data-act="logout">${t('लॉग आउट', 'Log out')}</button>` : ''}`;
}
function loginView() {
  return `<main><h1>सिलाई रजिस्टर</h1><form id="login" class="box"><label>ईमेल / Email<input id="email" type="email" required autocomplete="username"></label><label>पासवर्ड / Password<input id="password" type="password" required autocomplete="current-password"></label><button class="big primary">लॉग इन / Log in</button></form></main>`;
}

function render() {
  const r = route(), moved = r !== lastRoute, y = scrollY;
  lastRoute = r;
  urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  const [page, id] = r.split(/-(.*)/);
  let body;
  if (page === 'new') { newDraft = newDraft || blankDraft(); body = wizardView(); }
  else if (page === 'edit' && byId(id)) {
    if (!editDraft || editDraft.order.id !== id) {
      editDraft = { step: 1, blobs: {}, removed: [], order: structuredClone(byId(id)) };
      editDraft.order.items.forEach(it => Object.assign(it, { touched: true, keep: true }));
    }
    body = wizardView();
  } else if (page === 'order' && byId(id)) {
    body = innerWidth >= 1000 ? `<div class="split"><div>${orderList()}</div><div>${orderView(byId(id))}</div></div>` : orderView(byId(id));
  } else if (page === 'naap') body = measListView();
  else if (page === 'naapform') { startMeas(r, id || ''); body = measFormView(); }
  else if (page === 'customers') body = customersView();
  else if (page === 'customer' && byId(id)) body = customerView(byId(id));
  else if (page === 'setup') body = settingsView();
  else body = homeView();
  const tab = (h, l, on, cls = '') => `<a href="#${h}" class="${cls}" ${on ? 'aria-current="page"' : ''}>${l}</a>`;
  $('#app').innerHTML = (window.CONFIG.DEMO ? `<p class="notice">${t('यह आज़माने के लिए नमूना है', 'This is a sample to try')}</p>` : '') + (offline ? `<button class="notice bad" data-act="reload">📵 ${t('इंटरनेट नहीं है — दोबारा कोशिश करें', 'No internet. Try again')}</button>` : '') +
    `<main class="${page === 'order' ? 'wide' : ''}">${body}</main>` +
    (['new', 'edit', 'naapform'].includes(page) ? '' : `<nav class="tabs">${tab('home', t('काम', 'Work'), page === 'home' || page === 'order')}${tab('naap', t('नाप', 'Sizes'), page === 'naap')}<a class="fab" href="#new" aria-label="${t('नया ऑर्डर', 'New order')}">${ICON.plus}</a>${tab('customers', t('ग्राहक', 'Customers'), page.startsWith('customer'), 'wide')}</nav>`);
  document.body.className = 'page-' + page;
  scrollTo(0, moved ? 0 : y);
  hydrate();
}

/* ---------- actions ---------- */
function stepProblem(d, n) {
  const o = d.order;
  if (n > 1 && !o.name.trim()) return [1, t('ग्राहक का नाम लिखें', 'Enter the customer name')];
  if (n > 2 && !o.items.length) return [2, t('कपड़ा चुनें', 'Choose a garment')];
  return null;
}
const current = () => byId(route().split(/-(.*)/)[1]);
const actions = {
  'naap-type'(b) {
    const d = measDraft;
    d.order.items = [measItem(d, b.dataset.g)];
    d.field = null;
    render();
  },
  async 'naap-save'() {
    const d = measDraft, o = d.order, name = o.name.trim();
    if (!name) return toast(t('नाम लिखें', 'Enter a name'), true);
    prefill(d);
    const changed = Object.values(d.all).filter(it => it.touched && (Object.values(it.vals).some(Boolean) || it.opts.length));
    if (!changed.length && !d.known) return toast(t('कम से कम एक नाप लिखें', 'Enter at least one measurement'), true);
    const found = byId(o.cid) || customers().find(x => tel(x.phone) === tel(o.phone) && x.name.trim().toLowerCase() === name.toLowerCase());
    const c = found ? { ...found, meas: { ...found.meas } } : { id: uid(), kind: 'c', meas: {}, name, phone: o.phone.trim() };
    for (const it of changed) c.meas[it.type] = { vals: { ...it.vals }, opts: [...it.opts], date: ymd(new Date()) };
    if (changed.length) await save(c);
    measDraft = null; openPerson = c.id; measSearch = '';
    location.replace('#naap');
    if (changed.length) toast(t('नाप सेव हो गया', 'Measurements saved'));
  },
  async 'naap-del'(b) {
    const found = byId(b.dataset.id), k = b.dataset.g;
    if (!(await ask(t(`${found.name} का ${gName(k)} नाप मिटा दें?`, `Delete ${found.name}'s ${gName(k)} measurements?`), t('हाँ, मिटाएँ', 'Yes, delete'), true))) return;
    const c = { ...found, meas: { ...found.meas } };
    delete c.meas[k];
    await save(c); render(); toast(t('मिट गया', 'Deleted'));
  },
  back: () => (history.length > 1 ? history.back() : go('home')),
  reload: async () => { await refresh(); render(); },
  async step(b) {
    await stopRec();
    const d = draft(), n = Number(b.dataset.n), bad = stepProblem(d, n);
    d.step = bad ? bad[0] : n;
    if (bad) toast(bad[1], true);
    if (d.step === 3) prefill(d);
    keepDraft(); render(); scrollTo(0, 0);
  },
  pick(b) {
    const c = byId(b.dataset.id), o = draft().order;
    Object.assign(o, { cid: c.id, name: c.name, phone: c.phone });
    keepDraft(); render();
  },
  qty(b) {
    const o = draft().order, k = b.dataset.g;
    let it = o.items.find(x => x.type === k);
    if (!it) o.items.push((it = { type: k, qty: 0, vals: {}, opts: [], status: 0 }));
    it.qty += Number(b.dataset.n);
    if (it.qty < 1) o.items = o.items.filter(x => x !== it);
    keepDraft(); render();
  },
  field(b) { selectField(Number(b.dataset.i), b.dataset.f); },
  key(b) {
    typeValue((a, whole, part) => {
      const digits = a.fresh ? b.dataset.v : String(whole || '') + b.dataset.v;
      const value = String(Number(digits.slice(0, 3)) + (a.fresh ? 0 : part));
      a.fresh = false;
      return value;
    });
  },
  frac(b) {
    typeValue((a, whole, part) => {
      a.fresh = true;
      return String(whole + (part === Number(b.dataset.v) ? 0 : Number(b.dataset.v)) || '');
    });
  },
  erase() {
    typeValue((a, whole, part) => {
      a.fresh = false;
      return String((part ? whole : Math.floor(whole / 10)) || '');
    });
  },
  async 'next-field'() {
    const d = draft(), list = allFields(d.order), a = activeField(d);
    const next = list[list.findIndex(x => x.i === a.i && x.f === a.f) + 1];
    if (next) return selectField(next.i, next.f);
    if (isMeasForm()) return $('.save').scrollIntoView({ block: 'center' });
    await actions.step({ dataset: { n: 4 } });
  },
  async play(b) {
    const audio = b.closest('.voice').querySelector('audio');
    if (!audio.paused) return audio.pause();
    document.querySelectorAll('audio').forEach(x => x.pause());
    try { await audio.play(); } catch (e) {
      console.error(e);
      toast(t('आवाज़ नहीं चली। इंटरनेट देखकर दोबारा दबाएँ।', 'Could not play. Check the internet and try again.'), true);
    }
  },
  zoom(img) {
    if (!img.src) return;
    const d = document.createElement('div');
    d.className = 'overlay';
    const big = new Image();
    big.src = img.src; big.alt = img.alt;
    d.append(big);
    d.onclick = () => d.remove();
    document.body.append(d);
  },
  async advance() {
    const o = structuredClone(current()), s = stage(o);
    o.items.forEach(i => { if (i.status === s) i.status = s + 1; });
    await save(o); render();
  },
  opt(b) {
    const it = draft().order.items[b.dataset.i], k = b.dataset.o;
    it.opts = it.opts.includes(k) ? it.opts.filter(x => x !== k) : [...it.opts, k];
    it.touched = it.edited = true;
    b.setAttribute('aria-pressed', it.opts.includes(k));
    keepDraft();
  },
  due(b) { draft().order.due = addDays(Number(b.dataset.n)); keepDraft(); render(); },
  'rec-start': startRec,
  async 'rec-stop'() { await stopRec(); keepDraft(); render(); },
  async 'del-voice'(b) { await dropFile('voice', b.dataset.id); },
  async 'del-photo'(b) { await dropFile('photos', b.dataset.id); },
  async save() {
    await stopRec();
    const d = draft(), bad = stepProblem(d, 5) || (!d.order.due && [5, t('देने की तारीख चुनें', 'Choose the delivery date')]);
    if (bad) { d.step = bad[0]; render(); return toast(bad[1], true); }
    prefill(d);
    await saveOrder();
  },
  async discard() {
    if (!(await ask(t('यह अधूरा ऑर्डर छोड़ दें?', 'Discard this unfinished order?'), t('हाँ, छोड़ दें', 'Yes, discard'), true))) return;
    await stopRec(); newDraft = null; await Store.kv.del('draft'); location.replace('#home');
  },
  async status(b) {
    const o = structuredClone(current()), n = Number(b.dataset.n), it = o.items[b.dataset.i];
    if (n === 3 && balance(o) && o.items.every(x => x === it || x.status === 3) &&
      !(await ask(t(`बाकी ${money(balance(o))} लेने हैं। फिर भी "दे दिया" लगाएँ?`, `${money(balance(o))} is still due. Mark delivered anyway?`), t('हाँ, दे दिया', 'Yes, delivered')))) return;
    it.status = n; setDelivered(o);
    await save(o); render();
  },
  async deliver() {
    const o = structuredClone(current());
    const q = balance(o) ? t(`बाकी ${money(balance(o))} लेने हैं। ऑर्डर दे दिया?`, `${money(balance(o))} is still due. Delivered?`) : t('ऑर्डर दे दिया?', 'Order delivered?');
    if (!(await ask(q, t('हाँ, दे दिया', 'Yes, delivered')))) return;
    o.items.forEach(i => (i.status = 3)); setDelivered(o);
    await save(o); render(); toast(t(`${KEEP_DAYS} दिन बाद अपने आप मिट जाएगा`, `Will be deleted after ${KEEP_DAYS} days`));
  },
  async paid() { await save({ ...current(), adv: current().price }); render(); },
  async 'del-order'(b) {
    const o = byId(b.dataset.id);
    if (!(await ask(t(`#${o.no} ${o.name} का ऑर्डर हमेशा के लिए मिटा दें?`, `Delete order #${o.no} of ${o.name} for ever?`), t('हाँ, मिटाएँ', 'Yes, delete'), true))) return;
    await removeOrder(o);
    if (route() === 'order-' + o.id) location.replace('#home'); else render();
    toast(t('मिट गया', 'Deleted'));
  },
  'new-for'(b) {
    const c = byId(b.dataset.id);
    newDraft = blankDraft();
    Object.assign(newDraft.order, { cid: c.id, name: c.name, phone: c.phone });
    newDraft.step = 2;
    Store.kv.set('draft', newDraft); go('new');
  },
  async 'save-cust'() {
    const c = { ...current(), name: $('#cname').value.trim(), phone: $('#cphone').value.trim() };
    if (!c.name) return toast(t('नाम लिखें', 'Enter a name'), true);
    await save(c);
    for (const o of orders().filter(x => x.cid === c.id)) await save({ ...o, name: c.name, phone: c.phone });
    render(); toast(t('सेव हो गया', 'Saved'));
  },
  async 'del-cust'() {
    const c = current();
    if (orders().some(o => o.cid === c.id)) return toast(t('पहले इनके ऑर्डर मिटाएँ', 'Delete her orders first'), true);
    if (!(await ask(t(`${c.name} का नाम, नंबर और नाप मिटा दें?`, `Delete ${c.name}'s name, number and measurements?`), t('हाँ, मिटाएँ', 'Yes, delete'), true))) return;
    await Store.del(c.id); recs = recs.filter(r => r.id !== c.id); location.replace('#customers');
  },
  lang(b) { lang = b.dataset.l; try { localStorage.setItem('lang', lang); } catch (e) {} render(); },
  async install() {
    if (installEvent) { installEvent.prompt(); installEvent = null; return; }
    await ask(t('Chrome में ऊपर ⋮ दबाएँ, फिर "होम स्क्रीन पर जोड़ें" या "ऐप इंस्टॉल करें" चुनें।', 'In Chrome press ⋮ then "Add to Home screen" or "Install app".'), t('ठीक है', 'OK'));
  },
  async backup() {
    if (window.CONFIG.DEMO) return toast(t('नमूने में बैकअप बंद है', 'Backup is off in the try-out'));
    const files = {};
    for (const o of orders()) for (const id of fileIds(o)) {
      const blob = await Store.getFile(id);
      if (blob) files[id] = await new Promise(res => { const f = new FileReader(); f.onload = () => res(f.result); f.readAsDataURL(blob); });
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ v: 1, recs, files })], { type: 'application/json' }));
    a.download = 'silai-backup-' + ymd(new Date()) + '.json';
    a.click();
  },
  async logout() { await Store.logout(); location.reload(); }
};
async function dropFile(key, id) {
  if (!(await ask(t('मिटा दें?', 'Delete it?'), t('हाँ, मिटाएँ', 'Yes, delete'), true))) return;
  const d = draft(), o = d.order;
  o[key] = o[key].filter(x => (x.id || x) !== id);
  if (d.blobs[id]) delete d.blobs[id]; else d.removed.push(id);
  keepDraft(); render();
}

document.addEventListener('toggle', e => {
  const d = e.target;
  if (!d.classList.contains('person')) return;
  if (d.open) openPerson = d.dataset.id; else if (openPerson === d.dataset.id) openPerson = null;
}, true);
// Media events do not bubble, so listen while they travel down.
for (const type of ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata']) {
  document.addEventListener(type, e => {
    const a = e.target, box = a.closest && a.closest('.voice');
    if (!box) return;
    if (type === 'loadedmetadata') { const len = box.querySelector('.len'); if (!len.textContent && isFinite(a.duration)) len.textContent = '· ' + clock(a.duration); return; }
    if (type === 'timeupdate') {
      const total = isFinite(a.duration) ? a.duration : parseFloat((box.querySelector('.len').textContent.match(/(\d+):(\d+)/) || [0, 0, 0]).slice(1).reduce((m, x) => m * 60 + Number(x), 0));
      const bars = box.querySelectorAll('.wave i'), upto = total ? (a.currentTime / total) * bars.length : 0;
      bars.forEach((x, n) => x.classList.toggle('played', n < upto));
      return;
    }
    box.querySelector('.play').innerHTML = a.paused ? ICON.play : ICON.pause;
  }, true);
}
document.addEventListener('keydown', e => {
  if (!$('.keypad') || e.target.closest('input, textarea') || e.ctrlKey || e.metaKey) return;
  const b = /^\d$/.test(e.key) ? $(`.keypad [data-act="key"][data-v="${e.key}"]`)
    : e.key === 'Backspace' ? $('.keypad [data-act="erase"]')
    : e.key === 'Enter' && (e.target === document.body || e.target.closest('.keypad, .mrow')) ? $('.keypad .next') : null;
  if (b) { e.preventDefault(); b.click(); }
});

let busy = false;
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]');
  if (!b || busy) return;
  // Steppers may be tapped quickly; everything else runs one at a time.
  const quick = ['key', 'frac', 'erase', 'field', 'opt', 'qty'].includes(b.dataset.act);
  if (!quick) busy = true;
  try { await actions[b.dataset.act](b); } catch (err) { failed(err); }
  if (!quick) busy = false;
});
document.addEventListener('input', e => {
  const el = e.target, d = draft();
  if (el.id === 'search') { search = el.value; $('#custs').innerHTML = custRows(); }
  if (el.id === 'nsearch') { measSearch = el.value; $('#people').innerHTML = measPeople(); }
  if (!d || el.type === 'file') return;
  if (el.dataset.f) {
    const it = d.order.items[el.dataset.i];
    it.vals[el.dataset.f] = el.value; it.touched = it.edited = true; keepDraft();
  } else if (el.dataset.k) {
    d.order[el.dataset.k] = el.value;
    if (el.dataset.k === 'name' || el.dataset.k === 'phone') {
      const c = byId(d.order.cid);
      if (c && (tel(c.phone) !== tel(d.order.phone) || c.name !== d.order.name)) { d.order.cid = null; const f = $('.found'); if (f) f.remove(); if (isMeasForm()) refreshRows(d); }
      $('#matches').innerHTML = matches(d.order);
    }
    keepDraft();
  }
});
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.id === 'due') return render();
  const kind = el.dataset.up, file = kind && el.files[0];
  if (!file) return;
  try {
    if (kind === 'restore') {
      const data = JSON.parse(await file.text());
      if (data.v !== 1) throw new Error('not a backup');
      if (!(await ask(t('बैकअप की जानकारी जोड़ दें?', 'Add the data from this backup?'), t('हाँ', 'Yes')))) return;
      for (const [id, url] of Object.entries(data.files)) await Store.putFile(id, await (await fetch(url)).blob());
      for (const r of data.recs) await save(r);
      await purge(); go('home'); toast(t('बैकअप आ गया', 'Backup restored'));
    } else {
      const d = draft(), id = uid();
      d.blobs[id] = kind === 'photo' ? await shrink(file) : file;
      if (kind === 'photo') d.order.photos.push(id); else d.order.voice.push({ id, sec: 0 });
      keepDraft(); render();
    }
  } catch (err) {
    console.error(err);
    toast(t('यह फ़ाइल नहीं खुली', 'That file could not be opened'), true);
  }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await Store.login($('#email').value.trim(), $('#password').value);
    await start();
  } catch (err) {
    console.error(err);
    toast(t('लॉग इन नहीं हुआ। ईमेल, पासवर्ड और इंटरनेट देखें।', 'Login failed. Check email, password and internet.'), true);
  }
});
addEventListener('hashchange', async () => { await stopRec(); if (!route().startsWith('edit-')) editDraft = null; if (!isMeasForm()) measDraft = null; if (ready) { keepDraft(); render(); } });
addEventListener('online', () => { if (Store.startedOffline) location.reload(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
document.addEventListener('visibilitychange', async () => {
  // Picks up changes made on the other device and deletes expired orders.
  if (document.hidden || !ready || /^(new|edit|naapform)/.test(route())) return;
  await refresh(); render();
});

let ready = false;
async function start() {
  await refresh();
  newDraft = (await Store.kv.get('draft')) || null;
  ready = true;
  if (window.CONFIG.DEMO && typeof seed === 'function') await seed();
  render();
}
(async () => {
  try {
    if (await Store.init()) await start();
    else $('#app').innerHTML = loginView();
  } catch (e) {
    console.error(e);
    $('#app').innerHTML = '<main><p class="empty">ऐप नहीं खुला। इंटरनेट देखकर दोबारा खोलें।<br>The app could not open. Check the internet and reopen.</p></main>';
  }
  if ('serviceWorker' in navigator) { try { await navigator.serviceWorker.register('sw.js'); } catch (e) {} }
})();
