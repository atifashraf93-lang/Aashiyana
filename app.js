/* Aashiyana app logic: home, plants, decor, hobbies, details and My garden. */
(function () {
  'use strict';
  var D = window.AashiyanaData, Art = window.AashiyanaArt, Ph = window.AashiyanaPhoto;
  var DIG = '۰۱۲۳۴۵۶۷۸۹';
  function ur(n) { return String(n).replace(/\d/g, function (d) { return DIG[+d]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function store(k, v) {
    try {
      if (v === undefined) { var x = localStorage.getItem('aashiyana.' + k); return x === null ? null : JSON.parse(x); }
      localStorage.setItem('aashiyana.' + k, JSON.stringify(v));
    } catch (e) { /* storage unavailable */ }
    return null;
  }
  var DAY = 86400000, toastT = 0;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600); }
  function en(t, i) { return '<span class="en' + (i ? ' i' : '') + '">' + esc(t) + '</span>'; }
  function short(s) { return s.split(' (')[0]; }
  var ICON = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>'
  };

  /* ---------- photos ---------- */
  function plantById(id) { return D.PLANTS.filter(function (p) { return p.id === id; })[0]; }
  function pArt(p) { return Art.plant(p.kind, p.a, p.b); }
  function P(key, art, cls) { return Ph.box(key, art, cls); }
  function plantPh(p, cls) { return P('plant-' + p.id, pArt(p), cls); }
  function petPill(p) { return p.pet === 'safe' ? '<span class="pill g">🐾 محفوظ</span>' : p.pet === 'toxic' ? '<span class="pill r">⚠ پالتو کے لیے نقصان دہ</span>' : ''; }
  function petBadge(p) { return p.pet === 'safe' ? '<span class="pet safe">🐾 پالتو کے لیے محفوظ</span>' : p.pet === 'toxic' ? '<span class="pet toxic">⚠ پالتو کے لیے نقصان دہ</span>' : ''; }
  function lightOf(p) { var s = p.sunEn || ''; return /low|indirect|partial shade/i.test(s) ? 1 : /full sun|direct sun|sunny/i.test(s) ? 3 : 2; }

  /* ---------- saved (bookmarks) ---------- */
  var saved = store('saved') || [];
  (store('rfav') || []).forEach(function (id) { if (saved.indexOf('recipe:' + id) < 0) saved.push('recipe:' + id); });
  store('saved', saved);
  function isSaved(k) { return saved.indexOf(k) > -1; }
  function toggleSave(k) {
    var i = saved.indexOf(k); if (i > -1) saved.splice(i, 1); else saved.unshift(k);
    store('saved', saved); store('rfav', saved.filter(function (x) { return x.indexOf('recipe:') === 0; }).map(function (x) { return x.slice(7); }));
    toast(i > -1 ? 'محفوظ فہرست سے ہٹا دیا' : 'محفوظ کر لیا ❤');
    return i < 0;
  }

  /* ---------- tabs ---------- */
  var cur = 'home', rendered = {};
  var RENDER = {};
  function showTab(n, keep) {
    cur = n;
    $$('.tab').forEach(function (s) { s.hidden = s.id !== 'tab-' + n; });
    $$('#nav button').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === n)); });
    if (n === 'home' || n === 'mine' || !rendered[n]) { if (RENDER[n]) RENDER[n](); rendered[n] = 1; }
    if (!keep) $('#tab-' + n).scrollTop = 0;
    closeDetail(true);
  }
  $('#nav').addEventListener('click', function (e) { var b = e.target.closest('button[data-tab]'); if (b) showTab(b.dataset.tab); });

  function band(key, art, title, titleEn, count, id) {
    return '<div class="band">' + P(key, art, 'shade') + '<div class="txt"><h1 id="' + id + '">' + title + '</h1>' + en(titleEn) + (count ? '<span class="count">' + count + '</span>' : '') + '</div></div>';
  }
  function secHead(t, tEn, more) { return '<div class="sech"><div><h2>' + t + '</h2>' + en(tEn) + '</div>' + (more || '') + '</div>'; }

  /* ---------- plants ---------- */
  var FILTERS = [['all', 'سب', 'All'], ['easy', 'آسان', 'Easy'], ['indoor', 'گھر کے اندر', 'Indoor'], ['balcony', 'بالکونی', 'Balcony'], ['garden', 'صحن / لان', 'Garden'], ['kitchen', 'کچن گارڈن', 'Kitchen'], ['flower', 'پھول', 'Flowers'], ['pet', '🐾 پالتو کے لیے محفوظ', 'Pet-safe']];
  var filt = 'all', pq = '';
  var cityId = store('city') || 'khi';
  function cityObj() { return D.CITIES.filter(function (c) { return c.id === cityId; })[0] || D.CITIES[0]; }
  function plantCard(p, extra) {
    return '<button class="pc" data-plant="' + p.id + '">' + plantPh(p, 'shade') + '<div class="chipr">' + (p.easy ? '<span class="pill">آسان</span>' : '') + petPill(p) + (extra || '') + '</div><div class="t"><b>' + short(p.ur) + '</b>' + en(p.en) + '</div></button>';
  }
  function monthPlants() { var m = new Date().getMonth(); return D.PLANTS.filter(function (p) { return p.months.indexOf(m) > -1; }); }
  function monthBox() {
    var c = cityObj(), mo = new Date().getMonth(), frostNow = c.frost && (mo === 11 || mo === 0 || mo === 1), list = monthPlants();
    return '<div class="month"><b>📅 اس مہینے لگائیں: ' + D.MONTHS[mo][0] + '</b>' + en('Sow or plant this month: ' + D.MONTHS[mo][1]) +
      '<div class="chips">' + D.CITIES.map(function (x) { return '<button class="chip" data-city="' + x.id + '" aria-pressed="' + (x.id === cityId) + '">' + x.ur + '<span class="en">' + x.en + '</span></button>'; }).join('') + '</div>' +
      '<p class="cnote">' + c.note + '</p>' + (frostNow ? '<div class="frost">❄ ان دنوں کورا پڑ سکتا ہے؛ نازک پودے اندر رکھیں اور رات کو ڈھانپ دیں۔</div>' : '') +
      '<div class="rail" style="padding-top:8px">' + list.map(function (p) { return '<button class="mini" data-plant="' + p.id + '">' + plantPh(p) + short(p.ur) + '</button>'; }).join('') + '</div></div>';
  }
  function renderPlantsTab() {
    $('#tab-plants').innerHTML = band('hero-plants', '', 'پودے', 'Plants for home, balcony and kitchen garden', ur(D.PLANTS.length) + ' پودے · ' + D.PLANTS.length + ' plants', 'h-plants') +
      '<div class="search"><input id="plantSearch" type="search" value="' + esc(pq) + '" placeholder="پودا تلاش کریں  Search plants" autocomplete="off"></div>' +
      '<div class="chips" id="plantFilters"></div><div class="grid" id="plantGrid"></div>' +
      '<div class="sec" id="monthSec">' + monthBox() + '</div>' +
      '<div class="sec">' + secHead('🩺 پودوں کے مسائل اور حل', 'Plant doctor: problems and fixes') + D.PESTS.map(function (x) {
        return '<details class="pest"><summary>' + x.ur + '&nbsp;' + en('· ' + x.en, 1) + '</summary><p><b>وجہ:</b> ' + x.cause + en(x.causeEn) + '</p><div class="fix"><p><b>حل:</b> ' + x.fix + en(x.fixEn) + '</p></div></details>';
      }).join('') + '</div>';
    renderFilters(); renderPlants();
  }
  RENDER.plants = renderPlantsTab;
  function renderFilters() {
    $('#plantFilters').innerHTML = FILTERS.map(function (f) { return '<button class="chip" data-f="' + f[0] + '" aria-pressed="' + (filt === f[0]) + '">' + f[1] + '<span class="en">' + f[2] + '</span></button>'; }).join('');
  }
  function renderPlants() {
    var q = pq.trim().toLowerCase();
    var list = D.PLANTS.filter(function (p) {
      if (filt === 'easy' && !p.easy) return false;
      if (filt === 'pet' && p.pet !== 'safe') return false;
      if (filt === 'flower' && p.kind !== 'flower') return false;
      if (['indoor', 'balcony', 'garden', 'kitchen'].indexOf(filt) > -1 && p.where.indexOf(filt) < 0) return false;
      return !q || p.ur.indexOf(q) > -1 || p.en.toLowerCase().indexOf(q) > -1;
    });
    $('#plantGrid').innerHTML = list.length ? list.map(function (p) { return plantCard(p); }).join('') : '<div class="empty" style="grid-column:1/-1"><span class="big">🌱</span>کوئی پودا نہیں ملا۔' + en('No plants found') + '</div>';
  }
  document.addEventListener('input', function (e) { if (e.target.id === 'plantSearch') { pq = e.target.value; renderPlants(); } });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('#plantFilters [data-f]'); if (b) { filt = b.dataset.f; renderFilters(); renderPlants(); return; }
    var c = e.target.closest('[data-city]'); if (c) { cityId = c.dataset.city; store('city', cityId); var ms = $('#monthSec'); if (ms) ms.innerHTML = monthBox(); return; }
  });

  /* ---------- decor ---------- */
  function renderDecor() {
    $('#tab-decor').innerHTML = band('hero-decor', '', 'گھر کی سجاوٹ', 'Simple, low-cost ideas for every room', ur(D.ROOMS.length) + ' کمرے · ' + ur(D.DIY.length) + ' پراجیکٹ', 'h-decor') +
      secHead('🏠 کمرے کے حساب سے', 'By room · tap a room to open its ideas') +
      D.ROOMS.map(function (r) {
        return '<details class="room"><summary>' + P('room-' + r.id, Art.scenes[r.scene], 'shade') + '<span class="iconbtn tog">' + ICON.chev + '</span><div class="t"><b>' + r.ur + '</b>' + en(r.en + ' · ' + r.ideas.length + ' ideas') + '</div></summary>' +
          r.ideas.map(function (i) { return '<div class="idea"><strong>' + i[0] + '</strong>' + en(i[1]) + '<p>' + i[2] + '</p>' + en(i[3]) + '</div>'; }).join('') + '</details>';
      }).join('') +
      '<div class="sec">' + secHead('🛠 خود بنائیں', 'DIY projects') + '<div class="rail big">' + D.DIY.map(diyCard).join('') + '</div></div>';
  }
  RENDER.decor = renderDecor;
  function diyCard(d) {
    var prog = (store('diy.' + d.id) || []).length;
    return '<button class="pc" data-diy="' + d.id + '">' + P('diy-' + d.id, Art.icons[d.icon], 'shade') + '<div class="chipr"><span class="pill">💰 ' + d.cost + '</span><span class="pill d">⏱ ' + d.time + '</span>' + (prog ? '<span class="pill g">' + ur(prog) + '/' + ur(d.steps.length) + '</span>' : '') + '</div><div class="t"><b>' + d.ur + '</b>' + en(d.en) + '</div></button>';
  }
  function renderHobbies() {
    $('#tab-hobby').innerHTML = band('hero-hobby', '', 'مشاغل', 'Learn, make, and earn from home', ur(D.HOBBIES.length) + ' مشاغل', 'h-hobby') +
      '<div class="grid">' + D.HOBBIES.map(function (h) {
        return '<button class="pc" data-hobby="' + h.id + '">' + P('hobby-' + h.id, Art.icons[h.icon], 'shade') + '<div class="chipr"><span class="pill">' + h.level + '</span></div><div class="t"><b>' + h.ur + '</b>' + en(h.en) + '</div></button>';
      }).join('') + '</div><p class="hint">ہر مشغلے کے ساتھ کمائی کا ایک آسان خیال بھی دیا گیا ہے۔</p>';
  }
  RENDER.hobby = renderHobbies;

  /* ---------- detail sheet ---------- */
  var lastScroll = 0;
  /* o: { photo:key, art:svg, short:bool, save:'kind:id', body:html } or an html string */
  function openDetail(o) {
    if (typeof o === 'string') o = { body: o };
    var d = $('#detail'), sv = o.save ? isSaved(o.save) : false;
    d.innerHTML = '<div class="dhead"><div class="bar"><button class="iconbtn" id="dBack" aria-label="واپس">' + ICON.back + '</button>' +
      (o.save ? '<button class="iconbtn" data-save="' + o.save + '" aria-pressed="' + sv + '" aria-label="محفوظ کریں">' + ICON.heart + '</button>' : '') + '</div></div>' +
      (o.photo ? '<div class="dhero' + (o.short ? ' short' : '') + '">' + P(o.photo, o.art || '') + '</div><div class="dbody">' : '<div class="dbody noimg">') + o.body + (o.photo ? Ph.credit(o.photo) : '') + '</div>';
    if (d.hidden) lastScroll = 0;
    d.hidden = false; d.scrollTop = 0;
    if (history.state !== 'detail') try { history.pushState('detail', ''); } catch (e) { /* ignore */ }
  }
  var skipPop = 0;
  /* undo our own history entry without letting the resulting popstate close anything else */
  function popOwn(state) { if (history.state === state) { skipPop++; try { history.back(); } catch (e) { skipPop--; } } }
  function closeDetail(silent) { var d = $('#detail'); if (!d.hidden) { d.hidden = true; d.innerHTML = ''; } if (!silent) popOwn('detail'); }
  window.addEventListener('popstate', function () {
    if (skipPop) { skipPop--; return; }
    if (!$('#cook').hidden) { $('#cook').hidden = true; return; }
    if (!$('#search').hidden) { $('#search').hidden = true; return; }
    if (!$('#detail').hidden) { $('#detail').hidden = true; $('#detail').innerHTML = ''; }
  });
  function fact(label, labelEn, u, e) { return '<div class="fact"><small>' + label + ' · ' + labelEn + '</small>' + u + (e ? en(e) : '') + '</div>'; }
  function shareBtn(kind, id) { return '<button class="btn share" data-share="' + kind + ':' + id + '">📤 واٹس ایپ وغیرہ پر شیئر کریں · Share</button>'; }
  function shareText(kind, id) {
    var t;
    if (kind === 'plant') { var p = plantById(id); t = '🌿 ' + p.ur + ' (' + p.en + ')\nدھوپ: ' + p.sun + '\nپانی: ' + p.waterTxt + '\nمٹی: ' + p.soil + '\nٹپ: ' + p.tip; }
    else if (kind === 'diy') { var d = D.DIY.filter(function (x) { return x.id === id; })[0]; t = '🛠 ' + d.ur + ' (' + d.en + ')\nخرچ: ' + d.cost + ' · وقت: ' + d.time + '\n' + d.steps.map(function (s, i) { return ur(i + 1) + '۔ ' + s[0]; }).join('\n'); }
    else { var h = D.HOBBIES.filter(function (x) { return x.id === id; })[0]; t = '✨ ' + h.ur + ' (' + h.en + ')\n' + h.about + '\n' + h.steps.map(function (s, i) { return ur(i + 1) + '۔ ' + s[0]; }).join('\n'); }
    return t + '\n\n— آشیانہ | Aashiyana';
  }
  function share(txt) {
    if (navigator.share) navigator.share({ text: txt }).catch(function () { /* cancelled */ });
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('کاپی ہو گیا'); });
    else toast('شیئر کی سہولت دستیاب نہیں');
  }
  function plantDetail(id) {
    var p = plantById(id), mine = (store('mine') || {})[id], lt = lightOf(p);
    var months = p.months.map(function (m) { return D.MONTHS[m][0]; }).join('، ');
    var monthsEn = p.months.map(function (m) { return D.MONTHS[m][1].slice(0, 3); }).join(', ');
    var similar = D.PLANTS.filter(function (x) { return x.id !== id && (x.kind === p.kind || x.where[0] === p.where[0]); }).slice(0, 8);
    openDetail({ photo: 'plant-' + id, art: pArt(p), save: 'plant:' + id, body:
      '<h1>' + p.ur + '</h1>' + en(p.en) + '<div class="tags">' + (p.easy ? '<span class="badge">✓ آسان · Easy</span>' : '') + petBadge(p) + p.where.map(function (w) { return '<span class="badge">' + D.WHERE[w][0] + '</span>'; }).join('') + '</div>' +
      '<div class="stats"><div class="stat"><i>' + (lt === 1 ? '⛅' : lt === 2 ? '🌤' : '☀️') + '</i><b>' + (lt === 1 ? 'کم روشنی' : lt === 2 ? 'درمیانی' : 'تیز دھوپ') + '</b>' + en(lt === 1 ? 'Low light' : lt === 2 ? 'Medium' : 'Full sun') + '</div>' +
      '<div class="stat"><i>💧</i><b>ہر ' + ur(p.water) + ' دن</b>' + en('Every ' + p.water + ' days') + '</div>' +
      '<div class="stat"><i>' + (p.easy ? '😊' : '🧑‍🌾') + '</i><b>' + (p.easy ? 'آسان' : 'توجہ چاہیے') + '</b>' + en(p.easy ? 'Easy care' : 'Some care') + '</div></div>' +
      '<div class="facts">' + fact('دھوپ', 'Sunlight', p.sun, p.sunEn) + fact('پانی', 'Watering', p.waterTxt, 'About every ' + p.water + ' days') + fact('مٹی', 'Soil', p.soil) +
      fact('کب لگائیں', 'When to plant', months, monthsEn) + (p.pet ? fact('پالتو جانور', 'Pets', p.pet === 'safe' ? 'عام طور پر بلی اور کتے کے لیے محفوظ مانا جاتا ہے۔' : 'بلی اور کتے کے لیے نقصان دہ مانا جاتا ہے۔', p.pet === 'safe' ? 'Generally considered non-toxic to cats and dogs (ASPCA).' : 'Considered toxic to cats and dogs (ASPCA).') : '') + '</div>' +
      '<div class="goodtip">💡 ' + p.tip + en(p.tipEn) + '</div>' +
      (p.warn ? '<div class="warn">⚠ ' + p.warn + en(p.warnEn) + '</div>' : '') +
      '<button class="btn' + (mine ? ' ghost' : '') + '" id="addMine" data-id="' + id + '"' + (mine ? ' disabled' : '') + '>' + (mine ? '✓ میرے باغ میں موجود ہے' : '🪴 میرے باغ میں شامل کریں · Add to my garden') + '</button>' + shareBtn('plant', id) +
      (similar.length ? '<h2>ملتے جلتے پودے · <span class="en i">Similar plants</span></h2><div class="rail" style="margin:0 -18px">' + similar.map(function (x) { return plantCard(x); }).join('') + '</div>' : '') });
  }
  function diyDetail(id) {
    var d = D.DIY.filter(function (x) { return x.id === id; })[0], prog = store('diy.' + id) || [];
    openDetail({ photo: 'diy-' + id, art: Art.icons[d.icon], save: 'diy:' + id, body:
      '<h1>' + d.ur + '</h1>' + en(d.en) + '<div class="tags"><span class="badge">💰 ' + d.cost + ' · ' + d.costEn + '</span><span class="badge">⏱ ' + d.time + ' · ' + d.timeEn + '</span></div>' +
      '<h2>ضرورت کی چیزیں · <span class="en i">Materials</span></h2><div class="facts"><ul class="list">' + d.need.map(function (n, i) { return '<li>' + n + en(d.needEn[i]) + '</li>'; }).join('') + '</ul></div>' +
      '<h2>طریقہ · <span class="en i">Steps (' + prog.length + '/' + d.steps.length + ' done)</span></h2><div class="facts"><ol class="steps">' + d.steps.map(function (s, i) {
        var on = prog.indexOf(i) > -1;
        return '<li class="' + (on ? 'done' : '') + '"><input type="checkbox" data-step="' + i + '" data-id="' + id + '"' + (on ? ' checked' : '') + ' aria-label="مکمل"><p>' + ur(i + 1) + '۔ ' + s[0] + en(s[1]) + '</p></li>';
      }).join('') + '</ol></div>' + shareBtn('diy', id) });
  }
  function hobbyDetail(id) {
    var h = D.HOBBIES.filter(function (x) { return x.id === id; })[0];
    openDetail({ photo: 'hobby-' + id, art: Art.icons[h.icon], save: 'hobby:' + id, body:
      '<h1>' + h.ur + '</h1>' + en(h.en) + '<div class="tags"><span class="badge">📈 ' + h.level + ' · ' + h.levelEn + '</span><span class="badge">💰 ' + h.cost + ' · ' + h.costEn + '</span></div>' +
      '<div class="facts">' + fact('تعارف', 'About', h.about, h.aboutEn) + '</div>' +
      '<h2>ضرورت کی چیزیں · <span class="en i">Materials</span></h2><div class="facts"><ul class="list">' + h.need.map(function (n, i) { return '<li>' + n + en(h.needEn[i]) + '</li>'; }).join('') + '</ul></div>' +
      '<h2>شروع کیسے کریں · <span class="en i">Getting started</span></h2><div class="facts"><ol class="steps">' + h.steps.map(function (s, i) { return '<li><p>' + ur(i + 1) + '۔ ' + s[0] + en(s[1]) + '</p></li>'; }).join('') + '</ol></div>' +
      (h.safety ? '<div class="warn">⚠ ' + h.safety + en(h.safetyEn) + '</div>' : '') +
      '<div class="goodtip">💰 <b>کمائی کا موقع:</b> ' + h.earn + en(h.earnEn) + '</div>' + shareBtn('hobby', id) });
  }

  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-plant]'))) return plantDetail(t.dataset.plant);
    if ((t = e.target.closest('[data-diy]'))) return diyDetail(t.dataset.diy);
    if ((t = e.target.closest('[data-hobby]'))) return hobbyDetail(t.dataset.hobby);
    if (e.target.closest('#dBack')) return closeDetail();
    if ((t = e.target.closest('[data-save]'))) { t.setAttribute('aria-pressed', String(toggleSave(t.dataset.save))); return; }
    if ((t = e.target.closest('[data-share]'))) { var sp = t.dataset.share.split(':'); return share(shareText(sp[0], sp[1])); }
    if ((t = e.target.closest('#addMine'))) {
      var m = store('mine') || {}; m[t.dataset.id] = { added: Date.now(), watered: Date.now(), fed: Date.now() }; store('mine', m);
      scheduleReminders(); toast('🪴 میرے باغ میں شامل ہو گیا'); t.disabled = true; t.classList.add('ghost'); t.textContent = '✓ میرے باغ میں موجود ہے'; return;
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target.closest('input[data-step]'); if (!t) return;
    var key = 'diy.' + t.dataset.id, a = store(key) || [], i = +t.dataset.step, ix = a.indexOf(i);
    if (t.checked && ix < 0) a.push(i); if (!t.checked && ix > -1) a.splice(ix, 1);
    store(key, a); t.closest('li').classList.toggle('done', t.checked);
    if (t.checked && a.length === $$('input[data-step]').length) toast('🎉 شاباش! پراجیکٹ مکمل');
  });

  /* ---------- my garden ---------- */
  function feedDays(p) { return p.kind === 'cactus' || p.kind === 'aloe' || p.kind === 'spiky' ? 60 : 30; }
  function logWater() { var l = store('wlog') || [], d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / DAY); l.push(d); store('wlog', l.slice(-400)); }
  function renderMine() {
    var m = store('mine') || {}, ids = Object.keys(m).filter(plantById), now = Date.now();
    var wl = store('wlog') || [], mo = new Date(); mo.setDate(1); mo.setHours(0, 0, 0, 0);
    var monthStart = Math.floor((mo.getTime() - mo.getTimezoneOffset() * 60000) / DAY), thisMonth = wl.filter(function (d) { return d >= monthStart; }).length;
    var due = ids.filter(function (id) { return m[id].watered + plantById(id).water * DAY <= now; });
    var h = band('hero-garden', '', 'میرا باغ', 'Your plants, watering and photo diary', '', 'h-mine').replace('class="band"', 'class="band tall"') +
      '<div class="gstats"><div><b>' + ids.length + '</b><span>میرے پودے</span></div><div><b>' + due.length + '</b><span>پانی باقی</span></div><div><b>' + thisMonth + '</b><span>اس ماہ پانی</span></div></div>';
    if (!ids.length) {
      h += '<div class="empty"><span class="big">🪴</span>ابھی کوئی پودا شامل نہیں۔<br>کوئی پودا کھولیں اور «میرے باغ میں شامل کریں» دبائیں۔' + en('No plants yet. Open a plant and tap “Add to my garden”.') +
        '<button class="btn" data-go="plants" style="max-width:280px;margin:14px auto 0">🌿 پودے دیکھیں</button><button class="btn ghost" data-quiz style="max-width:280px;margin:10px auto 0">✨ میرے لیے پودا تلاش کریں</button></div>';
    } else {
      if (due.length > 1) h += '<div class="pad" style="margin-top:14px"><button class="btn" data-waterall style="margin-top:0;background:#2C7FB0">💧 سب کو پانی دے دیا (' + ur(due.length) + ')</button></div>';
      h += '<div style="margin-top:16px">' + ids.sort(function (a, b) { return (m[a].watered + plantById(a).water * DAY) - (m[b].watered + plantById(b).water * DAY); }).map(function (id) {
        var p = plantById(id), e = m[id], next = e.watered + p.water * DAY, left = Math.ceil((next - now) / DAY), late = left <= 0;
        var pct = Math.max(4, Math.min(100, 100 * (next - now) / (p.water * DAY)));
        var fed = e.fed || e.added, fleft = Math.ceil((fed + feedDays(p) * DAY - now) / DAY);
        var txt = late ? '💧 پانی دینے کا وقت ہو گیا' : (left === 1 ? 'کل پانی دیں' : ur(left) + ' دن بعد پانی دیں');
        return '<div class="gcard" data-g="' + id + '"><div class="top">' + plantPh(p) + '<div class="m"><b>' + short(p.ur) + '</b><span class="due ' + (late ? 'late' : 'ok') + '">' + txt + '</span>' +
          '<div class="meter"><i class="' + (late ? 'late' : '') + '" style="width:' + (late ? 100 : pct) + '%"></i></div><small style="font-size:12px;color:var(--muted)">' + (fleft <= 0 ? '🌱 کھاد ڈالنے کا وقت' : '🌱 کھاد: ' + ur(fleft) + ' دن بعد') + '</small></div></div>' +
          '<div class="gacts"><button class="w" data-water="' + id + '">💧 پانی دیا</button><button data-feed="' + id + '">🌱 کھاد</button><button data-journal="' + id + '">📷 ڈائری</button><button data-plant="' + id + '">ℹ</button></div></div>';
      }).join('') + '</div>';
    }
    h += '<div class="sec">' + secHead('⚙ ترتیبات', 'Settings') + '<div class="card">' +
      (nativeLN() ? '<div class="setrow"><span>🔔 یاد دہانیاں<span class="en">Watering & monthly planting reminders</span></span><button class="sw" id="remBtn" aria-pressed="' + !!store('rem') + '" aria-label="یاد دہانیاں"></button></div>' : '') +
      '<div class="setrow"><span>🌙 ڈارک موڈ<span class="en">Dark mode</span></span><button class="sw" data-themebtn aria-pressed="' + (document.documentElement.dataset.theme === 'dark') + '" aria-label="ڈارک موڈ"></button></div>' +
      '<div class="setrow"><span>📊 گمنام استعمال کے اعداد<span class="en">Anonymous usage counts</span></span><button class="sw" id="statsBtn2" aria-pressed="' + (window.SMAA ? window.SMAA.statsOn() : false) + '" aria-label="اعداد"></button></div>' +
      '<div class="setrow"><span>❤ محفوظ چیزیں<span class="en">Saved items (' + saved.length + ')</span></span><button class="more" data-saved>کھولیں</button></div>' +
      '<div class="setrow"><span>📷 تصاویر کے حوالہ جات<span class="en">Photo credits</span></span><button class="more" data-credits>دیکھیں</button></div></div>' +
      '<p class="hint">آپ کا ریکارڈ اور تصاویر صرف آپ کے فون میں رہتی ہیں۔ اعداد میں نام، نمبر یا مقام نہیں لیا جاتا۔</p></div>';
    $('#tab-mine').innerHTML = h;
    if (window.AashiyanaExtras) window.AashiyanaExtras.ownPhotos(ids);
  }
  RENDER.mine = renderMine;
  $('#tab-mine').addEventListener('click', function (e) {
    var w = e.target.closest('[data-water]'), f = e.target.closest('[data-feed]'), m = store('mine') || {};
    if (w) { m[w.dataset.water].watered = Date.now(); store('mine', m); logWater(); toast('💧 پانی کا ریکارڈ درج ہو گیا'); renderMine(); scheduleReminders(); }
    if (f) { m[f.dataset.feed].fed = Date.now(); store('mine', m); toast('🌱 کھاد کا ریکارڈ درج ہو گیا'); renderMine(); }
    if (e.target.closest('[data-waterall]')) { var now = Date.now(); Object.keys(m).filter(plantById).forEach(function (id) { if (m[id].watered + plantById(id).water * DAY <= now) { m[id].watered = now; logWater(); } }); store('mine', m); toast('💧 سب کا ریکارڈ درج ہو گیا'); renderMine(); scheduleReminders(); }
    if (e.target.closest('#statsBtn2') && window.SMAA) { var on = !window.SMAA.statsOn(); window.SMAA.setStats(on); e.target.closest('#statsBtn2').setAttribute('aria-pressed', String(on)); }
    if (e.target.closest('#remBtn')) toggleReminders(e.target.closest('#remBtn'));
  });
  function removeFromGarden(id) { var m = store('mine') || {}; delete m[id]; store('mine', m); scheduleReminders(); }
  function setTheme(dark) {
    if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
    store('theme', dark ? 'dark' : 'light');
    var mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.content = dark ? '#0F1612' : '#F7F3EA';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-themebtn]'); if (!t) return;
    var dark = document.documentElement.dataset.theme !== 'dark'; setTheme(dark);
    $$('[data-themebtn]').forEach(function (b) { b.setAttribute('aria-pressed', String(dark)); });
  });

  /* ---------- home ---------- */
  var TIPS = [
    ['پودے کو پانی دینے سے پہلے انگلی مٹی میں ڈال کر دیکھیں؛ اوپر کی مٹی خشک ہو تو پانی دیں۔', 'Check the soil with a finger before watering.'],
    ['صبح سویرے پانی دینا بہترین ہے، دوپہر کی دھوپ میں نہیں۔', 'Water in the early morning, not in the midday sun.'],
    ['چائے کی استعمال شدہ پتی خشک کر کے مٹی میں ملائیں، پودوں کے لیے اچھی کھاد ہے۔', 'Dried used tea leaves make a mild fertiliser.'],
    ['گملے کے نیچے سوراخ ضرور ہو، ورنہ جڑیں گل جاتی ہیں۔', 'Pots need drainage holes or roots rot.'],
    ['ہفتے میں ایک بار گملے کو گھما دیں تاکہ پودا ہر طرف سے دھوپ لے۔', 'Turn pots weekly so all sides get light.'],
    ['چاول دھونے کا پانی ٹھنڈا ہو کر پودوں کو دے سکتے ہیں۔', 'Cooled rice-washing water can be given to plants.'],
    ['انڈے کے چھلکے پیس کر مٹی میں ملائیں، کیلشیم ملتا ہے۔', 'Crushed eggshells add calcium to soil.'],
    ['کیلے کے چھلکے پانی میں بھگو کر وہ پانی پھولدار پودوں کو دیں۔', 'Banana-peel water is a gentle boost for flowering plants.'],
    ['گرمیوں میں گملوں کو دوپہر کی تیز دھوپ سے بچانے کے لیے جالی یا چادر لگائیں۔', 'Shade pots from harsh summer afternoon sun.'],
    ['پیاز اور لہسن کا پانی چھڑکنے سے کئی کیڑے دور رہتے ہیں۔', 'Onion–garlic water spray keeps many pests away.']
  ];
  var WD = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'];
  function renderHome() {
    var n = new Date(), m = n.getMonth(), hr = n.getHours(), dayN = Math.floor(n / DAY);
    var greet = hr < 5 ? 'شب بخیر' : hr < 12 ? 'صبح بخیر' : hr < 17 ? 'السلام علیکم' : hr < 21 ? 'شام بخیر' : 'شب بخیر';
    var greetEn = hr < 5 ? 'Good night' : hr < 12 ? 'Good morning' : hr < 17 ? 'Welcome' : hr < 21 ? 'Good evening' : 'Good night';
    var rr = window.RECIPES || [], r0 = rr[dayN % rr.length];
    var mine = store('mine') || {}, due = Object.keys(mine).filter(plantById).filter(function (id) { return mine[id].watered + plantById(id).water * DAY <= n.getTime(); });
    var tip = TIPS[dayN % TIPS.length], d = D.DIY[dayN % D.DIY.length], hb = D.HOBBIES[dayN % D.HOBBIES.length];
    var mp = monthPlants();
    var h = '<div class="homehero">' + P('hero-home', '', 'shade') +
      '<div class="top"><div class="brand">آشیانہ<small>AASHIYANA</small></div><button class="iconbtn" data-themebtn aria-label="ڈارک موڈ" aria-pressed="' + (document.documentElement.dataset.theme === 'dark') + '">' + ICON.moon + '</button></div>' +
      '<div class="greet"><small>' + WD[n.getDay()] + '، ' + ur(n.getDate()) + ' ' + D.MONTHS[m][0] + ' ' + ur(n.getFullYear()) + '</small><b id="h-home">' + greet + '</b>' + en(greetEn + ' · your home, garden & kitchen guide') + '</div>' +
      '<button class="searchpill" data-search>' + ICON.search + 'پودے، ترکیبیں، مشاغل تلاش کریں…</button></div>';
    if (due.length) h += '<button class="due-row" data-go="mine"><span class="dz">💧</span><span>' + ur(due.length) + ' پودوں کو آج پانی چاہیے' + en(due.length + ' plant(s) need water today') + '</span></button>';
    h += '<div class="sec">' + secHead('دریافت کریں', 'Explore') + '<div class="cats">' +
      '<button class="cat" data-go="plants">' + P('hero-plants', '', 'shade') + '<span class="n">' + D.PLANTS.length + '</span><span class="t"><b>پودے</b>' + en('Plants') + '</span></button>' +
      '<button class="cat" data-go="kitchen">' + P('hero-kitchen', '', 'shade') + '<span class="n">' + rr.length + '</span><span class="t"><b>باورچی خانہ</b>' + en('Kitchen & recipes') + '</span></button>' +
      '<button class="cat" data-go="decor">' + P('hero-decor', '', 'shade') + '<span class="n">' + (D.ROOMS.length + D.DIY.length) + '</span><span class="t"><b>سجاوٹ</b>' + en('Home decor') + '</span></button>' +
      '<button class="cat" data-go="hobby">' + P('hero-hobby', '', 'shade') + '<span class="n">' + D.HOBBIES.length + '</span><span class="t"><b>مشاغل</b>' + en('Hobbies') + '</span></button>' +
      '<button class="cat wide" data-go="plants" data-filter="pet">' + P('plant-spider', '', 'shade') + '<span class="t"><b>🐾 پالتو دوست پودے</b>' + en('Plants safe for cats and dogs') + '</span></button></div></div>';
    if (r0) h += '<div class="sec">' + secHead('🍽 آج کیا پکائیں؟', 'What to cook today', '<button class="more" data-go="kitchen">سب ترکیبیں ←</button>') +
      '<button class="feat" data-recipe="' + r0.id + '">' + P('recipe-' + r0.id, window.AashiyanaDish.svg(r0), 'shade') + '<span class="t"><small>آج کی ترکیب</small><b>' + r0.ur + '</b><span class="meta">⏱ ' + ur(r0.mins) + ' منٹ · 👥 ' + ur(r0.serves) + ' افراد</span></span></button></div>';
    h += '<div class="sec">' + secHead('✨ مددگار ٹولز', 'Smart tools') + '<div class="tools">' +
      '<button class="tool" data-quiz><i class="i1">🌿</i><b>میرے لیے پودا</b>' + en('Plant finder quiz') + '</button>' +
      '<button class="tool" data-planner><i class="i2">📅</i><b>ہفتے کا مینو</b>' + en('Weekly meal planner') + '</button>' +
      '<button class="tool" data-shop><i class="i4">🛒</i><b>خریداری کی فہرست</b>' + en('Shopping list') + '</button>' +
      '<button class="tool" data-saved><i class="i5">❤</i><b>محفوظ</b>' + en('Saved · ' + saved.length) + '</button>' +
      '<button class="tool" data-havecook><i class="i6">🥘</i><b>گھر میں جو ہے</b>' + en('Cook with what you have') + '</button>' +
      '<button class="tool" data-doctor><i class="i3">🩺</i><b>پودوں کا ڈاکٹر</b>' + en('Plant problems & fixes') + '</button></div></div>';
    if (mp.length) h += '<div class="sec">' + secHead('📅 اس مہینے لگائیں', 'Plant this month · ' + D.MONTHS[m][1], '<button class="more" data-go="plants">سب ←</button>') + '<div class="rail">' + mp.slice(0, 10).map(function (p) { return plantCard(p); }).join('') + '</div></div>';
    h += '<div class="sec"><div class="tipcard"><h3>💡 آج کا مشورہ · Tip of the day</h3><p>' + tip[0] + '</p>' + en(tip[1]) + '</div></div>';
    h += '<div class="sec">' + secHead('🛠 آج کا آسان پراجیکٹ', 'Today’s easy project') + '<button class="feat" data-diy="' + d.id + '">' + P('diy-' + d.id, Art.icons[d.icon], 'shade') + '<span class="t"><small>💰 ' + d.cost + ' · ⏱ ' + d.time + '</small><b>' + d.ur + '</b>' + en(d.en) + '</span></button></div>';
    h += '<div class="sec">' + secHead('🎨 نیا مشغلہ سیکھیں', 'Learn a new hobby', '<button class="more" data-go="hobby">سب ←</button>') + '<button class="feat" data-hobby="' + hb.id + '">' + P('hobby-' + hb.id, Art.icons[hb.icon], 'shade') + '<span class="t"><small>' + hb.level + ' · ' + hb.cost + '</small><b>' + hb.ur + '</b>' + en(hb.en) + '</span></button></div>';
    h += '<p class="hint" style="margin-top:22px">Developed by SMAA</p>';
    $('#tab-home').innerHTML = h;
  }
  RENDER.home = renderHome;
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (!g) return;
    if (g.dataset.filter) { filt = g.dataset.filter; rendered.plants = 0; }
    else if (g.dataset.go === 'plants' && filt === 'pet' && !g.closest('#tab-plants')) { filt = 'all'; rendered.plants = 0; }
    showTab(g.dataset.go);
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-doctor]')) { showTab('plants'); setTimeout(function () { var s = $('#tab-plants .sec:last-child'); if (s) s.scrollIntoView({ behavior: 'smooth' }); }, 60); }
  });

  /* ---------- reminders (Android app only) ---------- */
  function nativeLN() { var C = window.Capacitor; return (C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.LocalNotifications) || null; }
  function scheduleReminders() {
    var LN = nativeLN();
    if (!LN || !store('rem')) return Promise.resolve();
    var m = store('mine') || {}, list = [], now = Date.now(), i = 0;
    Object.keys(m).filter(plantById).forEach(function (id) {
      var p = plantById(id), due = new Date(m[id].watered + p.water * DAY);
      due.setHours(8, 0, 0, 0);
      if (due.getTime() <= now) { due = new Date(now + DAY); due.setHours(8, 0, 0, 0); }
      list.push({ id: 100 + (i++), title: '💧 پانی دینے کا وقت', body: short(p.ur) + ' کو پانی دیں', schedule: { at: due, allowWhileIdle: true } });
    });
    var n = new Date();
    for (var k = 1; k <= 6; k++) {
      var d = new Date(n.getFullYear(), n.getMonth() + k, 1, 9, 0, 0), mo = d.getMonth();
      var names = D.PLANTS.filter(function (p) { return p.months.indexOf(mo) > -1; }).slice(0, 4).map(function (p) { return short(p.ur); }).join('، ');
      list.push({ id: 300 + k, title: '📅 اس مہینے کیا لگائیں؟', body: D.MONTHS[mo][0] + ': ' + names, schedule: { at: d, allowWhileIdle: true } });
    }
    return LN.getPending().then(function (p) {
      var old = p.notifications.filter(function (x) { return x.id >= 100 && x.id < 400; });
      return old.length ? LN.cancel({ notifications: old.map(function (x) { return { id: x.id }; }) }) : null;
    }).then(function () { return LN.schedule({ notifications: list }); }).catch(function () { /* reminders unavailable */ });
  }
  function toggleReminders(btn) {
    var LN = nativeLN(); if (!LN) return;
    if (store('rem')) {
      store('rem', false); btn.setAttribute('aria-pressed', 'false'); toast('یاد دہانیاں بند');
      LN.getPending().then(function (p) { var old = p.notifications.filter(function (x) { return x.id >= 100 && x.id < 400; }); return old.length ? LN.cancel({ notifications: old.map(function (x) { return { id: x.id }; }) }) : null; }).catch(function () { /* ignore */ });
      return;
    }
    LN.requestPermissions().then(function (r) {
      if (r && r.display === 'granted') { store('rem', true); btn.setAttribute('aria-pressed', 'true'); scheduleReminders(); toast('🔔 یاد دہانیاں چالو ہو گئیں'); }
      else toast('نوٹیفکیشن کی اجازت نہیں ملی');
    }).catch(function () { toast('یاد دہانی چالو نہیں ہو سکی'); });
  }

  window.AashiyanaApp = { popOwn: popOwn, $: $, $$: $$, ur: ur, esc: esc, en: en, store: store, toast: toast, openDetail: openDetail, closeDetail: closeDetail, nativeLN: nativeLN,
    P: P, plantPh: plantPh, plantCard: plantCard, plantById: plantById, lightOf: lightOf, short: short, secHead: secHead, band: band, isSaved: isSaved, toggleSave: toggleSave,
    saved: function () { return saved; }, showTab: showTab, cur: function () { return cur; }, share: share, removeFromGarden: removeFromGarden, renderMine: renderMine, ICON: ICON, RENDER: RENDER, rendered: rendered };

  /* ---------- start ---------- */
  showTab('home');
  scheduleReminders();
  setTimeout(function () { var s = $('#splash'); s.classList.add('gone'); setTimeout(function () { s.remove(); }, 800); }, 1400);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
      /* the app's files are already on the phone: an old offline cache only hid updates, so remove it */
      navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () { /* ignore */ });
      if (window.caches) caches.keys().then(function (k) { k.forEach(function (x) { caches.delete(x); }); }).catch(function () { /* ignore */ });
    } else navigator.serviceWorker.register('sw.js').catch(function () { /* offline cache unavailable */ });
  }
})();
