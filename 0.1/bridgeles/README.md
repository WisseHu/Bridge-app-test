# Bridgeles

Oefenomgeving voor het leren bieden. Los van het Opleidingendashboard en alleen voor persoonlijk gebruik.

Systeem: vijfkaart hoog, 1SA is 15 t/m 17. Conventies: alleen Stayman en Jacoby.

## Gebruiken

Open `bridgeles/index.html` in een browser. Er is geen installatie of build nodig.

## Wat zit erin

- **Overzicht:** tien stappen met status en score: hand waarderen, openen, eerste antwoord, herbieding openaar, tweede bod antwoorder, Stayman en Jacoby, slem, competitief bieden, spelen van de hand, theorie en kansen.
- **Oefenen:** willekeurige hand, honneurs en bonuspunten met plus en min, bod kiezen met knoppen (niveau, kleur, Pas, X, XX). Enter controleert, daarna Enter voor de volgende hand.
- **Eindtoets:** 10 handen zonder uitleg. Geslaagd bij alle antwoorden goed en hoogstens 1 telfout. Bij stap 9 en 10 mag 1 antwoord fout zijn.
- **Spiekbrief:** per stap, afdrukbaar. Niet bedoeld voor de eindtoets.
- **Scores:** percentage goed per dag en aandachtspunten per onderdeel.
- **Back-up:** voortgang downloaden en weer inlezen.

## Opbouw

- `js/engine.js`: waarderen, openen, eerste antwoord en de handengenerator. Draait in de browser en in Node.
- `js/engine2.js`: stap 4 t/m 8 (herbieden, tweede bod, Stayman en Jacoby, slem, competitief bieden).
- `js/engine3.js`: stap 9 en 10 (slagen en verliezers tellen, uitkomst, kansenvragen).
- `js/data.js`: stappen, oefenvormen en spiekbrief.
- `js/app.js`: schermen en opslag.
- `test/engine.test.js` en `test/engine2.test.js`: controleren de regels tegen handen uit de les en de geldigheid van elk gegenereerd bod. Draai met `node bridgeles/test/engine.test.js` en `node bridgeles/test/engine2.test.js`.

## Gedeelde instellingen

Bewerk `js/instellingen.js` voor vaste waarden die Bridgeles op meerdere plekken gebruikt. Het bestand wordt ingelezen door de oefeningen, het lesplatform en het uitlegbord en werkt ook in de Node-tests.

- `labels.boardName` bepaalt de naam van het uitlegbord op het dashboard en op de bordpagina.
- `cards` bevat kaartkleuren, rangorde, symbolen en honneurpunten.
- `seats` bevat de zitplaatsen, met de klok mee vanaf Noord. Gebruik de bestaande technische ID’s.
- `lesson` bevat het aantal dia’s en de titels voor de inhoudsopgave. Het aantal hoort overeen te komen met de aanwezige dia-afbeeldingen.
- `exampleDeal` bevat vier handen in dezelfde volgorde als `seats`. Een kaart begint met `S`, `H`, `D` of `C`, gevolgd door de waarde, bijvoorbeeld `S10` of `HV`.
- `storage` bevat de bestaande opslagsleutels. Laat die gelijk om eerder opgeslagen voortgang te kunnen blijven lezen.

Vernieuw de pagina na een wijziging. Spelvoortgang blijft in de bestaande browseropslag. Een verdeling die je tijdens het spelen maakt, wordt niet naar dit bestand geschreven.

## Een stap toevoegen

1. Zet de regels van de stap in een engine bestand en registreer een generator in `BL.gens['naam']`. Een opgave heeft `ui` (`bid`, `getal`, `keuze` of `uitkomst`) en `exp` met het goede antwoord en de uitleg `why`.
2. Voeg de stap toe aan `STAPPEN`, `TITELS` en `TOETSEN` in `data.js`.
3. Voeg testhandjes met het juiste antwoord toe aan een testbestand.

## Let op

- De voortgang staat in de browser (localStorage) en is per apparaat. Maak regelmatig een back-up.
- Het lettertype Lexend Deca wordt van Google Fonts geladen.
- Zet deze repository en pagina niet publiek.

- De regels van stap 4 t/m 10 zijn een vereenvoudigd systeem voor beginners. Stap 4 is in de les behandeld. De regels voor stap 5 (deel), 6, 7, 8, 9 en 10 zijn nog niet met je docent doorgenomen: controleer ze voordat je ze als vaststaand overneemt.
