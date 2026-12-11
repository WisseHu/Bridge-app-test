/* Vaste inhoud van Bridgeles: stappen, oefenvormen en spiekbrief.
   Een nieuwe stap toevoegen: zet hem in STAPPEN en geef hem een oefenvorm in app.js. */
window.BLDATA = {
  STAPPEN: [
    { id: 1, titel: 'Hand waarderen', tekst: 'Honneurs, lengtepunten en verdeling', oefen: [['waarderen', 'Hand waarderen']], toets: 'toets-1' },
    { id: 2, titel: 'Openen', tekst: 'Pas, 1SA, vijfkaart hoog of een lage kleur', oefen: [['openen', 'Openen']], toets: 'toets-2' },
    { id: 3, titel: 'Eerste antwoord', tekst: 'Na 1♥ of 1♠, na 1♣ of 1♦ en na 1SA',
      oefen: [['antwoord-a', 'Na 1♥ of 1♠'], ['antwoord-b', 'Na 1♣ of 1♦'], ['antwoord-c', 'Na 1SA'], ['antwoord-mix', 'Gemixt']], toets: 'toets-3' },
    { id: 4, titel: 'Herbieding openaar', tekst: 'Na steun, na een nieuwe kleur en na SA',
      oefen: [['herbieden-steun', 'Na steun'], ['herbieden-nieuw', 'Na een nieuwe kleur'], ['herbieden-sa', 'Na SA'], ['herbieden-mix', 'Gemixt']], toets: 'toets-4' },
    { id: 5, titel: 'Tweede bod antwoorder', tekst: 'Stoppen, uitnodigen of manche',
      oefen: [['tweede-steun', 'Na steun van partner'], ['tweede-uitnodiging', 'Na een uitnodiging'], ['tweede-herhaal', 'Na herhaalde kleur'], ['tweede-sa', 'Na SA van partner'], ['tweede-nieuw', 'Na nieuwe kleur'], ['tweede-mix', 'Gemixt']], toets: 'toets-5' },
    { id: 6, titel: 'Stayman en Jacoby', tekst: 'Naar een hoge kleur zoeken na 1SA',
      oefen: [['stayman-1', 'Jouw eerste bod na 1SA'], ['stayman-2', 'Antwoorden als openaar'], ['stayman-3', 'Jouw tweede bod'], ['stayman-mix', 'Gemixt']], toets: 'toets-6' },
    { id: 7, titel: 'Slem', tekst: 'Slempunten en Blackwood',
      oefen: [['slem-1', 'Slempunten tellen'], ['slem-2', 'Antwoorden op 4SA'], ['slem-3', 'Slem of stoppen'], ['slem-mix', 'Gemixt']], toets: 'toets-7' },
    { id: 8, titel: 'Competitief bieden', tekst: 'Volgbod, doublet en bieden na een tussenbod',
      oefen: [['competitief-vol', 'Na een opening van de tegenpartij'], ['competitief-steun', 'Partner opent, tegenpartij biedt'], ['competitief-mix', 'Gemixt']], toets: 'toets-8' },
    { id: 9, titel: 'Spelen van de hand', tekst: 'Snelle slagen, verliezers en de uitkomst',
      oefen: [['slagen-sa', 'Slagen tellen in SA'], ['verliezers', 'Verliezers tellen'], ['uitkomst', 'Uitkomst tegen 3SA'], ['spelen-mix', 'Gemixt']], toets: 'toets-9' },
    { id: 10, titel: 'Theorie en kansen', tekst: 'Verdelingen, kansen en vuistregels',
      oefen: [['kansen', 'Vragen over kansen']], toets: 'toets-10' }
  ],

  TITELS: {
    'waarderen': 'Hand waarderen', 'openen': 'Openen',
    'antwoord-a': 'Antwoorden na 1♥ of 1♠', 'antwoord-b': 'Antwoorden na 1♣ of 1♦',
    'antwoord-c': 'Antwoorden na 1SA', 'antwoord-mix': 'Eerste antwoord gemixt',
    'herbieden-steun': 'Herbieden na steun', 'herbieden-nieuw': 'Herbieden na een nieuwe kleur', 'herbieden-sa': 'Herbieden na SA', 'herbieden-mix': 'Herbieden gemixt',
    'tweede-steun': 'Tweede bod na steun', 'tweede-uitnodiging': 'Tweede bod na een uitnodiging', 'tweede-herhaal': 'Tweede bod na herhaalde kleur',
    'tweede-sa': 'Tweede bod na SA', 'tweede-nieuw': 'Tweede bod na een nieuwe kleur', 'tweede-mix': 'Tweede bod gemixt',
    'stayman-1': 'Stayman en Jacoby: jouw eerste bod', 'stayman-2': 'Stayman en Jacoby: antwoorden als openaar', 'stayman-3': 'Stayman en Jacoby: jouw tweede bod', 'stayman-mix': 'Stayman en Jacoby gemixt',
    'slem-1': 'Slempunten tellen', 'slem-2': 'Blackwood: antwoorden', 'slem-3': 'Blackwood: slem of stoppen', 'slem-mix': 'Slem gemixt',
    'competitief-vol': 'Bieden na een opening van de tegenpartij', 'competitief-steun': 'Steunen na een tussenbod', 'competitief-mix': 'Competitief bieden gemixt',
    'slagen-sa': 'Slagen tellen in SA', 'verliezers': 'Verliezers tellen', 'uitkomst': 'Uitkomst tegen 3SA', 'spelen-mix': 'Spelen van de hand gemixt',
    'kansen': 'Theorie en kansen'
  },

  TOETSEN: {
    'toets-1': { stap: 1, titel: 'Eindtoets stap 1: hand waarderen', samenstelling: ['waarderen'] },
    'toets-2': { stap: 2, titel: 'Eindtoets stap 2: openen', samenstelling: ['openen'] },
    'toets-3': { stap: 3, titel: 'Eindtoets stap 3: eerste antwoord', samenstelling: ['antwoord-a', 'antwoord-b', 'antwoord-c'] },
    'toets-4': { stap: 4, titel: 'Eindtoets stap 4: herbieding openaar', samenstelling: ['herbieden-steun', 'herbieden-nieuw', 'herbieden-sa'] },
    'toets-5': { stap: 5, titel: 'Eindtoets stap 5: tweede bod antwoorder', samenstelling: ['tweede-steun', 'tweede-uitnodiging', 'tweede-herhaal', 'tweede-sa', 'tweede-nieuw'] },
    'toets-6': { stap: 6, titel: 'Eindtoets stap 6: Stayman en Jacoby', samenstelling: ['stayman-1', 'stayman-2', 'stayman-3'] },
    'toets-7': { stap: 7, titel: 'Eindtoets stap 7: slem', samenstelling: ['slem-1', 'slem-2', 'slem-3'] },
    'toets-8': { stap: 8, titel: 'Eindtoets stap 8: competitief bieden', samenstelling: ['competitief-vol', 'competitief-steun'] },
    'toets-9': { stap: 9, titel: 'Eindtoets stap 9: spelen van de hand', samenstelling: ['slagen-sa', 'verliezers', 'uitkomst'] },
    'toets-10': { stap: 10, titel: 'Eindtoets stap 10: theorie en kansen', samenstelling: ['kansen'] }
  },

  SPIEK: [
    {
      titel: '1. Hand waarderen',
      html:
        '<div class="grid3">' +
        '<div><h4>Honneurs</h4><table><tr><td>Aas</td><td>4</td></tr><tr><td>Heer</td><td>3</td></tr><tr><td>Vrouw</td><td>2</td></tr><tr><td>Boer</td><td>1</td></tr></table></div>' +
        '<div><h4>Lengtepunten</h4><table><tr><td>5 kaarten</td><td>+1</td></tr><tr><td>6 kaarten</td><td>+2</td></tr><tr><td>7 kaarten</td><td>+3</td></tr></table><p class="klein">Aantal kaarten min 4, per kleur. Zonder fit.</p></div>' +
        '<div><h4>Korte kleuren</h4><table><tr><td>Doubleton</td><td>+1</td></tr><tr><td>Singleton</td><td>+2</td></tr><tr><td>Renonce</td><td>+3</td></tr></table><p class="klein">Alleen met een fit, in de kleuren buiten troef.</p></div>' +
        '</div>' +
        '<p><b>25</b> punten samen: manche. <b>8</b> kaarten samen: fit. <b>33</b> punten samen: klein slem.</p>' +
        '<p>SA verdeling: 4333, 4432 of 5332.</p>'
    },
    {
      titel: '2. Openen',
      html:
        '<table class="vol"><tr><th>Hand</th><th>Bod</th></tr>' +
        '<tr><td>0 t/m 11 punten</td><td>Pas</td></tr>' +
        '<tr><td>15 t/m 17 en SA verdeling</td><td>1SA</td></tr>' +
        '<tr><td>Vijfkaart of langer in ♥ of ♠</td><td>1♥ of 1♠</td></tr>' +
        '<tr><td>Alle andere handen vanaf 12</td><td>1♣ of 1♦</td></tr></table>' +
        '<p class="klein">Van boven naar beneden, stop bij de eerste die past. Twee vijfkaarten: de hoogste. Twee lage vierkaarten: de laagste.</p>' +
        '<table class="vol"><tr><th>Opening</th><th>Punten</th><th>Minimaal</th></tr>' +
        '<tr><td>1♥ / 1♠</td><td>12 t/m 19</td><td>5 kaarten</td></tr>' +
        '<tr><td>1♦</td><td>12 t/m 19</td><td>4 kaarten</td></tr>' +
        '<tr><td>1♣</td><td>12 t/m 19</td><td>2 kaarten (alleen bij 4♠ 4♥ 3♦ 2♣)</td></tr></table>'
    },
    {
      titel: '3A. Antwoorden na 1♥ of 1♠',
      html:
        '<p><b>Eerste vraag:</b> heb ik 3+ in partners kleur? Volgorde: harten, schoppen, dan de rest.</p>' +
        '<table class="vol"><tr><th>Fit: tel korte kleuren</th><th>Bod</th></tr>' +
        '<tr><td>0 t/m 5</td><td>Pas</td></tr><tr><td>6 t/m 9</td><td>op 2</td></tr><tr><td>10 of 11</td><td>op 3</td></tr><tr><td>12+</td><td>op 4</td></tr></table>' +
        '<table class="vol"><tr><th>Geen fit: tel lengte, eerste die past</th><th>Bod</th></tr>' +
        '<tr><td>0 t/m 5</td><td>Pas</td></tr><tr><td>Na 1♥ met 4+ schoppen (vanaf 6)</td><td>1♠</td></tr>' +
        '<tr><td>6 t/m 9</td><td>1SA</td></tr><tr><td>10+</td><td>nieuwe kleur op 2, de langste</td></tr></table>'
    },
    {
      titel: '3B. Antwoorden na 1♣ of 1♦',
      html:
        '<ol><li><b>0 t/m 5:</b> pas</li>' +
        '<li><b>4+ in ♥ of ♠:</b> bied die op 1. Twee vierkaarten: 1♥. Twee vijfkaarten: 1♠. Anders de langste.</li>' +
        '<li><b>Na 1♣ met 4+ ♦:</b> 1♦</li>' +
        '<li><b>Steun</b> (♦ met 4, ♣ met 5, tel korte kleuren): 6 t/m 9 op 2, 10 of 11 op 3</li>' +
        '<li><b>SA:</b> 6 t/m 9 1SA, 10 of 11 2SA, 12+ 3SA</li></ol>' +
        '<p class="klein">Uitzondering: na 1♦ met 10+ en vijf klaveren: 2♣.</p>'
    },
    {
      titel: '3C. Antwoorden na 1SA',
      html:
        '<table class="vol"><tr><th>Punten</th><th>Hand</th><th>Bod</th></tr>' +
        '<tr><td>0 t/m 7</td><td>geen vijfkaart ♦ ♥ ♠</td><td>Pas</td></tr>' +
        '<tr><td>0 t/m 7</td><td>wel zo\'n vijfkaart</td><td>2 in die kleur</td></tr>' +
        '<tr><td>8 of 9</td><td>alles</td><td>2SA</td></tr>' +
        '<tr><td>10 t/m 15</td><td>geen vijfkaart hoog</td><td>3SA</td></tr>' +
        '<tr><td>10 t/m 15</td><td>5 hoog</td><td>3♥ / 3♠</td></tr>' +
        '<tr><td>10 t/m 15</td><td>6+ hoog</td><td>4♥ / 4♠</td></tr></table>'
    },
    {
      titel: '4. Herbieding van de openaar',
      html:
        '<p>Tel na een steun met korte kleuren, anders met lengte.</p>' +
        '<table class="vol"><tr><th>Partner steunt je kleur</th><th>Jij</th></tr>' +
        '<tr><td>Steun op 2</td><td>12 t/m 15 pas, 16 t/m 18 op 3, 19+ manche</td></tr>' +
        '<tr><td>Steun op 3</td><td>12 of 13 pas, 14+ manche</td></tr></table>' +
        '<table class="vol"><tr><th>Partner biedt een nieuwe kleur op 1</th><th>Bod</th></tr>' +
        '<tr><td>Je hebt 4 in zijn hoge kleur</td><td>12 t/m 14 op 2, 15 t/m 17 op 3, 18+ op 4</td></tr>' +
        '<tr><td>Nieuwe vierkaart die op 1 kan</td><td>Die kleur op 1</td></tr>' +
        '<tr><td>Zeskaart eigen kleur</td><td>12 t/m 14 op 2, 15 t/m 17 op 3</td></tr>' +
        '<tr><td>SA verdeling</td><td>12 t/m 14: 1SA, 18 of 19: 2SA</td></tr>' +
        '<tr><td>Lagere vierkaart</td><td>Die kleur op 2</td></tr>' +
        '<tr><td>Vijfkaart eigen kleur</td><td>Herhaal op 2</td></tr></table>' +
        '<table class="vol"><tr><th>Partner antwoordt 1SA (6 t/m 9)</th><th>Bod</th></tr>' +
        '<tr><td>SA verdeling 12 t/m 14</td><td>Pas</td></tr><tr><td>SA verdeling 18 / 19</td><td>2SA / 3SA</td></tr>' +
        '<tr><td>Zeskaart</td><td>12 t/m 14 op 2, 15 t/m 17 op 3</td></tr><tr><td>Lagere vierkaart</td><td>Op 2</td></tr></table>'
    },
    {
      titel: '5. Tweede bod van de antwoorder',
      html:
        '<table class="vol"><tr><th>Partner steunt jouw kleur</th><th>Jij</th></tr>' +
        '<tr><td>Steun op 2</td><td>6 t/m 10 pas, 11 of 12 op 3, 13+ manche</td></tr>' +
        '<tr><td>Steun op 3 (15 t/m 17)</td><td>6 t/m 8 pas, 9+ manche</td></tr></table>' +
        '<table class="vol"><tr><th>Partner nodigt uit (3 na jouw steun op 2)</th><th>Jij</th></tr>' +
        '<tr><td>6 of 7 (minimaal)</td><td>Pas</td></tr><tr><td>8 of 9 (maximaal)</td><td>Manche</td></tr></table>' +
        '<table class="vol"><tr><th>Partner herhaalt zijn kleur of biedt SA</th><th>Jij</th></tr>' +
        '<tr><td>Fit: 2+ in zijn kleur</td><td>Tel korte kleuren: 6 t/m 10 pas, 11 of 12 op 3, 13+ manche</td></tr>' +
        '<tr><td>Geen fit, na 2 in zijn kleur</td><td>6 t/m 10 pas, 11 of 12 2SA, 13+ 3SA</td></tr>' +
        '<tr><td>Na 1SA (12 t/m 14)</td><td>6 t/m 10 pas, 11 of 12 2SA, 13+ 3SA</td></tr>' +
        '<tr><td>Na 2SA (18 of 19)</td><td>6 pas, 7+ 3SA</td></tr></table>' +
        '<table class="vol"><tr><th>Partner biedt een nieuwe kleur</th><th>Jij</th></tr>' +
        '<tr><td>Fit (4+): tel korte kleuren</td><td>6 t/m 9 op 2, 10 of 11 op 3, 12+ op 4</td></tr>' +
        '<tr><td>Geen fit: tel lengte</td><td>6 t/m 9 1SA, 10 of 11 2SA, 12+ 3SA</td></tr></table>'
    },
    {
      titel: '6. Stayman en Jacoby (na 1SA)',
      html:
        '<table class="vol"><tr><th>Jij hebt</th><th>Bod</th></tr>' +
        '<tr><td>Vijfkaart ♥ (geen 5♠)</td><td>2♦, partner biedt 2♥</td></tr>' +
        '<tr><td>Vijfkaart ♠ (geen 5♥)</td><td>2♥, partner biedt 2♠</td></tr>' +
        '<tr><td>8+ en een vierkaart hoog, geen vijfkaart</td><td>2♣ (Stayman)</td></tr>' +
        '<tr><td>Zonder hoge kleur</td><td>8 of 9: 2SA, 10+: 3SA</td></tr></table>' +
        '<p><b>Openaar na 2♣:</b> 4+ harten: 2♥. Anders 4+ schoppen: 2♠. Anders 2♦. Na een transfer bied je altijd de kleur die partner vraagt.</p>' +
        '<table class="vol"><tr><th>Jouw tweede bod</th><th>Bod</th></tr>' +
        '<tr><td>Zwak met vijfkaart (tot 7)</td><td>Pas</td></tr>' +
        '<tr><td>Vijfkaart met 8 of 9</td><td>2SA</td></tr>' +
        '<tr><td>Vijfkaart met 10+</td><td>3SA</td></tr>' +
        '<tr><td>Zeskaart met 8 of 9 / met 10+</td><td>3 in de kleur / 4 in de kleur</td></tr>' +
        '<tr><td>Na Stayman: fit gevonden</td><td>8 of 9 op 3, 10+ op 4</td></tr>' +
        '<tr><td>Na Stayman: geen fit</td><td>8 of 9: 2SA, 10+: 3SA</td></tr></table>'
    },
    {
      titel: '7. Slem',
      html:
        '<table class="vol"><tr><th>Samen</th><th>Doel</th></tr>' +
        '<tr><td>25 t/m 32</td><td>Manche</td></tr><tr><td>33 t/m 36</td><td>Klein slem onderzoeken (12 slagen)</td></tr>' +
        '<tr><td>37+</td><td>Groot slem onderzoeken (13 slagen)</td></tr></table>' +
        '<p class="klein">Na 1SA heeft partner minstens 15: tel jouw punten en tel er 15 bij op.</p>' +
        '<table class="vol"><tr><th>Blackwood (4SA)</th><th>Antwoord</th></tr>' +
        '<tr><td>0 of 4 azen</td><td>5♣</td></tr><tr><td>1 aas</td><td>5♦</td></tr><tr><td>2 azen</td><td>5♥</td></tr><tr><td>3 azen</td><td>5♠</td></tr></table>' +
        '<p>Mist er een aas, stop dan op niveau 5 in de troefkleur. Zijn alle vier de azen aanwezig, dan bied je klein slem.</p>'
    },
    {
      titel: '8. Competitief bieden',
      html:
        '<table class="vol"><tr><th>Tegenstander opent, jij hebt</th><th>Bod</th></tr>' +
        '<tr><td>15 t/m 17, SA verdeling, een stop in zijn kleur</td><td>1SA</td></tr>' +
        '<tr><td>12+, hooguit 2 in zijn kleur, 3+ in elke andere</td><td>Doublet</td></tr>' +
        '<tr><td>Goede vijfkaart (3+ honneurpunten), bod op 1</td><td>Vanaf 8 punten</td></tr>' +
        '<tr><td>Goede vijfkaart, bod op 2</td><td>Vanaf 11 punten</td></tr>' +
        '<tr><td>Niets van dit alles</td><td>Pas</td></tr></table>' +
        '<table class="vol"><tr><th>Partner opent, tegenstander biedt</th><th>Jij</th></tr>' +
        '<tr><td>Fit: tel korte kleuren</td><td>6 t/m 9 op 2, 10 of 11 op 3, 12+ op 4</td></tr>' +
        '<tr><td>Geen fit en weinig punten</td><td>Pas</td></tr></table>'
    },
    {
      titel: '9. Spelen van de hand',
      html:
        '<table class="vol"><tr><th>Eerste stap</th><th>Hoe</th></tr>' +
        '<tr><td>SA contract: tel je snelle slagen</td><td>Per kleur de aaneengesloten honneurs vanaf de aas, hooguit zoveel als de langste hand kaarten heeft. Je hebt er 9 nodig voor 3SA.</td></tr>' +
        '<tr><td>Troefcontract: tel je verliezers</td><td>Bovenste drie kaarten per kleur: wat geen aas, heer of vrouw is, is een verliezer. Bij een contract op 4 mag je er 3 verliezen.</td></tr></table>' +
        '<table class="vol"><tr><th>Uitkomst tegen SA</th><th>Kaart</th></tr>' +
        '<tr><td>Rij van drie aaneengesloten kaarten bovenaan</td><td>De bovenste</td></tr>' +
        '<tr><td>Anders</td><td>De vierde van boven uit je langste kleur</td></tr></table>'
    },
    {
      titel: '10. Kansen en vuistregels',
      html:
        '<table class="vol"><tr><th>Ontbrekende kaarten</th><th>Verdeling</th></tr>' +
        '<tr><td>3</td><td>2-1 78%, 3-0 22%</td></tr><tr><td>4</td><td>3-1 50%, 2-2 40%, 4-0 10%</td></tr>' +
        '<tr><td>5</td><td>3-2 68%, 4-1 28%, 5-0 4%</td></tr><tr><td>6</td><td>4-2 48%, 3-3 36%, 5-1 15%, 6-0 1%</td></tr>' +
        '<tr><td>7</td><td>4-3 62%, 5-2 31%, 6-1 7%</td></tr></table>' +
        '<p>Oneven aantal: meestal zo gelijk mogelijk. Even aantal: meestal een stap ongelijker. Een snit slaagt ongeveer 50%. Met samen 8 kaarten snij je meestal, met 9 speel je op het vallen van de vrouw. Het hele spel telt 40 punten.</p>'
    }
  ]
};
