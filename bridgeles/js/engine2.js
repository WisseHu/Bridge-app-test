/* Biedlogica stap 4 t/m 8: herbieden, tweede bod, Stayman en Jacoby, slem, competitief bieden.
   Vereenvoudigd systeem voor beginners: de regels staan in de uitleg bij elke hand.
   Werkt in de browser (window.BL wordt aangevuld) en in Node. */
(function (root) {
  'use strict';
  var BL = (typeof module !== 'undefined' && module.exports) ? require('./engine.js') : root.BL;
  var LOW = ['C', 'D', 'H', 'S'];
  var fmt = BL.fmtBid, NAME = BL.NAME, SUITS = BL.SUITS;
  var lens = BL.lens, hon = BL.honneurs, lenP = BL.lengthPts, shortP = BL.shortPts, bal = BL.isBalanced;
  var pick = BL.pick;

  function rank(s) { return LOW.indexOf(s); }
  function isMajor(s) { return s === 'H' || s === 'S'; }
  function R(hc, bonus, label, bid, rule, why) {
    return { honneurs: hc, bonus: bonus, bonusLabel: label, total: hc + bonus, fit: null, bid: bid, rule: rule, why: why };
  }
  /* beste kleur: eerst de langste, bij gelijk de laagste (eerst harten bij 4-4) of de hoogste (bij 5+) */
  function bestSuit(L, cands) {
    var max = 0;
    cands.forEach(function (s) { if (L[s] > max) max = L[s]; });
    var tied = LOW.filter(function (s) { return cands.indexOf(s) >= 0 && L[s] === max; });
    return max >= 5 ? tied[tied.length - 1] : tied[0];
  }
  function mancheIn(s) { return isMajor(s) ? '4' + s : '3N'; }
  function mancheTxt(s) { return isMajor(s) ? fmt('4' + s) : '3SA (manche in een lage kleur liever in SA)'; }

  /* ================= stap 4: herbieding van de openaar ================= */
  function rebid(open, resp, h) {
    var O = open[1], rs = resp[1], rl = +resp[0], L = lens(h), hc = hon(h), lp = lenP(h), t = hc + lp;
    var ctx = 'Je opende ' + fmt(open) + ', partner bood ' + fmt(resp) + '. ';
    var lengthTxt = 'Tel lengte: ' + hc + ' + ' + lp + ' = ' + t + '. ';

    if (rs === O && (rl === 2 || rl === 3)) {
      var sp = shortP(h, O), ts = hc + sp;
      var p0 = ctx + 'Partner steunt, dus tel korte kleuren: ' + hc + ' + ' + sp + ' = ' + ts + '. ';
      if (rl === 2) {
        if (ts <= 15) return R(hc, sp, 'korte kleuren', 'P', 'S4a', p0 + '12 t/m 15: pas. Samen hoogstens 24.');
        if (ts <= 18) return R(hc, sp, 'korte kleuren', '3' + O, 'S4a', p0 + '16 t/m 18: ' + fmt('3' + O) + ', partner beslist.');
        return R(hc, sp, 'korte kleuren', mancheIn(O), 'S4a', p0 + '19 of meer: manche, ' + mancheTxt(O) + '.');
      }
      if (ts <= 13) return R(hc, sp, 'korte kleuren', 'P', 'S4a', p0 + 'Partner heeft 10 of 11. Met 12 of 13 samen te weinig: pas.');
      return R(hc, sp, 'korte kleuren', mancheIn(O), 'S4a', p0 + 'Partner heeft 10 of 11. Met 14+ samen minstens 25: manche, ' + mancheTxt(O) + '.');
    }

    if (rs !== 'N' && rs !== O && rl === 1) {
      if (isMajor(rs) && L[rs] >= 4) {
        var s1 = shortP(h, rs), t1 = hc + s1;
        var w1 = ctx + 'Je hebt ' + L[rs] + ' ' + NAME[rs] + ': fit, dus tel korte kleuren: ' + hc + ' + ' + s1 + ' = ' + t1 + '. ';
        if (t1 <= 14) return R(hc, s1, 'korte kleuren', '2' + rs, 'S4b1', w1 + '12 t/m 14: ' + fmt('2' + rs) + '.');
        if (t1 <= 17) return R(hc, s1, 'korte kleuren', '3' + rs, 'S4b1', w1 + '15 t/m 17: ' + fmt('3' + rs) + '.');
        return R(hc, s1, 'korte kleuren', '4' + rs, 'S4b1', w1 + '18 of meer: ' + fmt('4' + rs) + '.');
      }
      var lw = ctx + lengthTxt;
      var up = ['D', 'H', 'S'].filter(function (s) { return s !== O && rank(s) > rank(rs) && L[s] >= 4; });
      if (up.length) {
        if (t >= 18) return null;
        var y = bestSuit(L, up);
        return R(hc, lp, 'lengtepunten', '1' + y, 'S4b2', lw + 'Geen fit, wel ' + L[y] + ' ' + NAME[y] + ' die op 1 kan: ' + fmt('1' + y) + '. Partner mag niet passen.');
      }
      if (L[O] >= 6) {
        if (t <= 14) return R(hc, lp, 'lengtepunten', '2' + O, 'S4b3', lw + 'Zeskaart in je eigen kleur, 12 t/m 14: herhaal op 2.');
        if (t <= 17) return R(hc, lp, 'lengtepunten', '3' + O, 'S4b3', lw + 'Zeskaart in je eigen kleur, 15 t/m 17: herhaal op 3.');
        return null;
      }
      if (bal(h)) {
        if (t <= 14) return R(hc, lp, 'lengtepunten', '1N', 'S4b4', lw + 'SA verdeling met 12 t/m 14: 1SA.');
        if (t >= 18) return R(hc, lp, 'lengtepunten', '2N', 'S4b4', lw + 'SA verdeling met 18 of 19: 2SA.');
        return null;
      }
      if (t >= 18) return null;
      var lower = LOW.filter(function (s) { return rank(s) < rank(O) && s !== rs && L[s] >= 4; });
      if (lower.length) {
        var z = bestSuit(L, lower);
        return R(hc, lp, 'lengtepunten', '2' + z, 'S4b5', lw + 'Tweede vierkaart ' + NAME[z] + ', lager dan je eerste kleur: ' + fmt('2' + z) + '.');
      }
      if (L[O] >= 5) return R(hc, lp, 'lengtepunten', '2' + O, 'S4b5', lw + 'Geen tweede kleur: herhaal je vijfkaart op 2.');
      return null;
    }

    if (rs === 'N' && rl === 1) {
      var sw = ctx + lengthTxt;
      if (bal(h)) {
        if (t <= 14) return R(hc, lp, 'lengtepunten', 'P', 'S4c', sw + 'SA verdeling met 12 t/m 14 tegen 6 t/m 9: pas.');
        if (t === 18) return R(hc, lp, 'lengtepunten', '2N', 'S4c', sw + 'SA verdeling met 18: 2SA.');
        if (t === 19) return R(hc, lp, 'lengtepunten', '3N', 'S4c', sw + 'SA verdeling met 19: 3SA.');
        return null;
      }
      if (L[O] >= 6) {
        if (t <= 14) return R(hc, lp, 'lengtepunten', '2' + O, 'S4c', sw + 'Zeskaart, 12 t/m 14: herhaal op 2.');
        if (t <= 17) return R(hc, lp, 'lengtepunten', '3' + O, 'S4c', sw + 'Zeskaart, 15 t/m 17: herhaal op 3.');
        return null;
      }
      var low2 = LOW.filter(function (s) { return rank(s) < rank(O) && L[s] >= 4; });
      if (low2.length && t <= 17) {
        var q = bestSuit(L, low2);
        return R(hc, lp, 'lengtepunten', '2' + q, 'S4c', sw + 'Lagere vierkaart ' + NAME[q] + ': ' + fmt('2' + q) + '.');
      }
      return null;
    }

    if (rs === 'N' && (rl === 2 || rl === 3) && (O === 'C' || O === 'D')) {
      var nw = ctx + lengthTxt;
      if (rl === 3) return R(hc, lp, 'lengtepunten', 'P', 'S4d', nw + 'Partner heeft 12+ en bood de manche: pas.');
      if (t <= 13) return R(hc, lp, 'lengtepunten', 'P', 'S4d', nw + 'Partner heeft 10 of 11. Met 12 of 13 samen te weinig: pas.');
      return R(hc, lp, 'lengtepunten', '3N', 'S4d', nw + 'Partner heeft 10 of 11. Met 14+ samen minstens 24 tot 25: 3SA.');
    }
    return null;
  }

  function genRebid(sub, rand) {
    rand = rand || Math.random;
    for (var i = 0; i < 20000; i++) {
      var h = BL.deal(rand), op = BL.opening(h);
      if (op.bid === 'P' || op.bid === '1N' || op.total > 19) continue;
      var O = op.bid[1], s = sub === 'mix' ? pick(['steun', 'nieuw', 'sa'], rand) : sub, resp;
      if (s === 'steun') resp = pick(['2', '3'], rand) + O;
      else if (s === 'nieuw') {
        var c = ['D', 'H', 'S'].filter(function (x) { return rank(x) > rank(O); });
        if (!c.length) continue;
        resp = '1' + pick(c, rand);
      } else {
        var opts = ['1N'];
        if (O === 'C' || O === 'D') opts.push('2N', '3N');
        resp = pick(opts, rand);
      }
      var e = rebid(op.bid, resp, h);
      if (!e) continue;
      if (e.bid === 'P' && rand() > 0.25) continue;
      return { kind: 'herbieden-' + s, ui: 'bid', auction: [{ who: 'jij', bid: op.bid }, { who: 'partner', bid: resp }], hand: h, exp: e };
    }
    throw new Error('geen hand gevonden voor herbieden');
  }

  /* ================= stap 5: tweede bod van de antwoorder ================= */
  function tweede(sub, open, first, rb, h) {
    var Rr = first[1], X = rb[1], xl = +rb[0], L = lens(h), hc = hon(h);
    var ctx = 'Partner opende ' + fmt(open) + ', jij bood ' + fmt(first) + ', partner bood ' + fmt(rb) + '. ';
    var sp, t, lp, w;
    if (sub === 'steun') {
      sp = shortP(h, Rr); t = hc + sp;
      w = ctx + 'Partner steunt jouw kleur, dus tel korte kleuren: ' + hc + ' + ' + sp + ' = ' + t + '. ';
      if (xl === 2) {
        if (t <= 10) return R(hc, sp, 'korte kleuren', 'P', 'S5a', w + '6 t/m 10: pas.');
        if (t <= 12) return R(hc, sp, 'korte kleuren', '3' + Rr, 'S5a', w + '11 of 12: ' + fmt('3' + Rr) + ', partner beslist.');
        return R(hc, sp, 'korte kleuren', '4' + Rr, 'S5a', w + '13 of meer: manche, ' + fmt('4' + Rr) + '.');
      }
      if (t <= 8) return R(hc, sp, 'korte kleuren', 'P', 'S5a', w + 'Partner heeft 15 t/m 17. Met 6 t/m 8: pas.');
      return R(hc, sp, 'korte kleuren', '4' + Rr, 'S5a', w + 'Partner heeft 15 t/m 17. Met 9+: manche, ' + fmt('4' + Rr) + '.');
    }
    if (sub === 'uitnodiging') {
      sp = shortP(h, open[1]); t = hc + sp;
      w = ctx + 'Je hebt gesteund, dus tel korte kleuren: ' + hc + ' + ' + sp + ' = ' + t + '. Partner nodigt uit met 3. ';
      if (t <= 7) return R(hc, sp, 'korte kleuren', 'P', 'S5e', w + 'Je steun was 6 t/m 9. Met 6 of 7 ben je minimaal: pas.');
      return R(hc, sp, 'korte kleuren', '4' + open[1], 'S5e', w + 'Met 8 of 9 ben je maximaal: ' + fmt('4' + open[1]) + '.');
    }
    if (sub === 'herhaal') {
      var maxLen = Math.max(L.S, L.H, L.D, L.C);
      if (maxLen >= 6) return null;
      if (L[X] >= 2) {
        sp = shortP(h, X); t = hc + sp;
        w = ctx + 'Partner heeft zes kaarten, jij ' + L[X] + ': fit. Tel korte kleuren: ' + hc + ' + ' + sp + ' = ' + t + '. ';
        if (xl === 2) {
          if (t <= 10) return R(hc, sp, 'korte kleuren', 'P', 'S5b', w + '6 t/m 10: pas.');
          if (t <= 12) return R(hc, sp, 'korte kleuren', '3' + X, 'S5b', w + '11 of 12: ' + fmt('3' + X) + '.');
          return R(hc, sp, 'korte kleuren', mancheIn(X), 'S5b', w + '13 of meer: manche, ' + mancheTxt(X) + '.');
        }
        if (t <= 8) return R(hc, sp, 'korte kleuren', 'P', 'S5b', w + 'Partner heeft 15 t/m 17. Met 6 t/m 8: pas.');
        return R(hc, sp, 'korte kleuren', mancheIn(X), 'S5b', w + 'Partner heeft 15 t/m 17. Met 9+: manche, ' + mancheTxt(X) + '.');
      }
      lp = lenP(h); t = hc + lp;
      w = ctx + 'Je hebt maar ' + L[X] + ' in zijn kleur: geen fit. Tel lengte: ' + hc + ' + ' + lp + ' = ' + t + '. ';
      if (xl === 2) {
        if (t <= 10) return R(hc, lp, 'lengtepunten', 'P', 'S5b', w + '6 t/m 10: pas.');
        if (t <= 12) return R(hc, lp, 'lengtepunten', '2N', 'S5b', w + '11 of 12: 2SA.');
        return R(hc, lp, 'lengtepunten', '3N', 'S5b', w + '13 of meer: 3SA.');
      }
      if (t <= 8) return R(hc, lp, 'lengtepunten', 'P', 'S5b', w + 'Met 6 t/m 8: pas.');
      return R(hc, lp, 'lengtepunten', '3N', 'S5b', w + 'Met 9+: 3SA.');
    }
    if (sub === 'sa') {
      lp = lenP(h); t = hc + lp;
      w = ctx + 'Tel lengte: ' + hc + ' + ' + lp + ' = ' + t + '. ';
      if (rb === '1N') {
        if (isMajor(Rr) && L[Rr] >= 6) {
          if (t <= 10) return R(hc, lp, 'lengtepunten', '2' + Rr, 'S5c', w + 'Zeskaart ' + NAME[Rr] + ', 6 t/m 10: ' + fmt('2' + Rr) + ', partner past.');
          if (t <= 12) return R(hc, lp, 'lengtepunten', '3' + Rr, 'S5c', w + 'Zeskaart ' + NAME[Rr] + ', 11 of 12: ' + fmt('3' + Rr) + '.');
          return R(hc, lp, 'lengtepunten', '4' + Rr, 'S5c', w + 'Zeskaart ' + NAME[Rr] + ', 13+: ' + fmt('4' + Rr) + '.');
        }
        if (t <= 10) return R(hc, lp, 'lengtepunten', 'P', 'S5c', w + 'Partner heeft 12 t/m 14. Met 6 t/m 10: pas.');
        if (t <= 12) return R(hc, lp, 'lengtepunten', '2N', 'S5c', w + 'Met 11 of 12: 2SA, partner beslist.');
        return R(hc, lp, 'lengtepunten', '3N', 'S5c', w + 'Met 13+: 3SA.');
      }
      if (isMajor(Rr) && L[Rr] >= 6 && t >= 7) return R(hc, lp, 'lengtepunten', '4' + Rr, 'S5c', w + 'Partner heeft 18 of 19 en jij een zeskaart: ' + fmt('4' + Rr) + '.');
      if (t <= 6) return R(hc, lp, 'lengtepunten', 'P', 'S5c', w + 'Partner heeft 18 of 19. Met 6: pas.');
      return R(hc, lp, 'lengtepunten', '3N', 'S5c', w + 'Partner heeft 18 of 19. Met 7+: 3SA.');
    }
    if (sub === 'nieuw') {
      if (L[X] >= 4) {
        sp = shortP(h, X); t = hc + sp;
        w = ctx + 'Je hebt ' + L[X] + ' ' + NAME[X] + ': fit. Tel korte kleuren: ' + hc + ' + ' + sp + ' = ' + t + '. ';
        if (t <= 9) return R(hc, sp, 'korte kleuren', '2' + X, 'S5d', w + '6 t/m 9: ' + fmt('2' + X) + '.');
        if (t <= 11) return R(hc, sp, 'korte kleuren', '3' + X, 'S5d', w + '10 of 11: ' + fmt('3' + X) + '.');
        return R(hc, sp, 'korte kleuren', '4' + X, 'S5d', w + '12+: manche, ' + fmt('4' + X) + '.');
      }
      lp = lenP(h); t = hc + lp;
      w = ctx + 'Geen fit (je hebt ' + L[X] + ' ' + NAME[X] + '). Tel lengte: ' + hc + ' + ' + lp + ' = ' + t + '. ';
      if (t <= 9) return R(hc, lp, 'lengtepunten', '1N', 'S5d', w + '6 t/m 9: 1SA.');
      if (t <= 11) return R(hc, lp, 'lengtepunten', '2N', 'S5d', w + '10 of 11: 2SA.');
      return R(hc, lp, 'lengtepunten', '3N', 'S5d', w + '12+: 3SA.');
    }
    return null;
  }

  function respondFirst(open, h) {
    var o = open[1];
    return BL.respond(o === 'N' ? 'C' : (isMajor(o) ? 'A' : 'B'), open, h);
  }

  function genTweede(sub, rand) {
    rand = rand || Math.random;
    for (var i = 0; i < 40000; i++) {
      var h = BL.deal(rand), O, open, fb, rb;
      if (sub === 'steun') {
        O = pick(['C', 'D', 'H'], rand); open = '1' + O; fb = respondFirst(open, h);
        if (fb.bid !== '1H' && fb.bid !== '1S') continue;
        rb = pick(['2', '3'], rand) + fb.bid[1];
      } else if (sub === 'uitnodiging') {
        O = pick(['H', 'S'], rand); open = '1' + O; fb = respondFirst(open, h);
        if (fb.bid !== '2' + O) continue;
        rb = '3' + O;
      } else {
        O = pick(sub === 'nieuw' ? ['C', 'D'] : ['C', 'D', 'H'], rand); open = '1' + O; fb = respondFirst(open, h);
        if (fb.bid === 'P' || fb.bid[0] !== '1' || fb.bid[1] === 'N') continue;
        if (sub === 'herhaal') rb = pick(['2', '3'], rand) + O;
        else if (sub === 'sa') rb = pick(['1N', '2N'], rand);
        else {
          var ys = ['H', 'S'].filter(function (x) { return rank(x) > rank(fb.bid[1]); });
          if (!ys.length) continue;
          rb = '1' + pick(ys, rand);
        }
      }
      var e = tweede(sub, open, fb.bid, rb, h);
      if (!e || e.total > 15) continue;
      if (e.bid === 'P' && rand() > 0.25) continue;
      return { kind: 'tweede-' + sub, ui: 'bid', auction: [{ who: 'partner', bid: open }, { who: 'jij', bid: fb.bid }, { who: 'partner', bid: rb }], hand: h, exp: e };
    }
    throw new Error('geen hand gevonden voor tweede bod');
  }

  /* ================= stap 6: Stayman en Jacoby ================= */
  function jacoby1N(h) {
    var L = lens(h), hc = hon(h), lp = lenP(h), t = hc + lp;
    var pre = 'Partner heeft 15 t/m 17. Jij: ' + hc + ' + ' + lp + ' = ' + t + '. ';
    var fives = ['H', 'S'].filter(function (s) { return L[s] >= 5; });
    if (fives.length === 2 || t > 15) return null;
    if (fives.length === 1) {
      var M = fives[0], tr = M === 'H' ? '2D' : '2H';
      if (t <= 7) return R(hc, lp, 'lengtepunten', tr, 'S6a', pre + 'Zwak met ' + L[M] + ' ' + NAME[M] + ': transfer met ' + fmt(tr) + ', partner biedt ' + fmt('2' + M) + ' en jij past.');
      if (L[M] >= 6 && t >= 10) return R(hc, lp, 'lengtepunten', '4' + M, 'S6a', pre + 'Zeskaart ' + NAME[M] + ' en 10+: direct ' + fmt('4' + M) + '.');
      return R(hc, lp, 'lengtepunten', tr, 'S6a', pre + 'Vijf of meer ' + NAME[M] + ' met 8+: transfer met ' + fmt(tr) + ', daarna beslis je verder.');
    }
    var four = L.H >= 4 || L.S >= 4;
    if (t <= 7) return R(hc, lp, 'lengtepunten', 'P', 'S6a', pre + 'Tot 7: pas.');
    if (four) return R(hc, lp, 'lengtepunten', '2C', 'S6a', pre + '8+ met een vierkaart hoog en geen vijfkaart: Stayman, ' + fmt('2C') + '.');
    if (t <= 9) return R(hc, lp, 'lengtepunten', '2N', 'S6a', pre + '8 of 9 zonder hoge kleur: 2SA.');
    return R(hc, lp, 'lengtepunten', '3N', 'S6a', pre + '10+ zonder hoge kleur: 3SA.');
  }

  function openerAnswer(call, h) {
    var L = lens(h);
    if (call === '2C') {
      if (L.H >= 4) return { bid: '2H', why: 'Stayman: je hebt ' + L.H + ' harten. Met 4+ harten bied je 2♥ (ook als je 4 schoppen hebt).' };
      if (L.S >= 4) return { bid: '2S', why: 'Stayman: geen vier harten, wel ' + L.S + ' schoppen: 2♠.' };
      return { bid: '2D', why: 'Stayman: geen vierkaart hoog: 2♦.' };
    }
    if (call === '2D') return { bid: '2H', why: 'Partner maakt een transfer naar harten: bied 2♥, altijd.' };
    return { bid: '2S', why: 'Partner maakt een transfer naar schoppen: bied 2♠, altijd.' };
  }

  function genJacoby(sub, rand) {
    rand = rand || Math.random;
    for (var i = 0; i < 40000; i++) {
      var h = BL.deal(rand);
      if (sub === 'stayman-1') {
        var e1 = jacoby1N(h);
        if (!e1) continue;
        if (e1.bid === 'P' && rand() > 0.2) continue;
        return { kind: 'stayman-1', ui: 'bid', auction: [{ who: 'partner', bid: '1N' }], hand: h, exp: e1 };
      }
      if (sub === 'stayman-2') {
        var op = BL.opening(h);
        if (op.bid !== '1N') continue;
        var call = pick(['2C', '2D', '2H'], rand), a = openerAnswer(call, h);
        return { kind: 'stayman-2', ui: 'bid', auction: [{ who: 'jij', bid: '1N' }, { who: 'partner', bid: call }], hand: h,
          exp: { bid: a.bid, why: a.why, noCount: true } };
      }
      var f = jacoby1N(h);
      if (!f || (f.bid !== '2C' && f.bid !== '2D' && f.bid !== '2H')) continue;
      var L = lens(h), hc = f.honneurs, lp = f.bonus, t = f.total, bid, why, ans;
      var pre = 'Jij: ' + hc + ' + ' + lp + ' = ' + t + '. ';
      if (f.bid === '2C') {
        ans = pick(['2D', '2H', '2S'], rand);
        if (ans === '2D') {
          bid = t <= 9 ? '2N' : '3N'; why = pre + 'Partner heeft geen vierkaart hoog: ' + (t <= 9 ? '8 of 9: 2SA.' : '10+: 3SA.');
        } else if (ans === '2H') {
          if (L.H >= 4) { bid = t <= 9 ? '3H' : '4H'; why = pre + 'Partner heeft 4+ harten en jij ook: fit. ' + (t <= 9 ? '8 of 9: 3♥.' : '10+: 4♥.'); }
          else continue;
        } else if (L.S >= 4) {
          bid = t <= 9 ? '3S' : '4S'; why = pre + 'Partner heeft 4+ schoppen en jij ook: fit. ' + (t <= 9 ? '8 of 9: 3♠.' : '10+: 4♠.');
        } else {
          bid = t <= 9 ? '2N' : '3N'; why = pre + 'Partner heeft 4+ schoppen, jij niet: geen fit. ' + (t <= 9 ? '8 of 9: 2SA.' : '10+: 3SA.');
        }
      } else {
        var M = f.bid === '2D' ? 'H' : 'S';
        ans = '2' + M;
        if (L[M] >= 6) {
          if (t <= 7) { bid = 'P'; why = pre + 'Zwak: pas, partner heeft de transfer gebied.'; }
          else if (t <= 9) { bid = '3' + M; why = pre + 'Zeskaart met 8 of 9: ' + fmt('3' + M) + ', een uitnodiging.'; }
          else continue;
        } else if (t <= 7) { bid = 'P'; why = pre + 'Zwak: pas, partner heeft de transfer gebied.'; }
        else if (t <= 9) { bid = '2N'; why = pre + 'Vijfkaart met 8 of 9: 2SA, partner kiest.'; }
        else { bid = '3N'; why = pre + 'Vijfkaart met 10+: 3SA, partner kiest 4' + BL.SYM[M] + ' met 3+ mee.'; }
      }
      var seq = [{ who: 'partner', bid: '1N' }, { who: 'jij', bid: f.bid }, { who: 'partner', bid: ans }];
      return { kind: 'stayman-3', ui: 'bid', auction: seq, hand: h,
        exp: { honneurs: hc, bonus: lp, bonusLabel: 'lengtepunten', total: t, fit: null, bid: bid, why: why } };
    }
    throw new Error('geen hand gevonden voor Stayman en Jacoby');
  }

  /* ================= stap 7: slem ================= */
  function acesIn(h) {
    var n = 0;
    SUITS.forEach(function (s) { if (h[s].indexOf('A') >= 0) n++; });
    return n;
  }
  var SLEM_OPTIES = [
    { id: 'manche', label: 'Manche (25 t/m 32)' },
    { id: 'klein', label: 'Klein slem onderzoeken (33+)' },
    { id: 'groot', label: 'Groot slem onderzoeken (37+)' }
  ];
  function genSlem(sub, rand) {
    rand = rand || Math.random;
    if (sub === 'slem-1') {
      var target = pick(['manche', 'manche', 'klein', 'groot'], rand);
      for (var i = 0; i < 400000; i++) {
        var h = BL.deal(rand), hc = hon(h), lp = lenP(h), t = hc + lp, ok;
        if (target === 'manche') ok = t >= 10 && t <= 17;
        else if (target === 'klein') ok = t >= 18 && t <= 21;
        else ok = t >= 22;
        if (!ok) continue;
        var min = t + 15, ans = min >= 37 ? 'groot' : (min >= 33 ? 'klein' : 'manche');
        return { kind: 'slem-1', ui: 'keuze', auction: [{ who: 'partner', bid: '1N' }], hand: h,
          exp: { honneurs: hc, bonus: lp, bonusLabel: 'lengtepunten', total: t, fit: null, options: SLEM_OPTIES, answer: ans,
            why: 'Jij hebt ' + t + ', partner minstens 15: samen minstens ' + min + '. ' +
              (ans === 'groot' ? '37 of meer: groot slem onderzoeken.' : ans === 'klein' ? '33 t/m 36: klein slem onderzoeken.' : 'Onder 33 en vanaf 25: manche.') } };
      }
      throw new Error('geen slemhand gevonden');
    }
    var trump;
    if (sub === 'slem-2') {
      trump = pick(['H', 'S'], rand);
      var h2 = BL.deal(rand), k = acesIn(h2), map = { 0: '5C', 1: '5D', 2: '5H', 3: '5S', 4: '5C' };
      return { kind: 'slem-2', ui: 'bid', auction: [{ who: 'partner', bid: '4N' }], info: 'Jullie spelen met troef ' + BL.SYM[trump] + '. Partner vraagt met 4SA naar je azen (Blackwood).', hand: h2,
        exp: { bid: map[k], noCount: true,
          why: 'Je hebt ' + k + ' aas' + (k === 1 ? '' : 'en') + '. Antwoorden: 5♣ is 0 of 4 azen, 5♦ is 1, 5♥ is 2, 5♠ is 3.' } };
    }
    for (var j = 0; j < 20000; j++) {
      var h3 = BL.deal(rand), mine = acesIn(h3), as = [];
      for (var a = 0; a <= 4 - mine; a++) { if (mine === 0 && (a === 0 || a === 4)) continue; as.push(a); }
      if (!as.length) continue;
      var theirs = pick(as, rand), tot = mine + theirs, call = { 0: '5C', 1: '5D', 2: '5H', 3: '5S' }[theirs];
      return { kind: 'slem-3', ui: 'keuze', auction: [{ who: 'jij', bid: '4N' }, { who: 'partner', bid: call }], info: 'Troef is ♠. Je vroeg met 4SA naar azen. Tel zelf je azen.', hand: h3,
        exp: { options: [{ id: 'stop', label: 'Stoppen op 5♠' }, { id: 'slem', label: 'Klein slem bieden: 6♠' }], answer: tot === 4 ? 'slem' : 'stop', noCount: true,
          why: 'Jij hebt ' + mine + ', partner ' + theirs + ' (' + fmt(call) + '). Samen ' + tot + ' aas' + (tot === 1 ? '' : 'en') + '. ' +
            (tot === 4 ? 'Alle vier de azen: 6♠.' : 'Er mist minstens een aas: de tegenpartij pakt twee slagen. Stop op 5♠.') } };
    }
    throw new Error('geen Blackwood hand gevonden');
  }

  /* ================= stap 8: competitief bieden ================= */
  function stopper(h, s) {
    var c = h[s], n = c.length;
    if (c.indexOf('A') >= 0) return true;
    if (c.indexOf('H') >= 0 && n >= 2) return true;
    if (c.indexOf('V') >= 0 && n >= 3) return true;
    if (c.indexOf('B') >= 0 && n >= 4) return true;
    return false;
  }
  function suitHcp(h, s) {
    var v = { A: 4, H: 3, V: 2, B: 1 }, t = 0;
    h[s].forEach(function (r) { t += v[r] || 0; });
    return t;
  }
  function competitief(open, h) {
    var X = open[1], L = lens(h), hc = hon(h), lp = lenP(h), t = hc + lp;
    var pre = 'Tegenstander opent ' + fmt(open) + '. Jij: ' + hc + ' + ' + lp + ' = ' + t + '. ';
    var base = function (bid, rule, why) { return R(hc, lp, 'lengtepunten', bid, rule, pre + why); };
    if (bal(h) && t >= 15 && t <= 17 && stopper(h, X)) return base('1N', 'S8a', 'SA verdeling met 15 t/m 17 en een stop in zijn kleur: 1SA.');
    var others = SUITS.filter(function (s) { return s !== X; });
    if (t >= 12 && L[X] <= 2 && others.every(function (s) { return L[s] >= 3; })) {
      return base('X', 'S8b', 'Openingskracht, hooguit twee in zijn kleur en minstens drie in elke andere kleur: informatiedoublet. Partner kiest een kleur.');
    }
    if (t <= 16) {
      var cands = others.filter(function (s) {
        if (L[s] < 5 || suitHcp(h, s) < 3) return false;
        var lvl = rank(s) > rank(X) ? 1 : 2;
        return lvl === 1 ? t >= 8 : t >= 11;
      });
      if (cands.length) {
        cands.sort(function (a, b) { return L[b] - L[a] || rank(b) - rank(a); });
        var s = cands[0], lv = rank(s) > rank(X) ? 1 : 2;
        return base(lv + s, 'S8c', 'Goede vijfkaart ' + NAME[s] + ' (minstens 3 honneurpunten in de kleur). Volgbod op ' + lv + (lv === 1 ? ' vanaf 8 punten.' : ' vanaf 11 punten.'));
      }
    }
    if (t >= 12) return null;
    return base('P', 'S8d', 'Geen goede vijfkaart, geen doublet en geen 1SA: pas.');
  }
  function compSteun(open, oc, h) {
    var M = open[1], L = lens(h), hc = hon(h);
    var ctx = 'Partner opende ' + fmt(open) + ', tegenstander bood ' + fmt(oc) + '. ';
    if (L[M] >= 3) {
      var sp = shortP(h, M), t = hc + sp;
      var w = ctx + 'Je hebt ' + L[M] + ' ' + NAME[M] + ': fit. Tel korte kleuren: ' + hc + ' + ' + sp + ' = ' + t + '. ';
      if (t <= 5) return R(hc, sp, 'korte kleuren', 'P', 'S8e', w + 'Minder dan 6: pas.');
      if (t <= 9) return R(hc, sp, 'korte kleuren', '2' + M, 'S8e', w + '6 t/m 9: ' + fmt('2' + M) + '. Steunen mag ook na een tussenbod.');
      if (t <= 11) return R(hc, sp, 'korte kleuren', '3' + M, 'S8e', w + '10 of 11: ' + fmt('3' + M) + '.');
      return R(hc, sp, 'korte kleuren', '4' + M, 'S8e', w + '12+: manche, ' + fmt('4' + M) + '.');
    }
    var lp = lenP(h), t2 = hc + lp;
    if (t2 <= 9) return R(hc, lp, 'lengtepunten', 'P', 'S8e', ctx + 'Geen fit en weinig punten (' + hc + ' + ' + lp + ' = ' + t2 + '): pas.');
    return null;
  }
  function genCompetitief(sub, rand) {
    rand = rand || Math.random;
    for (var i = 0; i < 40000; i++) {
      var h = BL.deal(rand);
      if (sub === 'competitief-vol') {
        var op = '1' + pick(SUITS, rand), e = competitief(op, h);
        if (!e) continue;
        if (e.bid === 'P' && rand() > 0.25) continue;
        return { kind: 'competitief-vol', ui: 'bid', auction: [{ who: 'tegen', bid: op }], info: 'Jij bent aan de beurt na de opening van je rechterbuurman.', hand: h, exp: e };
      }
      var M = pick(['H', 'S'], rand), o2 = '1' + M, oc = pick(M === 'H' ? ['1S', '2C', '2D'] : ['2C', '2D', '2H'], rand);
      var e2 = compSteun(o2, oc, h);
      if (!e2) continue;
      if (e2.bid === 'P' && rand() > 0.2) continue;
      return { kind: 'competitief-steun', ui: 'bid', auction: [{ who: 'partner', bid: o2 }, { who: 'tegen', bid: oc }], hand: h, exp: e2 };
    }
    throw new Error('geen hand gevonden voor competitief bieden');
  }

  /* ================= registreren ================= */
  function mixer(prefix, subs, make) {
    return function (rand) { return make(pick(subs, rand), rand); };
  }
  ['steun', 'nieuw', 'sa'].forEach(function (s) { BL.gens['herbieden-' + s] = function (r) { return genRebid(s, r); }; });
  BL.gens['herbieden-mix'] = function (r) { return genRebid('mix', r); };
  ['steun', 'herhaal', 'sa', 'nieuw', 'uitnodiging'].forEach(function (s) { BL.gens['tweede-' + s] = function (r) { return genTweede(s, r); }; });
  BL.gens['tweede-mix'] = mixer('tweede', ['steun', 'herhaal', 'sa', 'nieuw', 'uitnodiging'], genTweede);
  ['stayman-1', 'stayman-2', 'stayman-3'].forEach(function (k) { BL.gens[k] = function (r) { return genJacoby(k, r); }; });
  BL.gens['stayman-mix'] = function (r) { return genJacoby(pick(['stayman-1', 'stayman-2', 'stayman-3'], r), r); };
  ['slem-1', 'slem-2', 'slem-3'].forEach(function (k) { BL.gens[k] = function (r) { return genSlem(k, r); }; });
  BL.gens['slem-mix'] = function (r) { return genSlem(pick(['slem-1', 'slem-2', 'slem-3'], r), r); };
  ['competitief-vol', 'competitief-steun'].forEach(function (k) { BL.gens[k] = function (r) { return genCompetitief(k, r); }; });
  BL.gens['competitief-mix'] = function (r) { return genCompetitief(pick(['competitief-vol', 'competitief-steun'], r), r); };

  BL.rebid = rebid; BL.tweede = tweede; BL.jacoby1N = jacoby1N; BL.openerAnswer = openerAnswer;
  BL.competitief = competitief; BL.compSteun = compSteun; BL.acesIn = acesIn;
  if (typeof module !== 'undefined' && module.exports) module.exports = BL;
})(typeof window !== 'undefined' ? window : this);
