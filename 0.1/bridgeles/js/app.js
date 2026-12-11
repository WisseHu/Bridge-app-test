/* Bridgeles: oefenen met bieden. Gegevens staan alleen in de browser (localStorage) en in de back-up. */
(function () {
  'use strict';
  var BL = window.BL, D = window.BLDATA;
  var app = document.getElementById('app');
  var KEY = window.BRIDGELES_SETTINGS.storage.exercises;
  var S = load();
  var ses = null;

  /* ---------- opslag ---------- */
  function load() {
    var base = { attempts: [], toetsen: [], geslaagd: {} };
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      return Object.assign(base, raw);
    } catch (e) { return base; }
  }
  var remote = null, remoteTimer = null, remoteStatus = '';
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* geen opslag beschikbaar */ }
    if (remote) { clearTimeout(remoteTimer); remoteTimer = setTimeout(pushRemote, 800); }
  }
  function pushRemote() {
    try {
      remote.set({ json: JSON.stringify(S), t: Date.now() }).then(function () { remoteStatus = 'Opgeslagen in je account'; paintStatus(); })
        .catch(function () { remoteStatus = 'Opslaan in je account lukt nu niet'; paintStatus(); });
    } catch (e) { remoteStatus = 'Opslaan in je account lukt nu niet'; paintStatus(); }
  }
  function paintStatus() { var el = document.getElementById('opslagstatus'); if (el) el.textContent = remoteStatus; }
  function mergeState(a, b) {
    var out = { attempts: [], toetsen: [], geslaagd: {} }, seen = {};
    (a.attempts || []).concat(b.attempts || []).forEach(function (x) { var k = x.t + '|' + x.k; if (!seen[k]) { seen[k] = 1; out.attempts.push(x); } });
    out.attempts.sort(function (x, y) { return x.t - y.t; });
    seen = {};
    (a.toetsen || []).concat(b.toetsen || []).forEach(function (x) { var k = x.t + '|' + x.id; if (!seen[k]) { seen[k] = 1; out.toetsen.push(x); } });
    out.toetsen.sort(function (x, y) { return x.t - y.t; });
    [a.geslaagd || {}, b.geslaagd || {}].forEach(function (g) { Object.keys(g).forEach(function (k) { if (g[k]) out.geslaagd[k] = true; }); });
    return out;
  }
  function initRemote() {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    Promise.all([window.claude.use('db'), window.claude.use('user')]).then(function (r) {
      var db = r[0], user = r[1];
      if (!db || !user) { remoteStatus = 'Alleen opgeslagen op dit apparaat'; paintStatus(); return null; }
      return user.id().then(function (id) {
        var ref = db.collection('data/users/' + id).doc('bridgeles');
        return ref.get().then(function (snap) {
          var d = snap && (typeof snap.data === 'function' ? snap.data() : snap);
          if (d && d.json) {
            try { S = mergeState(S, JSON.parse(d.json)); } catch (e) { /* kapotte opslag negeren */ }
            try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ok */ }
          }
          remote = ref; pushRemote();
          if (!ses) route();
        });
      });
    }).catch(function () { remoteStatus = 'Alleen opgeslagen op dit apparaat'; paintStatus(); });
  }

  /* ---------- hulpjes ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function suitHtml(s) { return '<span class="s-' + s + '">' + BL.SYM[s] + '</span>'; }
  function bidHtml(b) {
    if (!b) return '-';
    if (b === 'P' || b === 'X' || b === 'XX') return BL.fmtBid(b);
    return b[0] + (b[1] === 'N' ? 'SA' : suitHtml(b[1]));
  }
  function pct(a, b) { return b ? Math.round(100 * a / b) : null; }
  var KIND_STAP = {};
  D.STAPPEN.forEach(function (st) { st.oefen.forEach(function (o) { KIND_STAP[o[0]] = st.id; }); });
  function stapOfKind(kind) { return KIND_STAP[kind] || 3; }
  function ctxHtml(it) {
    var h = '';
    if (it.kind === 'waarderen') return '<p class="context">Waardeer deze hand.</p>';
    if (it.prompt) return '<p class="context">' + esc(it.prompt) + '</p>';
    if (it.info) h += '<p class="context">' + esc(it.info) + '</p>';
    if (it.auction) {
      var wie = { jij: 'Jij', partner: 'Partner', tegen: 'Tegenpartij' };
      h += '<p class="context">Bieding: ' + it.auction.map(function (a) { return wie[a.who] + ' <b>' + bidHtml(a.bid) + '</b>'; }).join(', ') + '.</p>';
    } else if (it.openBid) h += '<p class="context">Partner opent <b>' + bidHtml(it.openBid) + '</b>.</p>';
    var ui = it.ui || 'bid';
    if (ui === 'bid' && !it.info) h += '<p class="context">' + (it.openBid || it.auction ? 'Wat bied jij?' : 'Jij hebt de eerste hand. Wat open je?') + '</p>';
    else if (ui === 'bid') h += '<p class="context">Wat bied jij?</p>';
    return h;
  }
  function handsHtml(it) {
    if (!it.hand) return '';
    var h = handHtml(it.hand);
    if (it.dummy) h = '<p class="klein">Jouw hand</p>' + h + '<p class="klein">Dummy</p>' + handHtml(it.dummy);
    return h;
  }
  var RANKS_UI = ['A', 'H', 'V', 'B', '10', '9', '8', '7', '6', '5', '4', '3', '2'];
  function lookPicker(it) {
    var h = '<div class="veld"><label>Je eerste kaart</label><div class="bod"><div class="rij">';
    ['C', 'D', 'H', 'S'].forEach(function (x) { h += '<button type="button" class="knop keuze s-' + x + '" data-lsuit="' + x + '">' + BL.SYM[x] + '</button>'; });
    h += '</div><div class="rij kaartrij">';
    RANKS_UI.forEach(function (r) { h += '<button type="button" class="knop keuze" data-lcard="' + r + '">' + r + '</button>'; });
    h += '</div><div class="gekozen">Gekozen: <b id="lkeuze">-</b></div></div></div>';
    return h;
  }
  function choicePicker(it) {
    var h = '<div class="veld"><label>Jouw keuze</label><div class="opties">';
    it.exp.options.forEach(function (o) { h += '<button type="button" class="knop keuze breed" data-ch="' + o.id + '">' + esc(o.label) + '</button>'; });
    return h + '</div></div>';
  }
  function optLabel(it, id) {
    var r = '-'; (it.exp.options || []).forEach(function (o) { if (o.id === id) r = o.label; }); return r;
  }
  function itemUi(it) { return it.ui || (it.kind === 'waarderen' ? 'waarderen' : 'bid'); }
  function hasCount(it) { return it.exp.honneurs !== undefined && !it.exp.noCount; }
  function handHtml(h, klein) {
    return '<div class="hand' + (klein ? ' klein' : '') + '">' + BL.SUITS.map(function (s) {
      return '<div class="rij"><span class="sym s-' + s + '">' + BL.SYM[s] + '</span><span class="kaarten">' +
        (h[s].length ? h[s].map(function (r) { return '<span class="kt">' + esc(r) + '</span>'; }).join('') : '<span class="kt leeg">-</span>') + '</span></div>';
    }).join('') + '</div>';
  }
  function handLine(h) { return handHtml(h, true); }

  /* ---------- router ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var m = /^(oefen|toets)[-\/](.+)$/.exec(h), parts = m ? [m[1], m[2]] : [h];
    var nav = (parts[0] === '' || parts[0] === 'overzicht' || parts[0] === 'oefen' || parts[0] === 'toets') ? 'overzicht' : parts[0];
    $$('nav a').forEach(function (a) { a.classList.toggle('actief', a.dataset.nav === nav); });
    if (parts[0] === 'oefen' && D.TITELS[parts[1]]) return startOefen(parts[1]);
    if (parts[0] === 'toets' && D.TOETSEN[parts[1]]) return startToets(parts[1]);
    ses = null;
    if (parts[0] === 'spiek') return viewSpiek();
    if (parts[0] === 'scores') return viewScores();
    if (parts[0] === 'backup') return viewBackup();
    return viewOverzicht();
  }
  window.addEventListener('hashchange', route);
  initRemote();

  /* ---------- overzicht ---------- */
  function stats(stap) {
    var list = S.attempts.filter(function (a) { return stapOfKind(a.k) === stap; }).slice(-30);
    var bod = list.filter(function (a) { return a.bod; }).length;
    var met = list.filter(function (a) { return a.tel === true || a.tel === false; });
    var tel = met.filter(function (a) { return a.tel; }).length;
    return { n: list.length, bod: pct(bod, list.length), tel: pct(tel, met.length) };
  }
  function viewOverzicht() {
    var html = '<h1>Bridgeles</h1><p class="klein">Vijfkaart hoog, 1SA is 15 t/m 17, met Stayman en Jacoby als enige conventies. Oefen per onderdeel en sluit elke stap af met een eindtoets zonder spiekbrief.</p>';
    html += '<div class="stappen">';
    D.STAPPEN.forEach(function (st) {
      var s = stats(st.id), status, cls;
      if (!st.oefen.length) { status = 'Volgt'; cls = 'volgt'; }
      else if (S.geslaagd[st.id]) { status = 'Geslaagd'; cls = 'klaar'; }
      else if (s.n) { status = 'Bezig'; cls = 'bezig'; }
      else { status = 'Nog niet gestart'; cls = 'open'; }
      html += '<section class="kaart stap-' + cls + '"><div class="kop"><h3>' + st.id + '. ' + esc(st.titel) + '</h3><span class="chip status-' + cls + '">' + status + '</span></div>' +
        '<p class="klein">' + esc(st.tekst) + '</p>';
      if (s.n) html += '<p class="klein">Laatste ' + s.n + ' opgaven: antwoord <b>' + s.bod + '%</b> goed' + (s.tel === null ? '' : ', tellen <b>' + s.tel + '%</b> goed') + '</p>';
      if (st.oefen.length) {
        html += '<div class="knoppen">';
        st.oefen.forEach(function (o) { html += '<a class="knop" href="#oefen-' + o[0] + '">' + esc(o[1]) + '</a>'; });
        if (st.toets) html += '<a class="knop oranje" href="#toets-' + st.toets + '">Eindtoets</a>';
        html += '</div>';
      }
      html += '</section>';
    });
    html += '</div>';
    var last = S.toetsen.slice(-3).reverse();
    if (last.length) {
      html += '<h2>Laatste eindtoetsen</h2><div class="kaart"><table class="vol"><tr><th>Datum</th><th>Toets</th><th>Biedfouten</th><th>Telfouten</th><th>Uitslag</th></tr>';
      last.forEach(function (t) {
        html += '<tr><td>' + new Date(t.t).toLocaleDateString('nl-NL') + '</td><td>' + esc(D.TOETSEN[t.id] ? D.TOETSEN[t.id].titel : t.id) + '</td><td>' + t.bodFouten + '</td><td>' + t.telFouten + '</td><td>' + (t.passed ? 'Geslaagd' : 'Nog niet') + '</td></tr>';
      });
      html += '</table></div>';
    }
    app.innerHTML = html;
  }

  /* ---------- oefenen en toetsen ---------- */
  function emptySel() { return { lvl: null, suit: null, special: null }; }
  function startOefen(id) {
    ses = { mode: 'oefen', id: id, item: BL.genItem(id), sel: emptySel(), fit: null, bal: null, phase: 'ask', count: 0 };
    renderAsk();
  }
  function startToets(id) {
    var t = D.TOETSEN[id], items = [];
    var seen = {}, tries = 0;
    while (items.length < 10 && tries++ < 400) {
      var cand = BL.genItem(t.samenstelling[items.length % t.samenstelling.length]);
      if (cand.qid) { if (seen[cand.qid]) continue; seen[cand.qid] = true; }
      items.push(cand);
    }
    for (var j = items.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)); var x = items[j]; items[j] = items[k]; items[k] = x; }
    ses = { mode: 'toets', id: id, items: items, idx: 0, answers: [], sel: emptySel(), fit: null, bal: null, phase: 'ask' };
    renderAsk();
  }
  function current() { return ses.mode === 'oefen' ? ses.item : ses.items[ses.idx]; }

  function stepper(id, label, val) {
    return '<div class="veld"><label for="' + id + '">' + label + '</label><div class="stepper">' +
      '<button type="button" class="rond" data-step="' + id + ':-1" aria-label="min">−</button>' +
      '<input id="' + id + '" type="number" inputmode="numeric" min="0" max="40" value="' + val + '" autocomplete="off">' +
      '<button type="button" class="rond" data-step="' + id + ':1" aria-label="plus">+</button></div></div>';
  }
  function ja_nee(naam, label) {
    return '<div class="veld"><label>' + label + '</label><div class="knoppen">' +
      '<button type="button" class="knop keuze" data-jn="' + naam + ':1">Ja</button>' +
      '<button type="button" class="knop keuze" data-jn="' + naam + ':0">Nee</button></div></div>';
  }
  function bidPicker() {
    var h = '<div class="veld"><label>Jouw bod</label><div class="bod">';
    h += '<div class="rij"><button type="button" class="knop keuze" data-bod="P">Pas</button><button type="button" class="knop keuze" data-bod="X">X</button><button type="button" class="knop keuze" data-bod="XX">XX</button></div>';
    h += '<div class="rij">';
    for (var l = 1; l <= 7; l++) h += '<button type="button" class="knop keuze rond" data-lvl="' + l + '">' + l + '</button>';
    h += '</div><div class="rij">';
    ['C', 'D', 'H', 'S'].forEach(function (s) { h += '<button type="button" class="knop keuze s-' + s + '" data-suit="' + s + '">' + BL.SYM[s] + '</button>'; });
    h += '<button type="button" class="knop keuze" data-suit="N">SA</button></div>';
    h += '<div class="gekozen">Gekozen: <b id="bodtxt">-</b></div></div></div>';
    return h;
  }

  function renderAsk() {
    var it = current(), toets = ses.mode === 'toets';
    var titel = toets ? D.TOETSEN[ses.id].titel : D.TITELS[ses.id];
    var html = '<div class="terug"><a href="#overzicht">Terug naar overzicht</a></div><h1>' + esc(titel) + '</h1>';
    if (toets) html += '<p class="klein">Hand ' + (ses.idx + 1) + ' van ' + ses.items.length + '. Geen uitleg tot het einde.</p><div class="voortgang"><div style="width:' + (ses.idx * 10) + '%"></div></div>';
    else html += '<p class="klein">Hand ' + (++ses.count) + ' in deze reeks.</p>';
    html += '<div class="werkvlak"><div class="links">' + ctxHtml(it) + handsHtml(it) + '</div><div class="rechts"><form id="vorm" autocomplete="off">';
    var ui = itemUi(it);
    if (it.showFit) html += ja_nee('fit', 'Fit met partner? (3+ in zijn kleur)');
    if (hasCount(it) || ui === 'waarderen') {
      html += stepper('hon', 'Honneurs', '');
      html += stepper('bonus', ui === 'waarderen' ? 'Lengtepunten' : 'Lengtepunten of korte kleuren', '0');
      html += '<div class="totaal">Totaal: <b id="tot">-</b></div>';
    }
    if (ui === 'waarderen') html += ja_nee('bal', 'SA verdeling? (4333, 4432 of 5332)');
    else if (ui === 'bid') html += bidPicker();
    else if (ui === 'getal') html += stepper('num', it.label || 'Jouw antwoord', '');
    else if (ui === 'keuze') html += choicePicker(it);
    else if (ui === 'uitkomst') html += lookPicker(it);
    html += '<p class="fout" id="fout" role="alert"></p><button type="submit" class="knop oranje groot">' + (toets ? 'Volgende' : 'Controleer') + '</button></form></div></div>';
    app.innerHTML = html;
    ses.sel = emptySel(); ses.fit = null; ses.bal = null; ses.choice = null; ses.l = { suit: null, card: null };
    var honInp = $('#hon') || $('#num'); if (honInp) honInp.focus();
  }

  function readNum(id) {
    var v = $('#' + id).value.trim();
    if (v === '') return NaN;
    return parseInt(v, 10);
  }
  function updateTotal() {
    var h = readNum('hon'), b = readNum('bonus');
    $('#tot').textContent = isNaN(h) ? '-' : String(h + (isNaN(b) ? 0 : b));
  }
  function currentBid() {
    var s = ses.sel;
    if (s.special) return s.special;
    if (s.lvl && s.suit) return String(s.lvl) + s.suit;
    return null;
  }
  function paintPicker() {
    $$('[data-bod]').forEach(function (b) { b.classList.toggle('aan', ses.sel.special === b.dataset.bod); });
    $$('[data-lvl]').forEach(function (b) { b.classList.toggle('aan', ses.sel.lvl === +b.dataset.lvl); });
    $$('[data-suit]').forEach(function (b) { b.classList.toggle('aan', ses.sel.suit === b.dataset.suit); });
    $$('[data-jn]').forEach(function (b) {
      var p = b.dataset.jn.split(':'), cur = p[0] === 'fit' ? ses.fit : ses.bal;
      b.classList.toggle('aan', cur !== null && cur === (p[1] === '1'));
    });
    var t = $('#bodtxt'), bid = currentBid();
    if (t) t.innerHTML = bid ? bidHtml(bid) : '-';
    $$('[data-ch]').forEach(function (b) { b.classList.toggle('aan', ses.choice === b.dataset.ch); });
    $$('[data-lsuit]').forEach(function (b) { b.classList.toggle('aan', ses.l && ses.l.suit === b.dataset.lsuit); });
    $$('[data-lcard]').forEach(function (b) { b.classList.toggle('aan', ses.l && ses.l.card === b.dataset.lcard); });
    var lk = $('#lkeuze');
    if (lk) lk.innerHTML = (ses.l.suit ? suitHtml(ses.l.suit) : '') + ' ' + (ses.l.card || '') || '-';
  }

  app.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || !ses || ses.phase !== 'ask') return;
    if (t.dataset.step) {
      var p = t.dataset.step.split(':'), inp = $('#' + p[0]);
      var v = parseInt(inp.value, 10); if (isNaN(v)) v = 0;
      inp.value = Math.max(0, v + parseInt(p[1], 10)); updateTotal(); return;
    }
    if (t.dataset.ch) { ses.choice = t.dataset.ch; }
    else if (t.dataset.lsuit) { ses.l.suit = t.dataset.lsuit; }
    else if (t.dataset.lcard) { ses.l.card = t.dataset.lcard; }
    else if (t.dataset.bod) { ses.sel = { lvl: null, suit: null, special: t.dataset.bod }; }
    else if (t.dataset.lvl) { ses.sel.special = null; ses.sel.lvl = +t.dataset.lvl; }
    else if (t.dataset.suit) { ses.sel.special = null; ses.sel.suit = t.dataset.suit; }
    else if (t.dataset.jn) {
      var q = t.dataset.jn.split(':'), val = q[1] === '1';
      if (q[0] === 'fit') ses.fit = val; else ses.bal = val;
    } else return;
    paintPicker();
  });
  app.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !ses || ses.phase !== 'ask' || !$('#vorm')) return;
    if (e.target.type === 'submit') return;
    e.preventDefault();
    submitAnswer();
  });
  app.addEventListener('input', function (e) { if (e.target.id === 'hon' || e.target.id === 'bonus') updateTotal(); });
  app.addEventListener('submit', function (e) {
    if (e.target.id !== 'vorm') return;
    e.preventDefault();
    submitAnswer();
  });

  function submitAnswer() {
    var it = current(), ui = itemUi(it), fout = $('#fout'), ans = {};
    if (hasCount(it) || ui === 'waarderen') {
      var hon = readNum('hon'), bonus = readNum('bonus');
      if (isNaN(hon)) { fout.textContent = 'Vul eerst je honneurs in.'; $('#hon').focus(); return; }
      if (isNaN(bonus)) bonus = 0;
      ans.hon = hon; ans.bonus = bonus;
    }
    if (it.showFit) {
      if (ses.fit === null) { fout.textContent = 'Kies of je een fit hebt met partner.'; return; }
      ans.fit = ses.fit;
    }
    if (ui === 'waarderen') {
      if (ses.bal === null) { fout.textContent = 'Kies of het een SA verdeling is.'; return; }
      ans.balanced = ses.bal;
    } else if (ui === 'bid') {
      ans.bid = currentBid();
      if (!ans.bid) { fout.textContent = 'Kies je bod: een niveau en een kleur, of Pas.'; return; }
    } else if (ui === 'getal') {
      var n = readNum('num');
      if (isNaN(n)) { fout.textContent = 'Vul eerst een aantal in.'; $('#num').focus(); return; }
      ans.num = n;
    } else if (ui === 'keuze') {
      if (!ses.choice) { fout.textContent = 'Kies een antwoord.'; return; }
      ans.choice = ses.choice;
    } else if (ui === 'uitkomst') {
      if (!ses.l.suit || !ses.l.card) { fout.textContent = 'Kies een kleur en een kaart.'; return; }
      ans.lsuit = ses.l.suit; ans.lcard = ses.l.card;
    }
    var c = BL.check(it, ans);
    var rec = { t: Date.now(), k: it.kind, bod: c.bidOk && c.fitOk };
    if (hasCount(it) || ui === 'waarderen') rec.tel = c.telOk;
    S.attempts.push(rec); if (S.attempts.length > 3000) S.attempts = S.attempts.slice(-3000);
    save();
    if (ses.mode === 'oefen') { ses.phase = 'feedback'; renderFeedback(ans, c); return; }
    ses.answers.push({ ans: ans, c: c });
    ses.idx++;
    if (ses.idx >= ses.items.length) { renderToetsResult(); } else { renderAsk(); }
  }

  function verdict(ok) { return ok ? '<span class="ok">Goed</span>' : '<span class="fout-tekst">Fout</span>'; }
  function feedbackRows(it, ans, c) {
    var e = it.exp, r = '', ui = itemUi(it);
    if (hasCount(it) || ui === 'waarderen') {
      r += '<tr><td>Honneurs</td><td>' + ans.hon + '</td><td>' + e.honneurs + '</td><td>' + verdict(c.honOk) + '</td></tr>';
      r += '<tr><td>' + (ui === 'waarderen' ? 'Lengtepunten' : BL.cap(e.bonusLabel || 'Bonus')) + '</td><td>' + ans.bonus + '</td><td>' + e.bonus + '</td><td>' + verdict(c.bonusOk) + '</td></tr>';
    }
    if (ui === 'waarderen') {
      r += '<tr><td>SA verdeling</td><td>' + (ans.balanced ? 'Ja' : 'Nee') + '</td><td>' + (e.balanced ? 'Ja' : 'Nee') + ' (' + e.shape + ')</td><td>' + verdict(c.balOk) + '</td></tr>';
      return r;
    }
    if (it.showFit) r += '<tr><td>Fit</td><td>' + (ans.fit ? 'Ja' : 'Nee') + '</td><td>' + (e.fit ? 'Ja' : 'Nee') + '</td><td>' + verdict(c.fitOk) + '</td></tr>';
    if (ui === 'bid') r += '<tr><td>Bod</td><td>' + bidHtml(ans.bid) + '</td><td>' + bidHtml(e.bid) + '</td><td>' + verdict(c.bidOk) + '</td></tr>';
    else if (ui === 'getal') r += '<tr><td>' + esc(it.label || 'Antwoord') + '</td><td>' + ans.num + '</td><td>' + e.answer + '</td><td>' + verdict(c.bidOk) + '</td></tr>';
    else if (ui === 'keuze') r += '<tr><td>Keuze</td><td>' + esc(optLabel(it, ans.choice)) + '</td><td>' + esc(optLabel(it, e.answer)) + '</td><td>' + verdict(c.bidOk) + '</td></tr>';
    else if (ui === 'uitkomst') r += '<tr><td>Uitkomst</td><td>' + suitHtml(ans.lsuit) + ' ' + esc(ans.lcard) + '</td><td>' + suitHtml(e.suit) + ' ' + esc(e.card) + '</td><td>' + verdict(c.bidOk) + '</td></tr>';
    return r;
  }
  function renderFeedback(ans, c) {
    var it = current(), alles = c.telOk && c.bidOk && c.fitOk;
    var html = '<div class="terug"><a href="#overzicht">Terug naar overzicht</a></div><h1>' + esc(D.TITELS[ses.id]) + '</h1>';
    html += '<div class="werkvlak"><div class="links">';
    html += ctxHtml(it) + handsHtml(it) + '</div><div class="rechts"><div class="uitslag ' + (alles ? 'goed' : 'mis') + '"><h3>' + (alles ? 'Helemaal goed' : 'Niet helemaal') + '</h3>' +
      '<table class="vol"><tr><th></th><th>Jij</th><th>Goed</th><th></th></tr>' + feedbackRows(it, ans, c) + '</table>' +
      '<p class="uitleg">' + esc(it.exp.why) + '</p></div>' +
      '<button type="button" class="knop oranje groot" id="volgende">Volgende hand</button></div></div>';
    app.innerHTML = html;
    var v = $('#volgende');
    v.focus();
    v.addEventListener('click', function () {
      ses.item = BL.genItem(ses.id); ses.phase = 'ask'; renderAsk();
    });
  }

  function renderToetsResult() {
    var t = D.TOETSEN[ses.id], bodFouten = 0, telFouten = 0;
    ses.answers.forEach(function (a) {
      if (!(a.c.bidOk && a.c.fitOk)) bodFouten++;
      if (!a.c.telOk) telFouten++;
    });
    var toegestaan = t.stap >= 9 ? 1 : 0;
    var passed = bodFouten <= toegestaan && telFouten <= 1;
    S.toetsen.push({ t: Date.now(), id: ses.id, stap: t.stap, bodFouten: bodFouten, telFouten: telFouten, passed: passed, n: ses.items.length });
    if (passed) S.geslaagd[t.stap] = true;
    save();
    var html = '<div class="terug"><a href="#overzicht">Terug naar overzicht</a></div><h1>' + esc(t.titel) + '</h1>';
    html += '<div class="uitslag ' + (passed ? 'goed' : 'mis') + '"><h3>' + (passed ? 'Geslaagd' : 'Nog niet geslaagd') + '</h3>' +
      '<p>Fouten in de antwoorden: <b>' + bodFouten + '</b> van ' + ses.items.length + '. Telfouten: <b>' + telFouten + '</b>. Norm: ' + (toegestaan ? 'hoogstens 1 fout in de antwoorden' : 'alle antwoorden goed') + ' en hoogstens 1 telfout.</p>' +
      '<div class="knoppen"><a class="knop oranje" href="#toets-' + ses.id + '" id="opnieuw">Nieuwe eindtoets</a><a class="knop" href="#overzicht">Overzicht</a></div></div>';
    html += '<h2>Alle handen</h2>';
    ses.items.forEach(function (it, i) {
      var a = ses.answers[i];
      html += '<section class="kaart"><div class="kop"><h3>Hand ' + (i + 1) + '</h3>' + verdict(a.c.bidOk && a.c.fitOk && a.c.telOk) + '</div>' +
        ctxHtml(it) +
        (it.hand ? '<div class="handlijn">' + handLine(it.hand) + (it.dummy ? '<p class="klein">Dummy</p>' + handLine(it.dummy) : '') + '</div>' : '') +
        '<table class="vol"><tr><th></th><th>Jij</th><th>Goed</th><th></th></tr>' + feedbackRows(it, a.ans, a.c) + '</table>' +
        '<p class="uitleg">' + esc(it.exp.why) + '</p></section>';
    });
    app.innerHTML = html;
    var n = $('#opnieuw');
    n.addEventListener('click', function (e) { e.preventDefault(); startToets(ses.id); });
    window.scrollTo(0, 0);
  }

  /* ---------- spiekbrief ---------- */
  function viewSpiek() {
    var html = '<h1>Spiekbrief</h1><p class="klein">Voor naast je op tafel. Gebruik hem niet in een eindtoets.</p><div class="knoppen nietprint"><button type="button" class="knop" id="print">Afdrukken</button></div><div class="spiek">';
    D.SPIEK.forEach(function (s) { html += '<section class="kaart"><h3>' + esc(s.titel) + '</h3>' + s.html + '</section>'; });
    html += '</div>';
    app.innerHTML = html;
    $('#print').addEventListener('click', function () { window.print(); });
  }

  /* ---------- scores ---------- */
  function viewScores() {
    var html = '<h1>Scores</h1>';
    if (!S.attempts.length) { app.innerHTML = html + '<p>Nog geen oefenhanden gemaakt.</p>'; return; }
    var days = {};
    S.attempts.forEach(function (a) {
      var d = new Date(a.t).toISOString().slice(0, 10);
      var o = days[d] || (days[d] = { n: 0, bod: 0, tel: 0 });
      o.n++; if (a.bod) o.bod++; if (a.tel) o.tel++;
    });
    var keys = Object.keys(days).sort().slice(-14);
    var W = 640, Hh = 220, pad = 36, bw = (W - pad * 2) / keys.length;
    var svg = '<svg viewBox="0 0 ' + W + ' ' + (Hh + 40) + '" class="grafiek" role="img" aria-label="Percentage goed per dag">';
    [0, 50, 100].forEach(function (p) {
      var y = Hh - p * Hh / 100 + 10;
      svg += '<line x1="' + pad + '" x2="' + (W - 8) + '" y1="' + y + '" y2="' + y + '" class="raster"/><text x="4" y="' + (y + 4) + '" class="as">' + p + '%</text>';
    });
    keys.forEach(function (d, i) {
      var o = days[d], x = pad + i * bw, h1 = pct(o.bod, o.n) * Hh / 100, h2 = pct(o.tel, o.n) * Hh / 100;
      svg += '<rect x="' + (x + bw * 0.12) + '" y="' + (Hh - h1 + 10) + '" width="' + (bw * 0.36) + '" height="' + h1 + '" class="balk bod"/>';
      svg += '<rect x="' + (x + bw * 0.52) + '" y="' + (Hh - h2 + 10) + '" width="' + (bw * 0.36) + '" height="' + h2 + '" class="balk tel"/>';
      svg += '<text x="' + (x + bw / 2) + '" y="' + (Hh + 28) + '" text-anchor="middle" class="as">' + d.slice(8, 10) + '/' + d.slice(5, 7) + '</text>';
    });
    svg += '</svg>';
    html += '<div class="kaart"><h3>Percentage goed per dag</h3><p class="klein"><span class="blokje bod"></span> bod &nbsp; <span class="blokje tel"></span> tellen</p>' + svg + '</div>';
    var per = {};
    S.attempts.slice(-300).forEach(function (a) {
      var o = per[a.k] || (per[a.k] = { n: 0, bod: 0, tel: 0 });
      o.n++; if (!a.bod) o.bod++; if (!a.tel) o.tel++;
    });
    html += '<h2>Aandachtspunten (laatste 300 handen)</h2><div class="kaart"><table class="vol"><tr><th>Onderdeel</th><th>Handen</th><th>Biedfouten</th><th>Telfouten</th></tr>';
    Object.keys(per).forEach(function (k) {
      var o = per[k];
      html += '<tr><td>' + esc(D.TITELS[k] || k) + '</td><td>' + o.n + '</td><td>' + pct(o.bod, o.n) + '%</td><td>' + pct(o.tel, o.n) + '%</td></tr>';
    });
    html += '</table></div>';
    app.innerHTML = html;
  }

  /* ---------- back-up ---------- */
  function viewBackup() {
    app.innerHTML = '<h1>Back-up</h1><p>Je voortgang staat alleen in deze browser. Download regelmatig een back-up en bewaar die in OneDrive. Op een ander apparaat lees je hem hier weer in.</p>' +
      '<div class="kaart"><h3>Downloaden</h3><button type="button" class="knop oranje" id="dl">Back-up downloaden</button></div>' +
      '<div class="kaart"><h3>Inlezen</h3><p class="klein">Dit vervangt de voortgang op dit apparaat door de inhoud van het bestand.</p><input type="file" id="bestand" accept="application/json,.json"><p id="bmsg" class="klein"></p></div>';
    $('#dl').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'bridgeles-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
    });
    $('#bestand').addEventListener('change', function (e) {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result);
          if (!Array.isArray(d.attempts) || !Array.isArray(d.toetsen)) throw new Error('geen back-up');
          S = Object.assign({ attempts: [], toetsen: [], geslaagd: {} }, d); save();
          $('#bmsg').textContent = 'Back-up ingelezen: ' + S.attempts.length + ' handen en ' + S.toetsen.length + ' eindtoetsen.';
        } catch (err) { $('#bmsg').textContent = 'Dit bestand is geen geldige back-up.'; }
      };
      r.readAsText(f);
    });
  }

  route();
})();
