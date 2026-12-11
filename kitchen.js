/* Aashiyana kitchen: recipes, servings, cook mode, timers, weekly planner and shopping list. */
(function () {
  'use strict';
  var A = window.AashiyanaApp, R = window.RECIPES || [], Dish = window.AashiyanaDish;
  if (!A || !R.length) return;
  var $ = A.$, $$ = A.$$, ur = A.ur, esc = A.esc, en = A.en, store = A.store, toast = A.toast, P = A.P;
  var CU = { all: ['سب', 'All'], pk: ['پاکستانی', 'Pakistani'], cn: ['چائنیز', 'Chinese'], it: ['اطالوی', 'Italian'], fast: ['فاسٹ فوڈ', 'Fast food'], ar: ['عربی', 'Arabic'] };
  var MEAL = { all: ['سب', 'All'], break: ['ناشتہ', 'Breakfast'], main: ['مین ڈش', 'Main'], snack: ['سنیکس', 'Snacks'], soup: ['سوپ', 'Soup'], sweet: ['میٹھا', 'Sweet'], drink: ['مشروب', 'Drinks'] };
  var TAGS = { quick: ['⚡ جلدی', 'Quick'], ramadan: ['🌙 رمضان', 'Ramadan'], guests: ['مہمانوں کے لیے', 'Guests'], kids: ['بچوں کے لیے', 'Kids'], budget: ['کم خرچ', 'Budget'], healthy: ['صحت مند', 'Healthy'], winter: ['سردیوں کے لیے', 'Winter'], fav: ['❤ محفوظ', 'Saved'] };
  var UNIT = { kg: ['کلو', 'kg'], g: ['گرام', 'g'], pao: ['پاؤ', 'pao'], cup: ['کپ', 'cup'], tbsp: ['کھانے کا چمچ', 'tbsp'], tsp: ['چائے کا چمچ', 'tsp'], pc: ['عدد', ''], ml: ['ملی لیٹر', 'ml'], l: ['لیٹر', 'l'], '': ['', ''] };
  var LVL = ['', 'آسان', 'درمیانہ', 'مشکل'], LVLEN = ['', 'Easy', 'Medium', 'Hard'];
  var st = { cu: 'all', meal: 'all', tag: '', q: '', have: '' }, serv = {};
  function byId(id) { return R.filter(function (r) { return r.id === id; })[0]; }
  function ph(r, cls) { return P('recipe-' + r.id, Dish.svg(r), cls); }

  function fmtNum(x) {
    if (x >= 10) return ur(Math.round(x));
    var q = Math.round(x * 4) / 4, w = Math.floor(q), f = q - w, fr = f === 0.25 ? '¼' : f === 0.5 ? '½' : f === 0.75 ? '¾' : '';
    if (q === 0) { w = 0; fr = '¼'; }
    return (w ? ur(w) : '') + (fr ? ' ' + fr : '');
  }
  function qty(i, f) {
    var q = i[2] * f, u = i[3];
    if (!i[2]) return ['حسبِ ذائقہ', 'to taste'];
    if (u === 'g' && q >= 1000) { q = q / 1000; u = 'kg'; }
    if (u === 'g') { q = Math.round(q / 5) * 5 || 5; return [ur(q) + ' گرام', q + ' g']; }
    if (u === 'ml') { q = Math.round(q / 10) * 10; return [ur(q) + ' ملی لیٹر', q + ' ml']; }
    if (u === 'pc') q = Math.max(0.5, Math.round(q * 2) / 2);
    var n = fmtNum(q), un = UNIT[u] || UNIT[''], enq = (Math.round(q * 4) / 4) + (un[1] ? ' ' + un[1] : '');
    return [n.trim() + (un[0] ? ' ' + un[0] : ''), enq];
  }
  function card(r, note) {
    return '<button class="pc" data-recipe="' + r.id + '">' + ph(r, 'shade') + '<div class="chipr"><span class="pill d">⏱ ' + ur(r.mins) + ' منٹ</span>' + (A.isSaved('recipe:' + r.id) ? '<span class="pill r">❤</span>' : '') + (note ? '<span class="pill g">' + note + '</span>' : '') + '</div><div class="t"><b>' + r.ur + '</b>' + en(r.en) + '</div></button>';
  }

  function chips(map, cur, key) {
    return Object.keys(map).map(function (k) { return '<button class="chip" data-k="' + key + '" data-v="' + k + '" aria-pressed="' + (cur === k) + '">' + map[k][0] + '<span class="en">' + map[k][1] + '</span></button>'; }).join('');
  }
  function match(r) {
    if (st.cu !== 'all' && r.cu !== st.cu) return 0;
    if (st.meal !== 'all' && r.meal !== st.meal) return 0;
    if (st.tag === 'fav' && !A.isSaved('recipe:' + r.id)) return 0;
    if (st.tag === 'quick' && r.mins > 30) return 0;
    if (st.tag && st.tag !== 'fav' && st.tag !== 'quick' && r.tags.indexOf(st.tag) < 0) return 0;
    var q = st.q.trim().toLowerCase();
    if (q && r.ur.indexOf(q) < 0 && r.en.toLowerCase().indexOf(q) < 0) return 0;
    var toks = st.have.split(/[,،]/).map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean);
    if (toks.length) {
      var n = 0; toks.forEach(function (t) { if (r.ing.some(function (i) { return i[0].indexOf(t) > -1 || i[1].toLowerCase().indexOf(t) > -1; })) n++; });
      return n || 0;
    }
    return 1;
  }
  function render() {
    var shop = store('shop') || [];
    $('#tab-kitchen').innerHTML = A.band('hero-kitchen', '', 'باورچی خانہ', 'Pakistani, Chinese, Italian, Arabic & fast food', ur(R.length) + ' ترکیبیں · ' + R.length + ' recipes', 'h-kitchen') +
      '<div class="tools" style="grid-template-columns:1fr 1fr 1fr;gap:8px"><button class="tool" data-planner style="min-height:92px;padding:10px"><i class="i2">📅</i><b style="font-size:14px">ہفتے کا مینو</b></button>' +
      '<button class="tool" data-shop style="min-height:92px;padding:10px"><i class="i4">🛒</i><b style="font-size:14px">فہرست' + (shop.length ? ' (' + ur(shop.filter(function (x) { return !x.d; }).length) + ')' : '') + '</b></button>' +
      '<button class="tool" data-k="tag" data-v="fav" style="min-height:92px;padding:10px"><i class="i5">❤</i><b style="font-size:14px">محفوظ</b></button></div>' +
      '<div class="search" style="margin-top:12px"><input id="kq" type="search" value="' + esc(st.q) + '" placeholder="🔍 ترکیب تلاش کریں  Search recipes" autocomplete="off"><input id="khave" type="search" value="' + esc(st.have) + '" placeholder="🥘 گھر میں کیا ہے؟ مثلاً: چکن، آلو  What do you have?" autocomplete="off"></div>' +
      '<div class="chips">' + chips(CU, st.cu, 'cu') + '</div><div class="chips">' + chips(MEAL, st.meal, 'meal') + '</div>' +
      '<div class="chips">' + Object.keys(TAGS).map(function (k) { return '<button class="chip" data-k="tag" data-v="' + k + '" aria-pressed="' + (st.tag === k) + '">' + TAGS[k][0] + '<span class="en">' + TAGS[k][1] + '</span></button>'; }).join('') + '</div>' +
      '<div id="klist"></div>' +
      '<p class="hint">مقدار اور وقت گھر کے اندازے پر ہیں، اپنے ذائقے کے مطابق کم زیادہ کریں۔ سب ترکیبیں حلال اجزا سے ہیں۔</p>';
    renderList();
  }
  function renderList() {
    var list = R.map(function (r) { return [r, match(r)]; }).filter(function (x) { return x[1]; });
    var have = st.have.trim();
    if (have) list.sort(function (a, b) { return b[1] - a[1]; });
    $('#klist').innerHTML = '<p class="sub pad" style="margin-top:4px">' + ur(list.length) + ' ترکیبیں ملیں</p>' + (list.length ? '<div class="grid" style="margin-top:6px">' + list.map(function (x) {
      return card(x[0], have ? ur(x[1]) + ' چیزیں ملتی ہیں' : '');
    }).join('') + '</div>' : '<div class="empty"><span class="big">🍳</span>کوئی ترکیب نہیں ملی۔' + en('No recipes found') + '</div>');
  }
  A.RENDER.kitchen = render;
  $('#tab-kitchen').addEventListener('input', function (e) {
    if (e.target.id === 'kq') { st.q = e.target.value; renderList(); }
    if (e.target.id === 'khave') { st.have = e.target.value; renderList(); }
  });
  $('#tab-kitchen').addEventListener('click', function (e) {
    var c = e.target.closest('[data-k]');
    if (c) { var k = c.dataset.k, v = c.dataset.v; if (k === 'tag') st.tag = st.tag === v ? '' : v; else st[k] = v; var y = $('#tab-kitchen').scrollTop; render(); $('#tab-kitchen').scrollTop = y; }
  });

  /* ---------- recipe detail ---------- */
  function detail(id) {
    var r = byId(id), n = serv[id] || r.serves, f = n / r.serves, timed = r.steps.filter(function (s) { return s[1]; }).length;
    A.openDetail({ photo: 'recipe-' + id, art: Dish.svg(r), save: 'recipe:' + id, body:
      '<h1>' + r.ur + '</h1>' + en(r.en) + '<div class="tags"><span class="badge">' + CU[r.cu][0] + ' · ' + CU[r.cu][1] + '</span><span class="badge">' + MEAL[r.meal][0] + '</span></div>' +
      '<div class="stats"><div class="stat"><i>⏱</i><b>' + ur(r.mins) + ' منٹ</b>' + en(r.mins + ' min') + '</div><div class="stat"><i>👥</i><b>' + ur(r.serves) + ' افراد</b>' + en('Serves ' + r.serves) + '</div><div class="stat"><i>' + ['', '🙂', '👩‍🍳', '🔥'][r.lvl] + '</i><b>' + LVL[r.lvl] + '</b>' + en(LVLEN[r.lvl]) + '</div></div>' +
      '<button class="btn terra" data-cook="' + id + '">👩‍🍳 پکانا شروع کریں · Cook mode</button>' +
      '<div class="stepper"><span>کتنے لوگوں کے لیے · Servings</span><button data-sv="-1" data-rid="' + id + '" aria-label="کم">−</button><b>' + ur(n) + '</b><button data-sv="1" data-rid="' + id + '" aria-label="زیادہ">+</button></div>' +
      '<h2>اجزا · <span class="en i">Ingredients (' + r.ing.length + ')</span></h2><div class="facts"><ul class="list ing">' + r.ing.map(function (i) { var q = qty(i, f); return '<li><span>' + i[0] + '<span class="en">' + i[1] + '</span></span><b>' + q[0] + '<span class="en">' + q[1] + '</span></b></li>'; }).join('') + '</ul></div>' +
      '<div class="two"><button class="btn" data-addshop="' + id + '">🛒 فہرست میں شامل کریں</button><button class="btn ghost" data-planadd="' + id + '">📅 مینو میں رکھیں</button></div>' +
      '<h2>طریقہ · <span class="en i">Method' + (timed ? ' · ' + timed + ' timers' : '') + '</span></h2><div class="facts"><ol class="steps">' + r.steps.map(function (s, i) {
        return '<li><input type="checkbox" data-rstep="' + i + '" aria-label="مکمل"><p>' + ur(i + 1) + '۔ ' + s[0] + (s[1] ? '<button class="tm" data-timer="' + s[1] + '" data-label="' + esc(r.ur) + '">⏱ ' + ur(s[1]) + ' منٹ ٹائمر</button>' : '') + '</p></li>';
      }).join('') + '</ol></div>' + (r.tip ? '<div class="goodtip">💡 ' + r.tip + '</div>' : '') +
      '<button class="btn share" data-rshare="' + id + '">📤 شیئر کریں · Share</button>' +
      '<h2>یہ بھی پسند آئیں گی · <span class="en i">You may also like</span></h2><div class="rail" style="margin:0 -18px">' + R.filter(function (x) { return x.id !== id && (x.cu === r.cu && x.meal === r.meal); }).concat(R.filter(function (x) { return x.id !== id && x.meal === r.meal && x.cu !== r.cu; })).slice(0, 8).map(function (x) { return card(x); }).join('') + '</div>' });
  }
  function shareText(id) {
    var r = byId(id), n = serv[id] || r.serves, f = n / r.serves;
    return '🍽 ' + r.ur + ' (' + r.en + ')\n⏱ ' + r.mins + ' منٹ · ' + n + ' افراد\n\nاجزا:\n' + r.ing.map(function (i) { return '• ' + i[0] + ': ' + qty(i, f)[0]; }).join('\n') + '\n\nطریقہ:\n' + r.steps.map(function (s, i) { return (i + 1) + '۔ ' + s[0]; }).join('\n') + '\n\n— آشیانہ | Aashiyana';
  }

  /* ---------- cook mode (big steps, screen stays on) ---------- */
  var ck = null, wake = null;
  function keepAwake(on) {
    try {
      if (on && navigator.wakeLock && !wake) navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }).catch(function () { /* not allowed */ });
      if (!on && wake) { wake.release(); wake = null; }
    } catch (e) { /* unsupported */ }
  }
  document.addEventListener('visibilitychange', function () { if (ck && document.visibilityState === 'visible') keepAwake(true); });
  function paintCook() {
    var r = byId(ck.id), s = r.steps[ck.i], n = r.steps.length, el = $('#cook');
    el.innerHTML = '<div class="ctop"><span>' + esc(r.ur) + '</span><button class="iconbtn" data-cookx aria-label="بند کریں" style="background:#273225">✕</button></div>' +
      '<div class="cprog"><i style="width:' + Math.round(100 * (ck.i + 1) / n) + '%"></i></div>' +
      '<div class="cnum">' + ur(ck.i + 1) + '<span style="font-size:22px;color:#6E7F6C"> / ' + ur(n) + '</span></div>' +
      '<div class="ctext">' + s[0] + '</div>' +
      (s[1] ? '<button class="ctm" data-timer="' + s[1] + '" data-label="' + esc(r.ur) + '">⏱ ' + ur(s[1]) + ' منٹ کا ٹائمر شروع کریں</button>' : '') +
      '<div class="cnav"><button data-cookp' + (ck.i ? '' : ' disabled style="opacity:.4"') + '>→ پچھلا</button><button class="nx" data-cookn>' + (ck.i === n - 1 ? '✓ مکمل' : 'اگلا ←') + '</button></div>';
  }
  function openCook(id) {
    ck = { id: id, i: 0 }; $('#cook').hidden = false; paintCook(); keepAwake(true);
    try { history.pushState('cook', ''); } catch (e) { /* ignore */ }
  }
  function closeCook() { ck = null; $('#cook').hidden = true; keepAwake(false); A.popOwn('cook'); }

  /* ---------- timer ---------- */
  var tm = null, tmInt = 0;
  function beep() { try { var C = window.AudioContext || window.webkitAudioContext, c = new C(), t = c.currentTime; [0, 0.3, 0.6, 1.2, 1.5, 1.8].forEach(function (d) { var o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.25, t + d); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.25); o.connect(g); g.connect(c.destination); o.start(t + d); o.stop(t + d + 0.25); }); } catch (e) { /* audio unavailable */ } }
  function paintTimer() {
    var el = $('#ktimer');
    if (!tm) { el.hidden = true; return; }
    var left = Math.max(0, Math.round((tm.end - Date.now()) / 1000));
    if (left === 0) { clearInterval(tmInt); el.hidden = true; var lbl = tm.label; tm = null; beep(); if (navigator.vibrate) { try { navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) { /* ignore */ } } toast('⏰ ٹائمر مکمل: ' + lbl); return; }
    el.hidden = false; el.style.zIndex = ck ? 50 : 35; el.innerHTML = '⏱ <b>' + ur(String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0')) + '</b> · ' + esc(tm.label) + ' <button data-tmstop>بند کریں</button>';
  }
  function startTimer(mins, label) {
    var LN = A.nativeLN(); clearInterval(tmInt);
    tm = { end: Date.now() + mins * 60000, label: label };
    tmInt = setInterval(paintTimer, 1000); paintTimer();
    if (LN) { LN.requestPermissions().then(function (r) { if (r && r.display === 'granted') LN.schedule({ notifications: [{ id: 700, title: '⏰ ٹائمر مکمل', body: label, schedule: { at: new Date(tm.end), allowWhileIdle: true } }] }); }).catch(function () { /* optional */ }); }
    toast('ٹائمر شروع: ' + ur(mins) + ' منٹ');
  }

  /* ---------- shopping list ---------- */
  function addShop(id, f) {
    var r = byId(id), list = store('shop') || [];
    f = f || (serv[id] || r.serves) / r.serves;
    r.ing.forEach(function (i) {
      if (!i[2]) { if (!list.some(function (x) { return x.u === i[0]; })) list.push({ u: i[0], e: i[1], q: '', d: 0 }); return; }
      var q = qty(i, f)[0], ex = list.filter(function (x) { return x.u === i[0] && !x.d; })[0];
      if (ex) ex.q = ex.q ? ex.q + ' + ' + q : q; else list.push({ u: i[0], e: i[1], q: q, d: 0 });
    });
    store('shop', list);
  }
  function shopView() {
    var list = store('shop') || [], left = list.filter(function (x) { return !x.d; }).length;
    A.openDetail('<h1>🛒 خریداری کی فہرست</h1>' + en('Shopping list · ' + left + ' to buy') +
      '<div style="display:flex;gap:8px;margin-top:10px"><input class="field" id="shopNew" placeholder="کوئی چیز لکھیں…  Add an item" style="margin:0"><button class="btn" data-shopadd style="width:auto;margin:0;padding:0 18px">+</button></div>' +
      (list.length ? '<div class="facts"><ul class="steps">' + list.map(function (x, i) {
        return '<li class="' + (x.d ? 'done' : '') + '"><input type="checkbox" data-sh="' + i + '"' + (x.d ? ' checked' : '') + ' aria-label="خرید لیا"><p>' + esc(x.u) + (x.q ? ' · <b>' + esc(x.q) + '</b>' : '') + (x.e ? en(x.e) : '') + '</p></li>';
      }).join('') + '</ul></div><button class="btn share" data-shshare>📤 شیئر کریں · Share</button><div class="two"><button class="btn ghost" data-shclear>✓ خریدی ہوئی ہٹائیں</button><button class="btn ghost" data-shall>🗑 سب ہٹائیں</button></div>'
        : '<div class="empty"><span class="big">🧺</span>فہرست خالی ہے۔' + en('Open a recipe and tap “Add to list”, or plan your week.') + '</div>'));
  }

  /* ---------- weekly meal planner ---------- */
  var WD = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'], WDE = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var SLOTS = [['l', 'دوپہر', 'Lunch'], ['d', 'رات', 'Dinner']];
  function plan() { return store('plan') || {}; }
  function dayKey(off) { var d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  var pick = null;
  function plannerView() {
    var p = plan(), filled = 0;
    var days = [0, 1, 2, 3, 4, 5, 6].map(function (off) {
      var d = new Date(); d.setDate(d.getDate() + off); var k = dayKey(off), e = p[k] || {};
      return '<div class="pday' + (off === 0 ? ' today' : '') + '"><h3><span>' + (off === 0 ? 'آج · ' : off === 1 ? 'کل · ' : '') + WD[d.getDay()] + ' <span class="en i">' + WDE[d.getDay()] + ' ' + d.getDate() + '</span></span></h3><div class="pslots">' + SLOTS.map(function (s) {
        var r = e[s[0]] && byId(e[s[0]]); if (r) filled++;
        return r ? '<button class="pslot f" data-pslot="' + k + ':' + s[0] + '">' + ph(r, 'shade') + '<span class="lbl pill d">' + s[1] + '</span><span class="t"><b>' + r.ur + '</b></span></button>'
          : '<button class="pslot" data-pslot="' + k + ':' + s[0] + '"><span class="t">＋ ' + s[1] + en(s[2]) + '</span></button>';
      }).join('') + '</div></div>';
    }).join('');
    A.openDetail({ photo: 'hero-kitchen', short: true, body: '<h1>📅 ہفتے کا مینو</h1>' + en('Weekly meal planner · tap a box to choose a dish') +
      '<div class="two"><button class="btn" data-pauto>✨ خود بنا دیں</button><button class="btn ghost" data-pshop' + (filled ? '' : ' disabled') + '>🛒 پورے ہفتے کی فہرست</button></div>' + days +
      (filled ? '<button class="btn ghost" data-pclear>🗑 مینو صاف کریں</button>' : '') });
    var s = $('#detail .dbody'); if (s) s.dataset.view = 'planner';
  }
  function pickerView(slot, pre) {
    pick = slot;
    var p = slot.split(':')[1] === 'l' ? R.filter(function (r) { return r.meal === 'main' || r.meal === 'soup'; }) : R.filter(function (r) { return r.meal === 'main' || r.meal === 'soup' || r.meal === 'snack'; });
    if (pre) p = R;
    A.openDetail('<h1>کیا پکائیں؟</h1>' + en('Choose a dish') + '<input class="field" id="pq" type="search" placeholder="🔍 تلاش  Search">' + (byId((plan()[slot.split(':')[0]] || {})[slot.split(':')[1]]) ? '<button class="btn ghost" data-punset>✕ یہ خانہ خالی کریں</button>' : '') +
      '<div class="picker" id="plist">' + p.map(function (r) { return card(r); }).join('') + '</div>');
  }
  function setSlot(slot, id) {
    var a = slot.split(':'), p = plan(); p[a[0]] = p[a[0]] || {}; if (id) p[a[0]][a[1]] = id; else delete p[a[0]][a[1]];
    var keep = {}; for (var o = -1; o < 14; o++) { var k = dayKey(o); if (p[k]) keep[k] = p[k]; } store('plan', keep);
  }
  function autoPlan() {
    var p = plan(), mains = R.filter(function (r) { return r.meal === 'main'; }), used = {}, seed = Math.floor(Date.now() / 864e5);
    function next(pool) { for (var t = 0; t < 40; t++) { var r = pool[(seed * 7 + t * 13 + Object.keys(used).length * 5) % pool.length]; if (!used[r.id]) { used[r.id] = 1; return r.id; } } return pool[0].id; }
    for (var o = 0; o < 7; o++) { var k = dayKey(o); p[k] = p[k] || {}; if (!p[k].l) p[k].l = next(mains.filter(function (r) { return r.cu === 'pk'; })); if (!p[k].d) p[k].d = next(mains); }
    store('plan', p); toast('✨ ہفتے کا مینو تیار'); plannerView();
  }
  function planShop() {
    var p = plan(), n = 0;
    for (var o = 0; o < 7; o++) { var e = p[dayKey(o)] || {}; ['l', 'd'].forEach(function (s) { if (e[s] && byId(e[s])) { addShop(e[s], 1); n++; } }); }
    toast('🛒 ' + ur(n) + ' کھانوں کا سامان فہرست میں'); shopView();
  }

  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-pslot]'))) return pickerView(t.dataset.pslot);
    if (pick && (t = e.target.closest('#plist [data-recipe]'))) { setSlot(pick, t.dataset.recipe); pick = null; e.stopPropagation(); return plannerView(); }
    if (pick && e.target.closest('[data-punset]')) { setSlot(pick, null); pick = null; return plannerView(); }
    if ((t = e.target.closest('[data-recipe]'))) { pick = null; return detail(t.dataset.recipe); }
    if ((t = e.target.closest('[data-sv]'))) { var id = t.dataset.rid, r = byId(id), n = (serv[id] || r.serves) + (+t.dataset.sv); serv[id] = Math.max(1, Math.min(30, n)); var y = $('#detail').scrollTop; detail(id); $('#detail').scrollTop = y; return; }
    if ((t = e.target.closest('[data-addshop]'))) { addShop(t.dataset.addshop); toast('🛒 فہرست میں شامل ہو گیا'); return; }
    if ((t = e.target.closest('[data-planadd]'))) { var rid = t.dataset.planadd, p = plan(); for (var o = 0; o < 7; o++) { var k = dayKey(o), en_ = p[k] || {}; if (!en_.d) { setSlot(k + ':d', rid); toast('📅 ' + (o ? WD[new Date(Date.now() + o * 864e5).getDay()] : 'آج') + ' رات کے مینو میں'); return; } if (!en_.l) { setSlot(k + ':l', rid); toast('📅 ' + (o ? WD[new Date(Date.now() + o * 864e5).getDay()] : 'آج') + ' دوپہر کے مینو میں'); return; } } toast('مینو بھرا ہوا ہے'); return; }
    if ((t = e.target.closest('[data-rshare]'))) return A.share(shareText(t.dataset.rshare));
    if ((t = e.target.closest('[data-timer]'))) return startTimer(+t.dataset.timer, t.dataset.label);
    if (e.target.closest('[data-tmstop]')) { clearInterval(tmInt); tm = null; paintTimer(); return; }
    if ((t = e.target.closest('[data-cook]'))) return openCook(t.dataset.cook);
    if (e.target.closest('[data-cookx]')) return closeCook();
    if (ck && e.target.closest('[data-cookp]')) { if (ck.i) { ck.i--; paintCook(); } return; }
    if (ck && e.target.closest('[data-cookn]')) { if (ck.i < byId(ck.id).steps.length - 1) { ck.i++; paintCook(); } else { closeCook(); toast('🎉 مزے سے کھائیں!'); } return; }
    if (e.target.closest('[data-shop]')) return shopView();
    if (e.target.closest('[data-planner]')) return plannerView();
    if (e.target.closest('[data-pauto]')) return autoPlan();
    if (e.target.closest('[data-pshop]')) return planShop();
    if (e.target.closest('[data-pclear]')) { if (confirm('پورا مینو صاف کر دیں؟')) { store('plan', {}); plannerView(); } return; }
    if (e.target.closest('[data-havecook]')) { A.showTab('kitchen'); setTimeout(function () { var h = $('#khave'); if (h) { h.scrollIntoView({ block: 'center' }); h.focus(); } }, 80); return; }
    if (e.target.closest('[data-shopadd]')) { var inp = $('#shopNew'), v = inp && inp.value.trim(); if (v) { var l = store('shop') || []; l.unshift({ u: v, e: '', q: '', d: 0 }); store('shop', l); shopView(); setTimeout(function () { var x = $('#shopNew'); if (x) x.focus(); }, 30); } return; }
    if (e.target.closest('[data-shshare]')) { var l2 = (store('shop') || []).filter(function (x) { return !x.d; }); return A.share('🛒 خریداری کی فہرست\n' + l2.map(function (x) { return '• ' + x.u + (x.q ? ': ' + x.q : ''); }).join('\n') + '\n\n— آشیانہ'); }
    if (e.target.closest('[data-shclear]')) { store('shop', (store('shop') || []).filter(function (x) { return !x.d; })); return shopView(); }
    if (e.target.closest('[data-shall]')) { if (confirm('پوری فہرست صاف کر دیں؟')) { store('shop', []); shopView(); } return; }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'shopNew') { var b = $('[data-shopadd]'); if (b) b.click(); } });
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'pq') return;
    var q = e.target.value.trim().toLowerCase();
    $$('#plist [data-recipe]').forEach(function (b) { var r = byId(b.dataset.recipe); b.hidden = !!q && r.ur.indexOf(q) < 0 && r.en.toLowerCase().indexOf(q) < 0; });
  });
  document.addEventListener('change', function (e) {
    var t = e.target.closest('input[data-rstep]'); if (t) t.closest('li').classList.toggle('done', t.checked);
    t = e.target.closest('input[data-sh]');
    if (t) { var l = store('shop') || []; l[+t.dataset.sh].d = t.checked ? 1 : 0; store('shop', l); t.closest('li').classList.toggle('done', t.checked); }
  });
  window.AashiyanaKitchen = { render: render, card: card, byId: byId, detail: detail };
})();
