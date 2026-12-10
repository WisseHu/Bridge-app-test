/* Biedlogica Bridgeles: vijfkaart hoog, 1SA = 15 t/m 17, zonder conventies.
   Werkt in de browser (window.BL) en in Node (module.exports). */
(function (root) {
  'use strict';

  var SUITS = ['S', 'H', 'D', 'C'];
  var SYM = { S: '♠\uFE0E', H: '♥\uFE0E', D: '♦\uFE0E', C: '♣\uFE0E', N: 'SA' };
  var NAME = { S: 'schoppen', H: 'harten', D: 'ruiten', C: 'klaveren' };
  var LOW_TO_HIGH = ['C', 'D', 'H', 'S'];
  var RANKS = ['A', 'H', 'V', 'B', '10', '9', '8', '7', '6', '5', '4', '3', '2'];
  var HCPV = { A: 4, H: 3, V: 2, B: 1 };

  /* ---------- kaarten ---------- */
  function deal(rand) {
    rand = rand || Math.random;
    var deck = [];
    SUITS.forEach(function (s) { RANKS.forEach(function (r) { deck.push([s, r]); }); });
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    var hand = { S: [], H: [], D: [], C: [] };
    deck.slice(0, 13).forEach(function (c) { hand[c[0]].push(c[1]); });
    SUITS.forEach(function (s) {
      hand[s].sort(function (a, b) { return RANKS.indexOf(a) - RANKS.indexOf(b); });
    });
    return hand;
  }

  function parseHand(s, h, d, c) {
    function p(x) { return x.trim() === '' || x.trim() === '-' ? [] : x.trim().split(/\s+/); }
    return { S: p(s), H: p(h), D: p(d), C: p(c) };
  }

  function honneurs(h) {
    var t = 0;
    SUITS.forEach(function (s) { h[s].forEach(function (r) { t += HCPV[r] || 0; }); });
    return t;
  }
  function lens(h) { return { S: h.S.length, H: h.H.length, D: h.D.length, C: h.C.length }; }
  function lengthPts(h) {
    var t = 0;
    SUITS.forEach(function (s) { t += Math.max(0, h[s].length - 4); });
    return t;
  }
  function shortPts(h, trump) {
    var t = 0;
    SUITS.forEach(function (s) {
      if (s === trump) return;
      var n = h[s].length;
      if (n === 2) t += 1; else if (n === 1) t += 2; else if (n === 0) t += 3;
    });
    return t;
  }
  function shapeString(h) {
    return SUITS.map(function (s) { return h[s].length; }).sort(function (a, b) { return b - a; }).join('');
  }
  function isBalanced(h) { return ['4333', '4432', '5332'].indexOf(shapeString(h)) >= 0; }

  function fmtBid(b) {
    if (!b) return '';
    if (b === 'P') return 'Pas';
    if (b === 'X') return 'X';
    if (b === 'XX') return 'XX';
    return b[0] + SYM[b[1]];
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- openen ---------- */
  function opening(h) {
    var L = lens(h), hc = honneurs(h), lp = lengthPts(h), tot = hc + lp;
    var base = { honneurs: hc, bonus: lp, bonusLabel: 'lengtepunten', total: tot, fit: null };
    var res;
    if (tot < 12) {
      res = { bid: 'P', rule: 1, why: tot + ' punten (' + hc + ' + ' + lp + '): minder dan 12, dus pas.' };
    } else if (isBalanced(h) && tot >= 15 && tot <= 17) {
      res = { bid: '1N', rule: 2, why: tot + ' punten met SA verdeling (' + shapeString(h) + ') is 15 t/m 17: 1SA.' };
    } else {
      var majors = ['S', 'H'].filter(function (s) { return L[s] >= 5; });
      if (majors.length) {
        var s;
        if (majors.length === 2) s = L.S >= L.H ? 'S' : 'H';
        else s = majors[0];
        res = {
          bid: '1' + s, rule: 3,
          why: tot + ' punten en ' + L[s] + ' ' + NAME[s] + ': open de vijfkaart hoog.' +
            (majors.length === 2 ? ' Met twee vijfkaarten (of 5-6) de langste, bij gelijk de hoogste.' : '')
        };
      } else {
        var m;
        var why;
        if (L.C > L.D) { m = 'C'; why = 'klaveren is je langste lage kleur.'; }
        else if (L.D > L.C) {
          if (L.D >= 4) { m = 'D'; why = 'ruiten is je langste lage kleur (minstens 4).'; }
          else { m = 'C'; why = 'met 4432 (4♠ 4♥ 3♦ 2♣) open je 1♣ op twee kaarten, want 1♦ belooft minstens 4.'; }
        } else {
          if (L.D >= 5) { m = 'D'; why = 'twee vijfkaarten laag: de hoogste, ruiten.'; }
          else { m = 'C'; why = 'gelijk in de lage kleuren (' + L.D + '-' + L.C + '): de laagste, klaveren.'; }
        }
        res = { bid: '1' + m, rule: 4, why: tot + ' punten, geen vijfkaart hoog: ' + why };
      }
    }
    return Object.assign({}, base, res);
  }

  /* ---------- antwoorden ---------- */
  function newSuitChoice(h, candidates) {
    var L = lens(h), max = 0;
    candidates.forEach(function (s) { if (L[s] > max) max = L[s]; });
    var tied = LOW_TO_HIGH.filter(function (s) { return candidates.indexOf(s) >= 0 && L[s] === max; });
    return max >= 5 ? tied[tied.length - 1] : tied[0];
  }

  function respondA(openBid, h) {
    var M = openBid[1], L = lens(h), hc = honneurs(h), o = fmtBid(openBid);
    if (L[M] >= 3) {
      var sp = shortPts(h, M), tot = hc + sp;
      var out = { honneurs: hc, bonus: sp, bonusLabel: 'korte kleuren', total: tot, fit: true };
      var fitTxt = L[M] + ' ' + NAME[M] + ' is een fit, dus tel korte kleuren: ' + hc + ' + ' + sp + ' = ' + tot + '. ';
      if (tot <= 5) return Object.assign(out, { bid: 'P', rule: 'A1', why: fitTxt + 'Minder dan 6: pas.' });
      if (tot <= 9) return Object.assign(out, { bid: '2' + M, rule: 'A2', why: fitTxt + '6 t/m 9: ' + fmtBid('2' + M) + '.' });
      if (tot <= 11) return Object.assign(out, { bid: '3' + M, rule: 'A2', why: fitTxt + '10 of 11: ' + fmtBid('3' + M) + '.' });
      return Object.assign(out, { bid: '4' + M, rule: 'A2', why: fitTxt + '12 of meer: ' + fmtBid('4' + M) + '.' });
    }
    var lp = lengthPts(h), t = hc + lp;
    var no = { honneurs: hc, bonus: lp, bonusLabel: 'lengtepunten', total: t, fit: false };
    var pre = 'Partner opende ' + NAME[M] + ' en je hebt er ' + L[M] + ': geen fit, dus tel lengte: ' + hc + ' + ' + lp + ' = ' + t + '. ';
    if (t <= 5) return Object.assign(no, { bid: 'P', rule: 'A3', why: pre + 'Minder dan 6: pas.' });
    if (M === 'H' && L.S >= 4) return Object.assign(no, { bid: '1S', rule: 'A4', why: pre + 'Met 4+ schoppen bied je 1♠, voor 1SA en voor een nieuwe kleur.' });
    if (t <= 9) return Object.assign(no, { bid: '1N', rule: 'A5', why: pre + '6 t/m 9 zonder fit en zonder vierkaart schoppen: 1SA.' });
    var cands = M === 'S' ? ['C', 'D', 'H'] : ['C', 'D'];
    var s = newSuitChoice(h, cands);
    return Object.assign(no, { bid: '2' + s, rule: 'A6', why: pre + '10 of meer: nieuwe kleur op 2, je langste (' + L[s] + ' ' + NAME[s] + '). Dit is forcing.' });
  }

  function respondB(openBid, h) {
    var O = openBid[1], L = lens(h), hc = honneurs(h), lp = lengthPts(h), t0 = hc + lp;
    var base = { honneurs: hc, bonus: lp, bonusLabel: 'lengtepunten', total: t0, fit: null };
    var pre = 'Lengte geteld: ' + hc + ' + ' + lp + ' = ' + t0 + '. ';
    if (t0 <= 5) return Object.assign(base, { bid: 'P', rule: 'B1', why: pre + 'Minder dan 6: pas.' });

    if (L.H >= 4 || L.S >= 4) {
      var s;
      if (L.S > L.H) s = 'S'; else if (L.H > L.S) s = 'H'; else s = L.S >= 5 ? 'S' : 'H';
      var extra = (L.H >= 4 && L.S >= 4)
        ? (L.H === L.S ? (L.H >= 5 ? ' Twee vijfkaarten: de hoogste.' : ' Twee vierkaarten: eerst harten.') : ' Bij twee lange hoge kleuren de langste.')
        : '';
      return Object.assign(base, { bid: '1' + s, rule: 'B2', why: pre + 'Je hebt ' + L[s] + ' ' + NAME[s] + ': eerst een hoge kleur zoeken.' + extra });
    }
    if (O === 'C' && L.D >= 4) {
      return Object.assign(base, { bid: '1D', rule: 'B3', why: pre + 'Geen vierkaart hoog, wel ' + L.D + ' ruiten: 1♦.' });
    }
    var steun = (O === 'D' && L.D >= 4) || (O === 'C' && L.C >= 5);
    if (steun) {
      var sp = shortPts(h, O), ts = hc + sp;
      var st = { honneurs: hc, bonus: sp, bonusLabel: 'korte kleuren', total: ts, fit: true };
      var pre2 = 'Fit in ' + NAME[O] + ' (' + L[O] + ' kaarten), dus tel korte kleuren: ' + hc + ' + ' + sp + ' = ' + ts + '. ';
      if (ts <= 5) return Object.assign(st, { bid: 'P', rule: 'B4', why: pre2 + 'Minder dan 6: pas.' });
      if (ts <= 9) return Object.assign(st, { bid: '2' + O, rule: 'B4', why: pre2 + '6 t/m 9: ' + fmtBid('2' + O) + '.' });
      if (ts <= 11) return Object.assign(st, { bid: '3' + O, rule: 'B4', why: pre2 + '10 of 11: ' + fmtBid('3' + O) + '.' });
    }
    if (O === 'D' && L.C >= 5 && t0 >= 10) {
      return Object.assign(base, { bid: '2C', rule: 'B5', why: pre + 'Na 1♦ met 10+ en vijf klaveren: 2♣.' });
    }
    if (t0 <= 9) return Object.assign(base, { bid: '1N', rule: 'B5', why: pre + '6 t/m 9 zonder hoge kleur en zonder fit: 1SA.' });
    if (t0 <= 11) return Object.assign(base, { bid: '2N', rule: 'B5', why: pre + '10 of 11: 2SA.' });
    return Object.assign(base, { bid: '3N', rule: 'B5', why: pre + '12 of meer: 3SA.' });
  }

  function respondC(h) {
    var L = lens(h), hc = honneurs(h), lp = lengthPts(h), t = hc + lp;
    var base = { honneurs: hc, bonus: lp, bonusLabel: 'lengtepunten', total: t, fit: null };
    var pre = 'Partner heeft 15 t/m 17. Jij: ' + hc + ' + ' + lp + ' = ' + t + '. ';
    if (t <= 7) {
      var five = ['D', 'H', 'S'].filter(function (s) { return L[s] >= 5; });
      if (five.length) {
        var s = five.sort(function (a, b) { return L[b] - L[a] || LOW_TO_HIGH.indexOf(b) - LOW_TO_HIGH.indexOf(a); })[0];
        return Object.assign(base, { bid: '2' + s, rule: 'C1', why: pre + 'Zwak met ' + L[s] + ' ' + NAME[s] + ': bied ' + fmtBid('2' + s) + ', partner past.' });
      }
      return Object.assign(base, { bid: 'P', rule: 'C1', why: pre + 'Tot 7 zonder vijfkaart: pas.' });
    }
    if (t <= 9) return Object.assign(base, { bid: '2N', rule: 'C2', why: pre + '8 of 9: 2SA (invite).' });
    var six = ['H', 'S'].filter(function (s) { return L[s] >= 6; });
    if (six.length) {
      var m6 = six.sort(function (a, b) { return L[b] - L[a] || LOW_TO_HIGH.indexOf(b) - LOW_TO_HIGH.indexOf(a); })[0];
      return Object.assign(base, { bid: '4' + m6, rule: 'C3', why: pre + '10 t/m 15 met ' + L[m6] + ' ' + NAME[m6] + ': direct ' + fmtBid('4' + m6) + '.' });
    }
    var five2 = ['H', 'S'].filter(function (s) { return L[s] === 5; });
    if (five2.length) {
      var m5 = five2[five2.length - 1];
      return Object.assign(base, { bid: '3' + m5, rule: 'C3', why: pre + '10 t/m 15 met vijf ' + NAME[m5] + ': ' + fmtBid('3' + m5) + '. Partner kiest 4 in jouw kleur (3+ mee) of 3SA.' });
    }
    return Object.assign(base, { bid: '3N', rule: 'C3', why: pre + '10 t/m 15 zonder vijfkaart hoog: 3SA.' });
  }

  function respond(block, openBid, h) {
    if (block === 'A') return respondA(openBid, h);
    if (block === 'B') return respondB(openBid, h);
    return respondC(h);
  }

  /* ---------- waarderen ---------- */
  function valuation(h) {
    var hc = honneurs(h), lp = lengthPts(h), sh = shapeString(h), bal = isBalanced(h);
    return {
      honneurs: hc, bonus: lp, total: hc + lp, balanced: bal, shape: sh,
      why: 'Honneurs ' + hc + ', lengtepunten ' + lp + ' (aantal kaarten min 4 per kleur), totaal ' + (hc + lp) +
        '. Verdeling ' + sh + ' is ' + (bal ? '' : 'geen ') + 'SA verdeling.'
    };
  }

  /* ---------- generatoren ---------- */
  function pick(arr, rand) { return arr[Math.floor((rand || Math.random)() * arr.length)]; }

  function genValuation(rand) {
    rand = rand || Math.random;
    var h;
    do { h = deal(rand); } while (!isBalanced(h) && rand() < 0.5);
    return { kind: 'waarderen', ui: 'waarderen', openBid: null, hand: h, exp: valuation(h) };
  }

  function genOpening(rand) {
    rand = rand || Math.random;
    for (;;) {
      var h = deal(rand), tot = honneurs(h) + lengthPts(h);
      if (tot > 19) continue;
      if (tot < 12 && rand() > 0.3) continue;
      return { kind: 'openen', openBid: null, hand: h, exp: opening(h) };
    }
  }

  function genResponse(block, rand) {
    rand = rand || Math.random;
    var openBid = block === 'A' ? pick(['1H', '1S'], rand) : block === 'B' ? pick(['1C', '1D'], rand) : '1N';
    for (;;) {
      var h = deal(rand);
      var r = respond(block, openBid, h);
      if (r.total > (block === 'B' ? 14 : 15)) continue;
      if (block === 'C') {
        var L = lens(h);
        if (L.H >= 5 && L.S >= 5) continue;
      }
      if (block === 'B' && r.rule === 'B4' && r.total <= 5) continue;
      if (r.bid === 'P' && rand() > 0.25) continue;
      return { kind: 'antwoord-' + block.toLowerCase(), ui: 'bid', showFit: block === 'A', block: block, openBid: openBid, hand: h, exp: r };
    }
  }

  var gens = {};

  function genItem(kind, rand) {
    if (gens[kind]) return gens[kind](rand);
    if (kind === 'waarderen') return genValuation(rand);
    if (kind === 'openen') return genOpening(rand);
    if (kind === 'antwoord-a') return genResponse('A', rand);
    if (kind === 'antwoord-b') return genResponse('B', rand);
    if (kind === 'antwoord-c') return genResponse('C', rand);
    if (kind === 'antwoord-mix') return genResponse(pick(['A', 'B', 'C'], rand), rand);
    throw new Error('onbekend type: ' + kind);
  }

  /* ---------- controle ---------- */
  function check(item, ans) {
    var e = item.exp, ui = item.ui || (item.kind === 'waarderen' ? 'waarderen' : 'bid');
    var counts = e.honneurs !== undefined && !e.noCount;
    var honOk = counts ? ans.hon === e.honneurs : true;
    var bonusOk = counts ? ans.bonus === e.bonus : true;
    var telOk = honOk && bonusOk;
    var fitOk = item.showFit ? ans.fit === e.fit : true;
    var bidOk, balOk = true;
    if (ui === 'waarderen') { balOk = ans.balanced === e.balanced; bidOk = balOk; }
    else if (ui === 'keuze') bidOk = ans.choice === e.answer;
    else if (ui === 'getal') bidOk = ans.num === e.answer;
    else if (ui === 'uitkomst') bidOk = ans.lsuit === e.suit && ans.lcard === e.card;
    else bidOk = ans.bid === e.bid;
    return { honOk: honOk, bonusOk: bonusOk, balOk: balOk, telOk: telOk, bidOk: bidOk, fitOk: fitOk };
  }

  var API = {
    SUITS: SUITS, SYM: SYM, NAME: NAME, RANKS: RANKS,
    deal: deal, parseHand: parseHand, honneurs: honneurs, lens: lens, lengthPts: lengthPts,
    shortPts: shortPts, shapeString: shapeString, isBalanced: isBalanced, fmtBid: fmtBid, cap: cap,
    opening: opening, respond: respond, valuation: valuation,
    genItem: genItem, genResponse: genResponse, genOpening: genOpening, check: check, gens: gens, pick: pick, LOW_TO_HIGH: LOW_TO_HIGH
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.BL = API;
})(typeof window !== 'undefined' ? window : this);
