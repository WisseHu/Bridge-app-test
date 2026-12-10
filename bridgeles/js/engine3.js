/* Spelen van de hand en theorie en kansen (stap 9 en 10).
   Werkt in de browser (window.BL wordt aangevuld) en in Node. */
(function (root) {
  'use strict';
  var BL = (typeof module !== 'undefined' && module.exports) ? require('./engine2.js') : root.BL;
  var SUITS = BL.SUITS, RANKS = BL.RANKS, SYM = BL.SYM, NAME = BL.NAME, pick = BL.pick, HC = BL.honneurs;
  var RK = { A: 'aas', H: 'heer', V: 'vrouw', B: 'boer' };
  function cardName(r) { return RK[r] || r; }

  function dealTwo(rand) {
    rand = rand || Math.random;
    var deck = [];
    SUITS.forEach(function (s) { RANKS.forEach(function (r) { deck.push([s, r]); }); });
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)), t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    var a = { S: [], H: [], D: [], C: [] }, b = { S: [], H: [], D: [], C: [] };
    deck.slice(0, 13).forEach(function (c) { a[c[0]].push(c[1]); });
    deck.slice(13, 26).forEach(function (c) { b[c[0]].push(c[1]); });
    [a, b].forEach(function (h) {
      SUITS.forEach(function (s) { h[s].sort(function (x, y) { return RANKS.indexOf(x) - RANKS.indexOf(y); }); });
    });
    return { n: a, s: b };
  }
  function sy(s) { return SYM[s]; }

  /* ---------- slagen tellen in SA ---------- */
  function topTricks(n, s) {
    var per = {}, tot = 0;
    SUITS.forEach(function (x) {
      var have = n[x].concat(s[x]), cap = Math.max(n[x].length, s[x].length), c = 0;
      for (var i = 0; i < RANKS.length && i < 4; i++) {
        if (have.indexOf(RANKS[i]) >= 0) c++; else break;
      }
      c = Math.min(c, cap);
      per[x] = c; tot += c;
    });
    return { per: per, total: tot };
  }
  function genSlagen(rand) {
    rand = rand || Math.random;
    for (var i = 0; i < 100000; i++) {
      var d = dealTwo(rand), pts = HC(d.n) + HC(d.s);
      if (pts < 22) continue;
      var tt = topTricks(d.n, d.s);
      if (tt.total < 3 || tt.total > 10) continue;
      var delen = SUITS.filter(function (x) { return tt.per[x] > 0; }).map(function (x) {
        return sy(x) + ' ' + tt.per[x];
      }).join(', ');
      return { kind: 'slagen-sa', ui: 'getal', hand: d.n, dummy: d.s, label: 'Aantal snelle slagen',
        info: 'Jullie spelen 3SA. Jij bent leider, de tweede hand is de dummy. Tel de snelle slagen: slagen die je kunt maken zonder dat de tegenpartij aan slag komt.',
        exp: { answer: tt.total, noCount: true,
          why: 'Per kleur tel je de aaneengesloten honneurs vanaf de aas (aas, heer, vrouw, boer) van beide handen samen, hooguit zoveel als de langste hand kaarten heeft. Dat geeft: ' + (delen || 'niets') + '. Samen ' + tt.total + ' snelle slagen. Je hebt er 9 nodig voor 3SA, dus je moet er ' + Math.max(0, 9 - tt.total) + ' bijmaken met lengteslagen of een snit.' } };
    }
    throw new Error('geen slagenhand gevonden');
  }

  /* ---------- verliezers tellen in een troefcontract ---------- */
  function losersIn(cards) {
    var n = cards.length;
    if (n === 0) return 0;
    var top = ['A', 'H', 'V'].slice(0, Math.min(3, n));
    var got = top.filter(function (r) { return cards.indexOf(r) >= 0; }).length;
    return Math.min(3, n) - got;
  }
  function genVerliezers(rand) {
    rand = rand || Math.random;
    for (var i = 0; i < 100000; i++) {
      var h = BL.deal(rand), lens = SUITS.map(function (x) { return h[x].length; });
      if (Math.max.apply(null, lens) < 5) continue;
      var tot = 0, parts = [];
      SUITS.forEach(function (x) {
        var l = losersIn(h[x]);
        tot += l;
        parts.push(sy(x) + ' ' + l);
      });
      if (tot < 4 || tot > 9) continue;
      return { kind: 'verliezers', ui: 'getal', hand: h, label: 'Aantal verliezers',
        info: 'Jullie spelen met jouw langste kleur als troef. Tel de verliezers in jouw eigen hand: kijk per kleur naar de bovenste drie kaarten.',
        exp: { answer: tot, noCount: true,
          why: 'Per kleur kijk je naar de bovenste drie kaarten (bij een doubleton twee, bij een singleton een). Elke kaart die geen aas, heer of vrouw is, telt als verliezer: ' + parts.join(', ') + '. Samen ' + tot + '. Een contract op 4 heeft 10 slagen nodig, dus je mag er in totaal 3 verliezen. Partner moet dus helpen om er ' + Math.max(0, tot - 3) + ' weg te werken.' } };
    }
    throw new Error('geen verliezershand gevonden');
  }

  /* ---------- uitkomst tegen 3SA ---------- */
  function suitHcp(c) { var v = { A: 4, H: 3, V: 2, B: 1 }, t = 0; c.forEach(function (r) { t += v[r] || 0; }); return t; }
  function leadFor(h) {
    var cands = SUITS.slice().sort(function (a, b) {
      return h[b].length - h[a].length || suitHcp(h[b]) - suitHcp(h[a]);
    });
    var s = cands[0], t = cands[1];
    if (h[s].length < 4) return null;
    if (h[s].length === h[t].length && suitHcp(h[s]) === suitHcp(h[t])) return null;
    var c = h[s], i0 = RANKS.indexOf(c[0]), i1 = RANKS.indexOf(c[1]), i2 = RANKS.indexOf(c[2]);
    var seq = i0 <= 3 && i1 === i0 + 1 && i2 === i1 + 1;
    var card = seq ? c[0] : c[3];
    var why = 'Tegen SA kies je je langste kleur: ' + NAME[s] + ' (' + c.length + ' kaarten). ' +
      (seq ? 'Je hebt een rij van drie aaneengesloten kaarten bovenaan (' + c.slice(0, 3).map(cardName).join(', ') + '): speel de bovenste, ' + cardName(card) + '.'
        : 'Zonder rij van drie aaneengesloten kaarten bovenaan speel je de vierde van boven: tel vier kaarten vanaf de hoogste, dat is de ' + cardName(card) + '.');
    return { suit: s, card: card, why: why };
  }
  function genUitkomst(rand) {
    rand = rand || Math.random;
    for (var i = 0; i < 100000; i++) {
      var h = BL.deal(rand), e = leadFor(h);
      if (!e) continue;
      return { kind: 'uitkomst', ui: 'uitkomst', hand: h,
        info: 'De tegenpartij speelt 3SA. Jij hebt de uitkomst. Welke kaart speel je als eerste?',
        exp: { suit: e.suit, card: e.card, why: e.why, noCount: true } };
    }
    throw new Error('geen uitkomsthand gevonden');
  }

  /* ---------- theorie en kansen ---------- */
  function O(a) { return a.map(function (x, i) { return { id: 'o' + i, label: x }; }); }
  var KANSEN = [
    { q: 'Je mist 5 kaarten in een kleur. Welke verdeling komt het vaakst voor?', o: ['3-2', '4-1', '5-0'], a: 0,
      why: 'Bij 5 ontbrekende kaarten verdeelt het zich in 68% van de gevallen 3-2, in 28% 4-1 en in 4% 5-0.' },
    { q: 'Je mist 6 kaarten in een kleur. Welke verdeling komt het vaakst voor?', o: ['3-3', '4-2', '5-1'], a: 1,
      why: 'Bij 6 ontbrekende kaarten is 4-2 het vaakst (48%), daarna 3-3 (36%), 5-1 (15%) en 6-0 (1%). Een even aantal verdeelt zich meestal een stap ongelijker dan gelijk.' },
    { q: 'Je mist 7 kaarten in een kleur. Welke verdeling komt het vaakst voor?', o: ['4-3', '5-2', '6-1'], a: 0,
      why: 'Bij 7 ontbrekende kaarten verdeelt het zich in 62% van de gevallen 4-3, in 31% 5-2 en in 7% 6-1. Een oneven aantal verdeelt zich meestal zo gelijk mogelijk.' },
    { q: 'Je mist 4 kaarten in een kleur. Welke verdeling komt het vaakst voor?', o: ['2-2', '3-1', '4-0'], a: 1,
      why: 'Bij 4 ontbrekende kaarten is 3-1 het vaakst (50%), daarna 2-2 (40%) en 4-0 (10%).' },
    { q: 'Je mist 3 kaarten in een kleur. Hoe vaak verdeelt dit zich 2-1?', o: ['Ongeveer 50%', 'Ongeveer 78%', 'Ongeveer 95%'], a: 1,
      why: 'Drie ontbrekende kaarten verdelen zich in 78% van de gevallen 2-1 en in 22% 3-0.' },
    { q: 'Wat is de vuistregel voor een oneven aantal ontbrekende kaarten (3, 5, 7)?', o: ['Meestal zo gelijk mogelijk verdeeld', 'Meestal heel ongelijk verdeeld', 'Geen regel, het is toeval'], a: 0,
      why: 'Een oneven aantal verdeelt zich meestal zo gelijk mogelijk: 3 wordt 2-1, 5 wordt 3-2, 7 wordt 4-3.' },
    { q: 'Wat is de vuistregel voor een even aantal ontbrekende kaarten (4, 6)?', o: ['Meestal precies gelijk verdeeld', 'Meestal een stap ongelijker dan gelijk', 'Meestal alles bij een speler'], a: 1,
      why: 'Een even aantal verdeelt zich meestal een stap ongelijker dan gelijk: 4 wordt vaker 3-1 dan 2-2, 6 wordt vaker 4-2 dan 3-3.' },
    { q: 'Hoe groot is de kans dat een snit slaagt, als je niets weet over de ligging?', o: ['25%', '50%', '75%'], a: 1,
      why: 'De heer zit bij de speler die je wilt hebben of niet: ongeveer 50%.' },
    { q: 'Hoeveel slagen heb je nodig voor een manche in schoppen of harten (4♠ of 4♥)?', o: ['9', '10', '11'], a: 1,
      why: 'Een contract op niveau 4 betekent 6 + 4 = 10 slagen.' },
    { q: 'Hoeveel slagen heb je nodig voor 3SA?', o: ['9', '10', '11'], a: 0,
      why: 'Niveau 3 betekent 6 + 3 = 9 slagen.' },
    { q: 'Hoeveel slagen heb je nodig voor klein slem?', o: ['11', '12', '13'], a: 1,
      why: 'Klein slem is niveau 6: 6 + 6 = 12 slagen. Groot slem is niveau 7: alle 13 slagen.' },
    { q: 'Hoeveel punten zitten er in totaal in het spel (alle vier de handen samen)?', o: ['30', '40', '52'], a: 1,
      why: 'Vier azen (16), vier heren (12), vier vrouwen (8) en vier boeren (4) maken samen 40 punten. Een gemiddelde hand heeft dus 10.' },
    { q: 'Wat doe je als leider in een SA contract als eerste, nadat de dummy is neergekomen?', o: ['Direct een snit nemen', 'Je snelle slagen tellen', 'Direct de langste kleur uitspelen'], a: 1,
      why: 'Eerst tellen: heb ik 9 slagen? Zo niet, dan zoek je waar de ontbrekende slagen vandaan komen (lengte, snit). Pas daarna kies je een plan.' },
    { q: 'Wat doe je als leider in een troefcontract als eerste?', o: ['Je verliezers tellen', 'Direct troef trekken', 'Direct de zijkleuren afspelen'], a: 0,
      why: 'Eerst je verliezers tellen en vergelijken met wat je mag verliezen (bij een contract op 4: 3). Daarna kies je een plan om verliezers weg te werken.' },
    { q: 'Je speelt 4♠ en hebt in de zijkleuren geen snelle verliezers. Wat doe je meestal eerst?', o: ['Troef trekken', 'Troef bewaren voor later', 'Direct kort troeven'], a: 0,
      why: 'Heb je geen verliezers die je met troeven wilt oplossen, dan trek je eerst de troeven van de tegenpartij. Dan kunnen zij je winnaars niet meer weg troeven.' },
    { q: 'Hoeveel kaarten heb je samen minstens nodig voor een fit?', o: ['7', '8', '9'], a: 1,
      why: 'Een fit is minstens 8 kaarten samen in een kleur, bijvoorbeeld 5 + 3 of 4 + 4.' },
    { q: 'Je hebt samen 9 kaarten in een kleur en mist de vrouw. Wat doe je meestal?', o: ['Snijden naar de vrouw', 'Aas en heer hoog spelen, de vrouw valt vaak', 'De kleur niet spelen'], a: 1,
      why: 'Bij 9 kaarten samen speel je meestal op het vallen van de vrouw ("negen never"). Met 8 kaarten samen snij je vaker ("acht ever").' },
    { q: 'Je hebt samen 8 kaarten in een kleur en mist de vrouw. Wat doe je meestal?', o: ['Snijden naar de vrouw', 'Aas en heer hoog spelen, de vrouw valt vaak', 'De kleur niet spelen'], a: 0,
      why: 'Bij 8 kaarten samen is de kans dat de vrouw valt kleiner, dus je snijdt meestal ("acht ever"). Met 9 kaarten samen speel je op het vallen ("negen never").' }
  ];
  function genKansen(rand) {
    rand = rand || Math.random;
    var k = pick(KANSEN, rand);
    var opts = O(k.o), ans = opts[k.a].id;
    var order = opts.slice();
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
    return { kind: 'kansen', ui: 'keuze', qid: k.q, prompt: k.q, exp: { options: order, answer: ans, why: k.why, noCount: true } };
  }

  BL.gens['slagen-sa'] = genSlagen;
  BL.gens['verliezers'] = genVerliezers;
  BL.gens['uitkomst'] = genUitkomst;
  BL.gens['kansen'] = genKansen;
  BL.gens['spelen-mix'] = function (r) { return pick([genSlagen, genVerliezers, genUitkomst], r)(r); };
  BL.topTricks = topTricks; BL.losersIn = losersIn; BL.leadFor = leadFor; BL.KANSEN = KANSEN; BL.dealTwo = dealTwo;
  if (typeof module !== 'undefined' && module.exports) module.exports = BL;
})(typeof window !== 'undefined' ? window : this);
