/* Draai met: node bridgeles/test/engine.test.js
   Handen en antwoorden komen uit de les (alle uitkomsten zijn in het gesprek gecontroleerd). */
const E = require('../js/engine.js');
const H = E.parseHand;
let fout = 0, n = 0;
function eq(naam, got, exp) {
  n++;
  if (got !== exp) { fout++; console.log('FOUT ' + naam + ': kreeg ' + got + ', verwacht ' + exp); }
}

// Openen: [naam, S, H, D, C, bod, totaal]
[
  ['ronde1 h1', 'H V 7', 'A 8 4', 'H B 6 3', 'V 5 2', '1N', 15],
  ['ronde1 h2', 'A 9 5', 'H V 8 6 4', 'V 7 2', '8 3', '1H', 12],
  ['ronde1 h3', 'H B 6', 'V 9 5', 'A 8 4 2', 'B 7 3', 'P', 11],
  ['ronde1 h4', 'A 7', 'H 6 3', 'A V 8 5', '9 7 4 2', '1C', 13],
  ['ronde1 h5', 'H V 9 5 2', '6', 'A B 8 7 4', 'V 3', '1S', 14],
  ['ronde1 h6', 'A V 6 3', 'H B 7 5', 'A 9 2', '8 4', '1C', 14],
  ['F', 'A 6', 'V 4', 'H B 8 5 2', 'A 9 7 4', '1D', 15],
  ['G', 'A V 6', '8 2', 'H B 9 4 3 2', 'A 5', '1D', 16],
  ['H', '9 4', 'A H V 6 2', 'B 7 5 3 2', '8', '1H', 12],
  ['M', 'A V 9 7 5 3', 'H 4', 'A 8 2', '6 3', '1S', 15],
  ['toets 7', 'A 7 4', 'H 3', 'A V 8 6 2', '9 5 4', '1D', 14],
  ['toets 10', 'A H 5', '8', 'A V 7 4', 'B 9 6 3 2', '1C', 15],
  ['toets2 4', 'V 6', 'A 5', 'H V 9 7 4 2', 'H 8 3', '1D', 16],
  ['toets2 7', 'A B 5', 'H V 7', 'A 8 6', 'H V 4 3', '1C', 19]
].forEach(function (t) {
  const r = E.opening(H(t[1], t[2], t[3], t[4]));
  eq(t[0] + ' bod', r.bid, t[5]);
  eq(t[0] + ' totaal', r.total, t[6]);
});

// Antwoorden: [naam, blok, opening, S, H, D, C, bod, totaal]
[
  ['A1', 'A', '1H', 'A 8 4', 'V 7 5 2', '6 3', 'B 9 8 4', '2H', 8],
  ['A15', 'A', '1H', 'V 8 6 3', 'H 7 4', 'A 5 2', '9 6 3', '2H', 9],
  ['A16', 'A', '1H', 'A H 7 5', '6', 'A B 8 4', 'V 9 7 2', '1S', 14],
  ['A20', 'A', '1H', 'B 8 5 3', 'H V 6 2', '9', 'A 7 4 3', '4H', 12],
  ['A21', 'A', '1H', 'A 5', '8 6', 'A V 9 7 4', 'H 8 5 2', '2D', 14],
  ['A23', 'A', '1H', 'H 8 4', '6 3', 'A 7 2', 'A V 9 5 3', '2C', 14],
  ['A24', 'A', '1H', 'A 6', 'H B 4', '9 7 5 3', 'V 8 6 2', '3H', 11],
  ['A25', 'A', '1S', '8 4', 'A H 7 5 2', 'V 6 3', 'B 9 4', '2H', 11],
  ['A2', 'A', '1S', 'H 9 4', '7', 'A V 8 6 3', 'B 7 5 2', '4S', 12],
  ['A19', 'A', '1H', 'V 7 5', 'B 4', 'H 9 6 3', 'B 8 5 2', '1N', 7],
  ['B1', 'B', '1C', 'H 8 5 3', 'A 9 7 2', 'V 4', '8 6 3', '1H', 9],
  ['B2', 'B', '1D', 'B 7 4', 'A 8 3', 'H 9 6 5', '7 4 2', '2D', 8],
  ['B3', 'B', '1C', 'H V 5', 'B 8 4', 'A 7 6 2', '9 5 3', '1D', 10],
  ['B4', 'B', '1D', 'A 7 3', 'H B 5', 'V 8 2', 'B 9 6 4', '2N', 11],
  ['B5', 'B', '1C', 'A V 8 6 2', 'H 9 7 5 4', '6', '8 3', '1S', 11],
  ['B6', 'B', '1C', '9 6 4', 'A 5', 'B 7 3', 'H 8 6 4 2', '2C', 9],
  ['T', 'B', '1C', 'H B 8 4', 'V 7 3', '9 5 2', 'A 6 4', '1S', 10],
  ['U', 'B', '1D', 'A V 7 5', 'H 9 6 2', '8 4', 'B 5 3', '1H', 10],
  ['W', 'B', '1C', 'H 7 4', 'A V 3', 'B 8 5', 'H 9 6 2', '3N', 13],
  ['Z', 'B', '1C', 'V 7 2', 'H 8 5', 'A 6 3', 'B 9 8 4', '2N', 10],
  ['C1', 'C', '1N', 'H 8 4', 'A 7 3', 'B 9 6 2', '8 5 3', '2N', 8],
  ['C2', 'C', '1N', '9 4', 'V 8 7 5 3 2', 'B 6', '7 5 4', '2H', 5],
  ['C3', 'C', '1N', 'A V 5', 'H 6 4', 'B 8 3 2', '9 7 5', '3N', 10],
  ['C4', 'C', '1N', 'H V 9 6 4', 'A 8', '7 5 3', 'B 6 2', '3S', 11],
  ['C5', 'C', '1N', '7 3', 'A H B 8 6 4', 'V 5 2', '9 4', '4H', 12],
  ['C6', 'C', '1N', 'V 6 3', 'B 9 4', 'V 7 5', 'B 8 6 2', 'P', 6]
].forEach(function (t) {
  const r = E.respond(t[1], t[2], H(t[3], t[4], t[5], t[6]));
  eq(t[0] + ' bod', r.bid, t[7]);
  eq(t[0] + ' totaal', r.total, t[8]);
});

// Generator: alle handen krijgen een uitkomst en een controle die klopt
['waarderen', 'openen', 'antwoord-a', 'antwoord-b', 'antwoord-c', 'antwoord-mix'].forEach(function (k) {
  for (let i = 0; i < 500; i++) {
    const it = E.genItem(k);
    const ans = { hon: it.exp.honneurs, bonus: it.exp.bonus, bid: it.exp.bid, balanced: it.exp.balanced };
    if (it.showFit) ans.fit = it.exp.fit;
    const c = E.check(it, ans);
    eq(k + ' controle', c.telOk && c.bidOk && c.fitOk, true);
    eq(k + ' kaarten', ['S', 'H', 'D', 'C'].reduce((a, s) => a + it.hand[s].length, 0), 13);
  }
});

console.log(n + ' controles, ' + fout + ' fouten');
process.exit(fout ? 1 : 0);
