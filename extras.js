/* Aashiyana extras: search everywhere, plant finder quiz, saved items, photo credits, and a photo diary for your own plants. */
(function () {
  'use strict';
  var A = window.AashiyanaApp, D = window.AashiyanaData, K = window.AashiyanaKitchen, Art = window.AashiyanaArt, R = window.RECIPES || [];
  if (!A) return;
  var $ = A.$, $$ = A.$$, ur = A.ur, esc = A.esc, en = A.en, store = A.store, toast = A.toast, P = A.P;

  /* ---------- search everywhere ---------- */
  function row(attr, key, art, t, tEn, sub) {
    return '<button class="row" ' + attr + '>' + P(key, art) + '<span class="m"><b>' + t + '</b>' + en(tEn) + (sub ? '<small>' + sub + '</small>' : '') + '</span></button>';
  }
  function openSearch() {
    var s = $('#search');
    s.innerHTML = '<div class="stop"><input class="field" id="sq" type="search" placeholder="🔍 پودے، ترکیبیں، مشاغل…  Search everything" autocomplete="off"><button data-sclose>بند</button></div><div class="res" id="sres"></div>';
    s.hidden = false; paintSearch('');
    try { history.pushState('search', ''); } catch (e) { /* ignore */ }
    setTimeout(function () { $('#sq').focus(); }, 50);
  }
  function hit(o, q) { return o.ur.indexOf(q) > -1 || o.en.toLowerCase().indexOf(q) > -1; }
  function paintSearch(q) {
    q = q.trim().toLowerCase();
    var res = $('#sres');
    if (!q) {
      var recent = (store('recent') || []).slice(0, 8);
      res.innerHTML = '<h3>مقبول تلاش · Popular</h3><div class="chips" style="padding:0;flex-wrap:wrap">' + ['بریانی', 'گلاب', 'منی پلانٹ', 'کڑھائی', 'پیزا', 'ٹماٹر', 'سموسہ', 'Aloe'].map(function (w) { return '<button class="chip" data-sword="' + w + '">' + w + '</button>'; }).join('') + '</div>' +
        (recent.length ? '<h3>حال ہی میں · Recent</h3><div class="chips" style="padding:0;flex-wrap:wrap">' + recent.map(function (w) { return '<button class="chip" data-sword="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>' : '');
      return;
    }
    var pl = D.PLANTS.filter(function (p) { return hit(p, q); }), rc = R.filter(function (r) { return hit(r, q) || r.ing.some(function (i) { return i[0].indexOf(q) > -1 || i[1].toLowerCase().indexOf(q) > -1; }); }),
      hb = D.HOBBIES.filter(function (h) { return hit(h, q); }), dy = D.DIY.filter(function (d) { return hit(d, q); }), rm = D.ROOMS.filter(function (r) { return hit(r, q); });
    var h = '';
    if (pl.length) h += '<h3>🌿 پودے · Plants (' + pl.length + ')</h3>' + pl.slice(0, 12).map(function (p) { return row('data-plant="' + p.id + '"', 'plant-' + p.id, Art.plant(p.kind, p.a, p.b), A.short(p.ur), p.en, p.sun); }).join('');
    if (rc.length) h += '<h3>🍽 ترکیبیں · Recipes (' + rc.length + ')</h3>' + rc.slice(0, 15).map(function (r) { return row('data-recipe="' + r.id + '"', 'recipe-' + r.id, window.AashiyanaDish.svg(r), r.ur, r.en, '⏱ ' + ur(r.mins) + ' منٹ · 👥 ' + ur(r.serves)); }).join('');
    if (hb.length) h += '<h3>🎨 مشاغل · Hobbies</h3>' + hb.map(function (x) { return row('data-hobby="' + x.id + '"', 'hobby-' + x.id, Art.icons[x.icon], x.ur, x.en, x.level + ' · ' + x.cost); }).join('');
    if (dy.length) h += '<h3>🛠 خود بنائیں · DIY</h3>' + dy.map(function (x) { return row('data-diy="' + x.id + '"', 'diy-' + x.id, Art.icons[x.icon], x.ur, x.en, x.cost + ' · ' + x.time); }).join('');
    if (rm.length) h += '<h3>🏠 کمرے · Rooms</h3>' + rm.map(function (x) { return row('data-go="decor"', 'room-' + x.id, '', x.ur, x.en, x.ideas.length + ' ideas'); }).join('');
    res.innerHTML = h || '<div class="empty"><span class="big">🔎</span>کچھ نہیں ملا۔' + en('Nothing found for “' + q + '”') + '</div>';
  }
  function remember(q) { q = (q || '').trim(); if (q.length < 2) return; var r = (store('recent') || []).filter(function (x) { return x !== q; }); r.unshift(q); store('recent', r.slice(0, 8)); }
  document.addEventListener('input', function (e) { if (e.target.id === 'sq') paintSearch(e.target.value); });
  document.addEventListener('click', function (e) {
    var t;
    if (e.target.closest('[data-search]')) return openSearch();
    if (e.target.closest('[data-sclose]')) { $('#search').hidden = true; A.popOwn('search'); return; }
    if ((t = e.target.closest('[data-sword]'))) { $('#sq').value = t.dataset.sword; paintSearch(t.dataset.sword); return; }
    if (e.target.closest('#sres [data-plant],#sres [data-recipe],#sres [data-hobby],#sres [data-diy],#sres [data-go]')) { remember($('#sq').value); $('#search').hidden = true; }
  }, true);

  /* ---------- plant finder quiz ---------- */
  var QS = [
    { k: 'where', q: 'پودا کہاں رکھیں گے؟', e: 'Where will it live?', o: [['indoor', '🛋', 'کمرے کے اندر', 'Indoors'], ['balcony', '🏙', 'بالکونی / کھڑکی', 'Balcony or window'], ['garden', '🌳', 'صحن یا لان', 'Courtyard or lawn'], ['kitchen', '🥬', 'سبزیاں اگانی ہیں', 'Grow vegetables & herbs']] },
    { k: 'light', q: 'وہاں دھوپ کتنی آتی ہے؟', e: 'How much sun does it get?', o: [[1, '⛅', 'بہت کم، صرف روشنی', 'Little, just daylight'], [2, '🌤', 'کچھ گھنٹے ہلکی دھوپ', 'A few hours of soft sun'], [3, '☀️', 'زیادہ تر دن تیز دھوپ', 'Strong sun most of the day']] },
    { k: 'care', q: 'دیکھ بھال کے لیے کتنا وقت ہے؟', e: 'How much time for care?', o: [['low', '😌', 'بہت کم، آسان پودا چاہیے', 'Very little, keep it easy'], ['mid', '🧑‍🌾', 'روزانہ تھوڑا وقت دے سکتا ہوں', 'A little every day']] },
    { k: 'want', q: 'آپ کیا چاہتے ہیں؟', e: 'What would you like?', o: [['green', '🌿', 'ہریالی اور تازہ ہوا', 'Greenery and fresh air'], ['flower', '🌸', 'رنگ برنگے پھول', 'Colourful flowers'], ['food', '🍅', 'کھانے کی چیزیں', 'Something to eat'], ['any', '✨', 'کچھ بھی', 'Anything']] },
    { k: 'pets', q: 'گھر میں بلی یا کتا ہے؟', e: 'Any cats or dogs at home?', o: [['yes', '🐾', 'جی ہاں', 'Yes'], ['no', '🚫', 'نہیں', 'No']] }
  ];
  var qa = {}, qi = 0;
  function food(p) { return p.where.indexOf('kitchen') > -1 || p.kind === 'herb' || p.kind === 'fruit' || p.kind === 'chilli'; }
  function score(p) {
    var s = 0, lt = A.lightOf(p);
    if (p.where.indexOf(qa.where) > -1) s += 4; else if (qa.where === 'balcony' && p.where.indexOf('garden') > -1) s += 1; else s -= 3;
    s -= Math.abs(lt - qa.light) * 2.2;
    if (qa.care === 'low') s += p.easy ? 2.5 : -2;
    if (qa.want === 'flower') s += p.kind === 'flower' ? 3 : -1;
    if (qa.want === 'food') s += food(p) ? 3 : -2;
    if (qa.want === 'green') s += !food(p) && p.kind !== 'flower' ? 2.5 : -1;
    if (qa.pets === 'yes') { if (p.pet === 'toxic') s -= 20; else if (p.pet === 'safe') s += 1; }
    return s;
  }
  function quizView() {
    if (qi >= QS.length) return quizResult();
    var q = QS[qi];
    A.openDetail({ photo: 'hero-plants', short: true, body: '<div class="qstep">Question ' + (qi + 1) + ' of ' + QS.length + '</div><div class="qbar"><i style="width:' + Math.round(100 * qi / QS.length) + '%"></i></div>' +
      '<h1>' + q.q + '</h1>' + en(q.e) + '<div class="qopts">' + q.o.map(function (o) { return '<button class="qopt" data-qa="' + o[0] + '"><i>' + o[1] + '</i><span>' + o[2] + en(o[3]) + '</span></button>'; }).join('') + '</div>' +
      (qi ? '<button class="btn ghost" data-qback>→ پچھلا سوال</button>' : '') });
  }
  function quizResult() {
    var list = D.PLANTS.map(function (p) { return [p, score(p)]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8);
    var top = list[0][1];
    A.openDetail({ photo: 'plant-' + list[0][0].id, art: Art.plant(list[0][0].kind, list[0][0].a, list[0][0].b), body:
      '<div class="qbar"><i style="width:100%"></i></div><h1>✨ آپ کے لیے بہترین پودے</h1>' + en('Your best matches') +
      '<p class="sub" style="margin-top:6px">سب سے اوپر: <b>' + list[0][0].ur + '</b></p>' +
      '<div class="grid" style="padding:0;margin-top:10px">' + list.map(function (x) { var pct = Math.max(55, Math.min(99, Math.round(99 - (top - x[1]) * 6))); return A.plantCard(x[0], '<span class="pill d">' + pct + '% match</span>'); }).join('') + '</div>' +
      '<button class="btn ghost" data-quiz>↻ دوبارہ کریں · Retake</button>' });
  }
  document.addEventListener('click', function (e) {
    var t;
    if (e.target.closest('[data-quiz]')) { qa = {}; qi = 0; return quizView(); }
    if ((t = e.target.closest('[data-qa]'))) { var k = QS[qi].k, v = t.dataset.qa; qa[k] = k === 'light' ? +v : v; qi++; return quizView(); }
    if (e.target.closest('[data-qback]')) { qi = Math.max(0, qi - 1); return quizView(); }
  });

  /* ---------- saved ---------- */
  function savedView() {
    var s = A.saved(), h = '';
    var groups = { plant: [], recipe: [], hobby: [], diy: [] };
    s.forEach(function (k) { var a = k.split(':'); if (groups[a[0]]) groups[a[0]].push(a[1]); });
    if (groups.plant.length) h += '<h2>🌿 پودے</h2><div class="grid" style="padding:0">' + groups.plant.map(A.plantById).filter(Boolean).map(function (p) { return A.plantCard(p); }).join('') + '</div>';
    if (groups.recipe.length && K) h += '<h2>🍽 ترکیبیں</h2><div class="grid" style="padding:0">' + groups.recipe.map(K.byId).filter(Boolean).map(function (r) { return K.card(r); }).join('') + '</div>';
    var hb = groups.hobby.map(function (id) { return D.HOBBIES.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    if (hb.length) h += '<h2>🎨 مشاغل</h2>' + hb.map(function (x) { return row('data-hobby="' + x.id + '"', 'hobby-' + x.id, Art.icons[x.icon], x.ur, x.en, x.level); }).join('');
    var dy = groups.diy.map(function (id) { return D.DIY.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    if (dy.length) h += '<h2>🛠 پراجیکٹ</h2>' + dy.map(function (x) { return row('data-diy="' + x.id + '"', 'diy-' + x.id, Art.icons[x.icon], x.ur, x.en, x.cost); }).join('');
    A.openDetail('<h1>❤ محفوظ</h1>' + en('Saved · tap the heart on any plant, recipe, hobby or project') + (h || '<div class="empty"><span class="big">🤍</span>ابھی کچھ محفوظ نہیں۔<br>کسی بھی صفحے پر اوپر ❤ دبائیں۔</div>'));
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-saved]')) savedView(); });

  /* ---------- photo credits ---------- */
  function creditsView() {
    var c = window.AashiyanaPhoto.credits();
    A.openDetail('<h1 style="font-size:24px">📷 تصاویر کے حوالہ جات</h1>' + en('Photo credits') +
      '<p class="sub">ایپ کی تصاویر Wikipedia / Wikimedia Commons سے آزاد لائسنس (Creative Commons یا Public domain) کے تحت لی گئی ہیں اور ایپ کے اندر محفوظ ہیں تاکہ بغیر انٹرنیٹ کے بھی نظر آئیں۔</p>' +
      '<div class="facts" style="direction:ltr;text-align:left"><ul class="list" style="font-family:var(--latin);font-size:12px">' + c.map(function (x) { return '<li>' + esc(x.key) + ': ' + esc(x.a) + ' · ' + esc(x.l) + ' · <span style="word-break:break-all">' + esc(x.f) + '</span></li>'; }).join('') + '</ul></div>');
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-credits]')) creditsView(); });

  /* ---------- photo diary (IndexedDB, stays on the phone) ---------- */
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('no idb'));
      var r = indexedDB.open('aashiyana', 1);
      r.onupgradeneeded = function () { var s = r.result.createObjectStore('journal', { keyPath: 'id', autoIncrement: true }); s.createIndex('plant', 'plant'); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function entries(plant) {
    return db().then(function (d) { return new Promise(function (res) {
      var out = [], q = d.transaction('journal').objectStore('journal').index('plant').openCursor(IDBKeyRange.only(plant));
      q.onsuccess = function () { var c = q.result; if (c) { out.push(c.value); c.continue(); } else res(out.sort(function (a, b) { return b.t - a.t; })); };
      q.onerror = function () { res([]); };
    }); }).catch(function () { return []; });
  }
  function put(v) { return db().then(function (d) { return new Promise(function (res, rej) { var tx = d.transaction('journal', 'readwrite'); tx.objectStore('journal').add(v); tx.oncomplete = res; tx.onerror = function () { rej(tx.error); }; }); }); }
  function del(id) { return db().then(function (d) { return new Promise(function (res) { var tx = d.transaction('journal', 'readwrite'); tx.objectStore('journal').delete(id); tx.oncomplete = res; }); }); }
  function shrink(file) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var s = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? res(b) : rej(new Error('encode')); }, 'image/jpeg', 0.84);
      };
      img.onerror = function () { URL.revokeObjectURL(u); rej(new Error('decode')); };
      img.src = u;
    });
  }
  var urls = [];
  function freeUrls() { urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; }
  function fmtDate(t) { var d = new Date(t); return ur(d.getDate()) + ' ' + D.MONTHS[d.getMonth()][0] + ' ' + ur(d.getFullYear()); }
  var jPlant = null;
  function journalView(id) {
    jPlant = id; var p = A.plantById(id), m = (store('mine') || {})[id] || {};
    entries(id).then(function (list) {
      freeUrls();
      var days = m.added ? Math.max(0, Math.floor((Date.now() - m.added) / 864e5)) : 0;
      A.openDetail({ photo: 'plant-' + id, art: Art.plant(p.kind, p.a, p.b), short: true, body:
        '<h1>📷 ' + A.short(p.ur) + ' کی ڈائری</h1>' + en('Photo diary · ' + days + ' days in your garden') +
        '<label class="btn terra" style="cursor:pointer">📸 نئی تصویر لیں · Add photo<input type="file" accept="image/*" capture="environment" id="jfile" hidden></label>' +
        '<textarea class="field" id="jnote" placeholder="نوٹ (اختیاری): مثلاً نیا پتا نکلا، کھاد ڈالی…  Note (optional)" style="margin-top:10px"></textarea>' +
        (list.length ? '<div class="jgrid">' + list.map(function (x) { var u = URL.createObjectURL(x.blob); urls.push(u); return '<div class="jitem"><img src="' + u + '" alt=""><div class="c">' + (x.note ? esc(x.note) : '') + '<small>' + fmtDate(x.t) + ' · <button class="x" data-jdel="' + x.id + '">ہٹائیں</button></small></div></div>'; }).join('') + '</div>'
          : '<div class="empty"><span class="big">🌱</span>اپنے پودے کی پہلی تصویر لیں اور ہر ہفتے اس کی بڑھوتری دیکھیں۔' + en('Take a photo every week and watch it grow.') + '</div>') +
        '<button class="btn ghost" data-plant="' + id + '">ℹ دیکھ بھال کی معلومات</button>' +
        '<button class="btn ghost" data-grm="' + id + '" style="color:var(--danger)">🗑 میرے باغ سے ہٹائیں</button>' });
    });
  }
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-journal]'))) return journalView(t.dataset.journal);
    if ((t = e.target.closest('[data-jdel]'))) { if (confirm('یہ تصویر ہٹا دیں؟')) del(+t.dataset.jdel).then(function () { journalView(jPlant); }); return; }
    if ((t = e.target.closest('[data-grm]'))) { if (confirm('یہ پودا میرے باغ سے ہٹا دیں؟ ڈائری کی تصاویر محفوظ رہیں گی۔')) { A.removeFromGarden(t.dataset.grm); A.closeDetail(); A.renderMine(); toast('ہٹا دیا'); } return; }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'jfile' || !e.target.files || !e.target.files[0]) return;
    var f = e.target.files[0], note = ($('#jnote') || {}).value || '';
    toast('تصویر محفوظ ہو رہی ہے…');
    shrink(f).then(function (b) { return put({ plant: jPlant, t: Date.now(), note: note.trim().slice(0, 200), blob: b }); })
      .then(function () { toast('📷 ڈائری میں محفوظ'); journalView(jPlant); })
      .catch(function () { toast('تصویر محفوظ نہیں ہو سکی'); });
  });
  /* show the newest diary photo of each of my plants on its My garden card */
  function ownPhotos(ids) {
    ids.forEach(function (id) {
      entries(id).then(function (l) {
        if (!l.length) return;
        var box = $('[data-g="' + id + '"] .ph'); if (!box) return;
        var img = new Image(); img.alt = ''; img.className = 'on'; img.src = URL.createObjectURL(l[0].blob);
        img.onload = function () { box.classList.add('has'); var old = box.querySelector('img'); if (old) old.remove(); box.appendChild(img); };
      });
    });
  }
  window.AashiyanaExtras = { ownPhotos: ownPhotos, openSearch: openSearch };
  if (A.cur() === 'mine') A.renderMine();
})();
