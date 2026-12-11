/* Draai met: node bridgeles/test/engine2.test.js
   Controleert stap 4 t/m 10: les-handen met handmatig gecontroleerde antwoorden, geldigheid van elk bod
   en dat een goed antwoord altijd goed gerekend wordt en een fout antwoord fout. */
const E = require('../js/engine3.js');
const H = E.parseHand;
let fout = 0, n = 0;
function eq(naam, got, exp) { n++; if (got !== exp) { fout++; console.log('FOUT ' + naam + ': kreeg ' + got + ', verwacht ' + exp); } }

// Herbieden: [naam, opening, antwoord, S, H, D, C, verwacht bod]
[
  ['steun 2, 14: pas', '1H', '2H', 'A 7', 'A H 9 5 2', 'V 6 3', '8 5 4', 'P'],
  ['steun 2, 18: 3', '1H', '2H', 'A 7', 'A H V 9 5', 'H 6 3', 'B 5 4', '3H'],
  ['steun 2, 21: manche', '1H', '2H', 'A', 'A H V 9 5', 'H 6 3 2', 'H 5 4', '4H'],
  ['4 harten na 1H van antwoorder, 16: 3', '1D', '1H', 'A 7 3', 'H 9 6 5', 'A V 8 5 2', 'B', '3H'],
  ['1SA herbieding 12 t/m 14 SA verdeling', '1C', '1H', 'H 7 3', 'V 9 6', 'A H 5', 'B 7 4 2', '1N'],
  ['zeskaart herhalen op 2', '1D', '1S', 'V 3', 'H 6', 'A 9 7 5 4 3', 'H 6 5', '2D']
].forEach(function (t) {
  const r = E.rebid(t[1], t[2], H(t[3], t[4], t[5], t[6]));
  eq('herbieden ' + t[0], r && r.bid, t[7]);
});

// Stayman en Jacoby: eerste bod na 1SA
[
  ['transfer harten', 'V 7 3', 'A H 9 6 5', 'B 8 4', '7 5 2', '2D'],
  ['Stayman 4 schoppen', 'A H 6 5', '9 7', 'V 8 4', 'B 7 5 2', '2C'],
  ['pas met 5 punten', 'V 7 3 2', '9 7', 'B 8 4', '8 7 5 2', 'P'],
  ['3SA geen hoge kleur', 'V 7 3', '9 7', 'A H V 8 4', 'H 7 5 2', '3N']
].forEach(function (t) {
  const r = E.jacoby1N(H(t[1], t[2], t[3], t[4]));
  eq('stayman ' + t[0], r && r.bid, t[5]);
});
eq('openaar antwoordt Stayman met 4 harten en 4 schoppen', E.openerAnswer('2C', H('A H 6 5', 'V 9 4 3', 'A 8', 'H 7 5')).bid, '2H');
eq('openaar antwoordt Stayman met alleen schoppen', E.openerAnswer('2C', H('A H 6 5', 'V 9 4', 'A 8 3', 'H 7 5')).bid, '2S');
eq('openaar zonder hoge vierkaart', E.openerAnswer('2C', H('A H 6', 'V 9 4', 'A 8 3 2', 'H 7 5')).bid, '2D');
eq('transfer accepteren harten', E.openerAnswer('2D', H('A H 6', 'V 9 4', 'A 8 3 2', 'H 7 5')).bid, '2H');

// Spelen
const sl = E.topTricks(H('A H V', '7 6', 'A 5 4', '8 7 6 2'), H('5 4 3', 'A H 9 5', 'H 6', 'A H V 5'));
eq('snelle slagen schoppen 3', sl.per.S, 3);
eq('snelle slagen harten 2', sl.per.H, 2);
eq('snelle slagen ruiten 2', sl.per.D, 2);
eq('snelle slagen klaveren 3', sl.per.C, 3);
eq('verliezers AHV 7 6', E.losersIn(['A', 'H', 'V', '7', '6']), 0);
eq('verliezers doubleton heer', E.losersIn(['H', '5']), 1);
eq('verliezers singleton aas', E.losersIn(['A']), 0);
eq('verliezers 9 8 7', E.losersIn(['9', '8', '7']), 3);
const lead1 = E.leadFor(H('H V B 4 3', 'A 7 3', '8 6 2', '9 5 2'));
eq('uitkomst rij HVB', lead1.suit + lead1.card, 'SH');
const lead2 = E.leadFor(H('3 2', '8 6', 'A V 9 7 5 3', 'H 5 4'));
eq('uitkomst vierde van boven', lead2.suit + lead2.card, 'D7');

// Generatoren: geldig bod, goede uitkomst, check klopt
function sufficient(auction, bid) {
  const val = (b) => (+b[0]) * 5 + 'CDHSN'.indexOf(b[1]);
  let last = null;
  (auction || []).forEach(function (a) { if (/^[1-7]/.test(a.bid)) last = a.bid; });
  if (!last || !/^[1-7]/.test(bid)) return true;
  return val(bid) > val(last);
}
const kinds = Object.keys(E.gens);
kinds.forEach(function (k) {
  for (let i = 0; i < 400; i++) {
    const it = E.genItem(k), e = it.exp, ui = it.ui || 'bid';
    eq(k + ' uitleg', !!e.why || !!e.rule, true);
    eq(k + ' geen streepjes', /[–—]/.test(JSON.stringify(it)), false);
    let good = { hon: e.honneurs, bonus: e.bonus }, bad;
    if (ui === 'bid') {
      eq(k + ' geldig bod', /^(P|X|XX|[1-7][CDHSN])$/.test(e.bid), true);
      eq(k + ' bod voldoende', sufficient(it.auction, e.bid), true);
      if (it.hand) eq(k + ' 13 kaarten', ['S', 'H', 'D', 'C'].reduce((a, s) => a + it.hand[s].length, 0), 13);
      good.bid = e.bid; bad = { hon: e.honneurs, bonus: e.bonus, bid: e.bid === '7N' ? 'P' : '7N' };
    } else if (ui === 'getal') { good.num = e.answer; bad = { num: e.answer + 1 }; }
    else if (ui === 'keuze') { good.choice = e.answer; bad = { choice: e.options.find(o => o.id !== e.answer).id }; }
    else if (ui === 'uitkomst') { good.lsuit = e.suit; good.lcard = e.card; bad = { lsuit: e.suit, lcard: e.card === '2' ? '3' : '2' }; }
    if (it.showFit) { good.fit = e.fit; }
    if (e.honneurs !== undefined && !e.noCount) eq(k + ' som', e.honneurs + e.bonus, e.total);
    let c = E.check(it, good);
    eq(k + ' goed antwoord', c.telOk && c.bidOk && c.fitOk, true);
    if (bad) { if (it.showFit) bad.fit = e.fit; c = E.check(it, bad); eq(k + ' fout antwoord', c.bidOk, false); }
  }
});

console.log(n + ' controles, ' + fout + ' fouten');
process.exit(fout ? 1 : 0);
