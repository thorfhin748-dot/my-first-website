/* ===== NOIRÉ — script.js ===== */
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];

/* ---- Data (edit here) ---- */
const PRODUCTS = [
  { id:'sable', name:'SABLE', price:85, notes:['Black pepper','Amber','Cedarwood'], mood:'Dark, warm, confident', c:'#b9783a', s:0, m:['dark','warm','woody'],
    short:'Warm amber and dry wood, edged with pepper.', desc:'SABLE opens with a spark of black pepper and settles into amber and cedarwood. Close to the skin, steady, quietly confident.' },
  { id:'velvet-dusk', name:'VELVET DUSK', price:95, notes:['Rose','Saffron','Sandalwood'], mood:'Elegant, intimate, mysterious', c:'#7a2b3a', s:1, m:['floral','dark'],
    short:'Rose and saffron over creamy sandalwood.', desc:'A rose that arrives at twilight. Saffron adds a soft glow, and sandalwood keeps it intimate.' },
  { id:'still-noir', name:'STILL NOIR', price:90, notes:['Bergamot','Incense','Musk'], mood:'Calm, smoky, contemplative', c:'#5d6663', s:2, m:['fresh','dark','woody'],
    short:'Bright bergamot dissolving into quiet smoke.', desc:'Bergamot lifts the opening, then incense and musk bring a still, smoky calm.' },
  { id:'golden-hour', name:'GOLDEN HOUR', price:80, notes:['Mandarin','Vanilla','Tonka bean'], mood:'Warm, radiant, comforting', c:'#d9a441', s:3, m:['warm','sweet'],
    short:'Mandarin light on soft vanilla and tonka.', desc:'Late sun on skin. Mandarin glows over vanilla and tonka bean for a gentle, comforting sweetness.' }
];
const MOODS = { all:'All', warm:'Warm & comforting', fresh:'Fresh & clean', dark:'Dark & mysterious', floral:'Floral & elegant', woody:'Woody & grounded', sweet:'Sweet & addictive' };
const NOTES = {
  Bergamot:'A bright citrus opening with a fresh, elegant character.', Rose:'Soft petals, slightly green, romantic without being sweet.',
  Saffron:'Warm, leathery and faintly metallic, like golden thread.', Cedarwood:'Dry, woody, and quietly grounding.',
  Sandalwood:'Creamy, smooth wood with a milky softness.', Vanilla:'Soft sweetness with a warm, comforting presence.',
  Amber:'Resinous and glowing, a warm haze that lingers.', Musk:'Clean, skin-like softness that makes everything feel closer.',
  Incense:'Cool, smoky and meditative, like a quiet room.'
};
const JOURNAL = [
  { t:'How to Find Your Signature Scent', i:'Start with how you want to feel, not with a list of notes.', b:'Begin with a mood. Test two or three fragrances on skin, not paper, and give each a few hours. The one you keep noticing, and keep wanting to smell again, is usually the one.', c:'#b9783a', s:0 },
  { t:'Understanding Fragrance Notes', i:'Top, heart and base: how a perfume unfolds over a day.', b:'Top notes are the first impression and fade quickly. Heart notes shape the character. Base notes, such as amber or musk, stay longest. A fragrance is the way they move together.', c:'#7a2b3a', s:1 },
  { t:'Why Certain Scents Become Memories', i:'Smell connects to memory more directly than any other sense.', b:'Scent is processed close to the brain regions tied to emotion and memory, which is why a single note can bring back a place or a person. Wearing the same fragrance during a season can fix it in memory.', c:'#5d6663', s:2 }
];

/* ---- Storage helpers (wishlist + bag survive refresh) ---- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let wish = load('noire-wish', []);
let bag = load('noire-bag', []); // [{id, q}]
const money = n => '$' + n;
const byId = id => PRODUCTS.find(p => p.id === id);

/* ---- Original SVG bottle artwork (4 distinct shapes) ---- */
const SHAPES = [[30,52,60,96,4],[38,42,44,106,20],[34,46,52,102,26],[20,74,80,74,10]];
function bottle(c, s, uid) {
  const [x,y,w,h,r] = SHAPES[s], cx = x + w/2, g = 'g' + uid;
  return `<svg viewBox="0 0 120 160" aria-hidden="true"><defs>
    <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="#1a1210"/></linearGradient>
    <linearGradient id="${g}c" x1="0" x2="1"><stop offset="0" stop-color="#222"/><stop offset=".5" stop-color="#555"/><stop offset="1" stop-color="#151515"/></linearGradient></defs>
    <rect x="${cx-w*.22}" y="${y-26}" width="${w*.44}" height="26" rx="2" fill="url(#${g}c)"/>
    <rect x="${cx-w*.1}" y="${y-8}" width="${w*.2}" height="8" fill="#C5A77D"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="rgba(255,255,255,.06)" stroke="rgba(241,233,220,.5)" stroke-width="1"/>
    <rect x="${x+4}" y="${y+h*.28}" width="${w-8}" height="${h*.72-4}" rx="${Math.min(r,8)}" fill="url(#${g})" opacity=".92"/>
    <rect x="${x+w*.16}" y="${y+6}" width="3" height="${h-12}" rx="1.5" fill="#fff" opacity=".25"/>
    <rect x="${cx-w*.26}" y="${y+h*.52}" width="${w*.52}" height="${h*.22}" fill="#0B0B0D" opacity=".75"/>
    <text x="${cx}" y="${y+h*.65}" font-size="7" letter-spacing="2" text-anchor="middle" fill="#F1E9DC" font-family="Georgia,serif">NOIRÉ</text></svg>`;
}
const art = (p, cls = '') => `<div class="art ${cls}" ${cls ? '' : `data-open="${p.id}"`}>${bottle(p.c, p.s, p.id + Math.random().toString(36).slice(2,5))}</div>`;

/* ---- Toast ---- */
let tt; function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600); }

/* ---- Product cards ---- */
const card = p => `<article class="card reveal in">
  ${art(p)}
  <button class="wish" data-wish="${p.id}" aria-pressed="${wish.includes(p.id)}" aria-label="${wish.includes(p.id) ? 'Remove' : 'Add'} ${p.name} ${wish.includes(p.id) ? 'from' : 'to'} wishlist">${wish.includes(p.id) ? '♥' : '♡'}</button>
  <h3>${p.name}</h3><p>${p.short}</p><p class="notes-line">${p.notes.join(' · ')}</p>
  <div class="row"><span>${money(p.price)}</span><button class="link" data-open="${p.id}">View fragrance</button></div></article>`;
function renderGrids(mood = currentMood) {
  $('#grid').innerHTML = PRODUCTS.map(card).join('');
  const list = mood === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.m.includes(mood));
  $('#moodGrid').innerHTML = list.length ? list.map(card).join('') : '<p class="muted">No fragrances in this mood yet.</p>';
}
let currentMood = 'all';
$('#chips').innerHTML = Object.entries(MOODS).map(([k, v]) => `<button class="chip" data-mood="${k}" aria-pressed="${k === 'all'}">${v}</button>`).join('');
$('#chips').addEventListener('click', e => {
  const b = e.target.closest('[data-mood]'); if (!b) return;
  currentMood = b.dataset.mood;
  $$('.chip').forEach(c => c.setAttribute('aria-pressed', c === b));
  renderGrids();
});

/* ---- Static art sections ---- */
$('#heroArt').innerHTML = bottle('#b9783a', 0, 'hero');
$('#storyArt').outerHTML = `<div class="art story-art" role="img" aria-label="Amber glass bottle on dark stone">${bottle('#d9a441', 3, 'story')}</div>`;
$('#campArt').innerHTML = bottle('#b9783a', 0, 'camp');
$('#campArt').classList.add('art');
$('#journalGrid').innerHTML = JOURNAL.map((a, i) => `<article class="post reveal"><div class="art" role="img" aria-label="Editorial still life for ${a.t}">${bottle(a.c, a.s, 'j' + i)}</div>
  <h3>${a.t}</h3><p>${a.i}</p><button class="link" data-article="${i}">Read article</button></article>`).join('');

/* ---- Notes showcase ---- */
$('#noteList').innerHTML = Object.keys(NOTES).map((n, i) => `<li><button data-note-name="${n}" aria-pressed="${i === 0}">${n}</button></li>`).join('');
function showNote(n) {
  $('#noteName').textContent = n.toUpperCase(); $('#noteText').textContent = NOTES[n];
  $$('[data-note-name]').forEach(b => b.setAttribute('aria-pressed', b.dataset.noteName === n));
}
$('#noteList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showNote(b.dataset.noteName); });
$('#noteList').addEventListener('mouseover', e => { const b = e.target.closest('button'); if (b) showNote(b.dataset.noteName); });
showNote('Bergamot');

/* ---- Overlays ---- */
function closeAll() { ['#overlay', '#drawer', '#search', '#modal'].forEach(s => $(s).hidden = true); document.body.style.overflow = ''; }
function openLayer(...sel) { closeAll(); sel.forEach(s => $(s).hidden = false); document.body.style.overflow = 'hidden'; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
$('#overlay').addEventListener('click', closeAll);
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeAll(); });

function openProduct(id) {
  const p = byId(id); if (!p) return;
  $('#modalIn').className = 'modal-in';
  $('#modalIn').innerHTML = `<button class="x" data-close aria-label="Close">×</button>${art(p, 'big')}
    <div class="body"><p class="eyebrow">Eau de parfum</p><h2 id="mTitle">${p.name}</h2><p>${p.desc}</p>
    <dl><dt>Notes</dt><dd>${p.notes.join(', ')}</dd><dt>Mood</dt><dd>${p.mood}</dd><dt>Price</dt><dd>${money(p.price)}</dd></dl>
    <button class="btn" data-add="${p.id}">Add to bag</button></div>`;
  openLayer('#modal');
}
function openArticle(i) {
  const a = JOURNAL[i];
  $('#modalIn').className = 'modal-in text';
  $('#modalIn').innerHTML = `<button class="x" data-close aria-label="Close">×</button><p class="eyebrow">Journal</p><h2 id="mTitle" style="letter-spacing:0">${a.t}</h2><p class="body" style="padding:1rem 0;font-size:1.1rem;color:var(--gray)">${a.b}</p>`;
  openLayer('#modal');
}

/* ---- Wishlist ---- */
function toggleWish(id) {
  wish = wish.includes(id) ? wish.filter(w => w !== id) : [...wish, id];
  save('noire-wish', wish); renderGrids(); updateCounts();
  toast(wish.includes(id) ? 'Added to wishlist' : 'Removed from wishlist');
  if (!$('#drawer').hidden && $('#drawerTitle').textContent === 'Wishlist') showWish();
}
function showWish() {
  $('#drawerTitle').textContent = 'Wishlist';
  $('#drawerBody').innerHTML = wish.length ? wish.map(id => { const p = byId(id);
    return `<div class="line">${art(p, 'big')}<div><strong>${p.name}</strong><br><small>${money(p.price)}</small><br><button class="link" data-add="${id}">Add to bag</button></div><button data-wish="${id}" aria-label="Remove ${p.name}">×</button></div>`; }).join('')
    : '<p class="muted">Your wishlist is empty. Tap the heart on any fragrance to save it.</p>';
  openLayer('#overlay', '#drawer');
}

/* ---- Bag ---- */
const bagCount = () => bag.reduce((n, i) => n + i.q, 0);
function updateCounts() { $('#bagCount').textContent = bagCount(); $('#wishCount').textContent = wish.length; }
function addToBag(id) {
  const l = bag.find(i => i.id === id); l ? l.q++ : bag.push({ id, q: 1 });
  save('noire-bag', bag); updateCounts(); toast(byId(id).name + ' added to bag');
  if (!$('#drawer').hidden && $('#drawerTitle').textContent === 'Bag') showBag();
}
function changeQty(id, d) {
  const l = bag.find(i => i.id === id); if (!l) return;
  l.q += d; if (l.q < 1) bag = bag.filter(i => i !== l);
  save('noire-bag', bag); updateCounts(); showBag();
}
function showBag() {
  $('#drawerTitle').textContent = 'Bag';
  const total = bag.reduce((s, i) => s + byId(i.id).price * i.q, 0);
  $('#drawerBody').innerHTML = bag.length ? bag.map(i => { const p = byId(i.id);
    return `<div class="line">${art(p, 'big')}<div><strong>${p.name}</strong><br><small>${money(p.price)}</small>
      <div class="qty"><button data-qty="${p.id}" data-d="-1" aria-label="Decrease quantity">−</button><span>${i.q}</span><button data-qty="${p.id}" data-d="1" aria-label="Increase quantity">+</button></div></div>
      <button data-remove="${p.id}" aria-label="Remove ${p.name}">×</button></div>`; }).join('')
    + `<div class="total"><span>Total</span><span>${money(total)}</span></div><button class="btn" data-checkout style="width:100%">Checkout</button>
       <p class="demo">This is a demonstration. Checkout does not process real payments.</p>`
    : '<p class="muted">Your bag is empty.</p>';
  openLayer('#overlay', '#drawer');
}

/* ---- Search ---- */
$('#q').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  const hits = q ? PRODUCTS.filter(p => (p.name + ' ' + p.notes.join(' ') + ' ' + p.mood).toLowerCase().includes(q)) : [];
  $('#results').innerHTML = q ? (hits.length ? hits.map(p => `<button data-open="${p.id}">${p.name}<small>${p.notes.join(', ')} · ${money(p.price)}</small></button>`).join('') : '<p class="muted">No matches. Try “amber” or “rose”.</p>') : '';
});

/* ---- One delegated click handler ---- */
document.addEventListener('click', e => {
  const t = e.target.closest('button, a, [data-open]'); if (!t) return;
  const d = t.dataset;
  if (d.wish) toggleWish(d.wish);
  else if (d.open) openProduct(d.open);
  else if (d.add) addToBag(d.add);
  else if (d.qty) changeQty(d.qty, +d.d);
  else if (d.remove) { bag = bag.filter(i => i.id !== d.remove); save('noire-bag', bag); updateCounts(); showBag(); }
  else if (d.article) openArticle(+d.article);
  else if (d.checkout !== undefined) toast('Demo only: no payment was processed.');
  else if (d.note) { e.preventDefault(); toast(d.note + ' page is not part of this demo.'); }
  else if ('close' in d) closeAll();
  else if (t.id === 'bagBtn') showBag();
  else if (t.id === 'wishBtn') showWish();
  else if (t.id === 'searchBtn') { openLayer('#search'); $('#q').focus(); }
  else if (t.id === 'top-btn') window.scrollTo({ top: 0 });
  else if (t.id === 'announceClose') $('#announce').remove();
  else if (t.id === 'burger') { const o = $('#menu').classList.toggle('open'); t.setAttribute('aria-expanded', o); t.textContent = o ? '×' : '☰'; }
  else if (t.closest('#menu')) { $('#menu').classList.remove('open'); $('#burger').textContent = '☰'; $('#burger').setAttribute('aria-expanded', false); }
  if (d.open && t.closest('#results')) $('#search').hidden = true;
});

/* ---- Newsletter ---- */
$('#newsForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#email').value.trim(), m = $('#newsMsg');
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  m.className = ok ? '' : 'err';
  m.textContent = ok ? 'Thank you. You are on the list. (Demo: nothing was sent.)' : 'Please enter a valid email address.';
  if (ok) e.target.reset();
});

/* ---- Scroll reveal + back to top ---- */
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12 });
$$('.reveal').forEach(el => io.observe(el));
addEventListener('scroll', () => $('#top-btn').classList.toggle('show', scrollY > 700), { passive: true });

/* ---- Init ---- */
renderGrids(); updateCounts();
