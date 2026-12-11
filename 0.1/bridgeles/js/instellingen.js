/* Vaste Bridgeles-instellingen voor browser en Node. */
(function (root) {
  'use strict';

  const settings = {
    labels: {
      boardName: 'Uitlegbord',
    },
    cards: {
      SUITS: ['S', 'H', 'D', 'C'],
      SYM: { S: '♠\uFE0E', H: '♥\uFE0E', D: '♦\uFE0E', C: '♣\uFE0E', N: 'SA' },
      NAME: { S: 'schoppen', H: 'harten', D: 'ruiten', C: 'klaveren' },
      LOW_TO_HIGH: ['C', 'D', 'H', 'S'],
      RANKS: ['A', 'H', 'V', 'B', '10', '9', '8', '7', '6', '5', '4', '3', '2'],
      HCPV: { A: 4, H: 3, V: 2, B: 1 },
    },
    seats: [
      { id: 'north', name: 'Noord' },
      { id: 'east', name: 'Oost' },
      { id: 'south', name: 'Zuid' },
      { id: 'west', name: 'West' },
    ],
    lesson: {
      slideCount: 57,
      slideTitles: {
        1: 'De regels',
        2: 'De kaarten',
        3: 'Rangorde',
        4: 'Honneurs',
        5: 'Schudden en geven',
        6: 'Aan de bridgetafel',
        7: 'De spelers',
        8: 'Slagen maken',
        11: 'Zelf aan de slag 1.1',
        13: 'Samenwerken',
        14: 'Zelf aan de slag 1.2',
        16: 'Troef',
        20: 'Troeftrekken',
        23: 'Slagen bijhouden',
        24: 'Zelf aan de slag 1.3',
        25: 'Bieden',
        28: 'De biedtaal',
        33: 'Het biedverloop',
        37: 'Bidding box',
        38: 'Tafelopdrachten',
        43: 'De dummy',
        45: 'Leider en dummy',
        47: 'Zelf aan de slag 1.4',
        48: 'Oefenen op internet',
        56: 'Extra',
        57: 'Huiswerk',
      },
    },
    exampleDeal: [
      'S8 DB C8 SV D3 D10 SH S6 C2 CA S4 H6 H7',
      'HH HA C3 C5 HB H8 SA HV S2 DH CV H10 DV',
      'H4 H2 C7 C10 S10 D4 D2 D8 S9 SB CB H9 S3',
      'D5 D7 H5 C6 DA C4 D9 D6 S7 CH S5 C9 H3',
    ],
    storage: {
      exercises: 'bridgeles.v1',
      platformPrefix: 'bridge.platform.v002.',
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = settings;
  else root.BRIDGELES_SETTINGS = settings;
})(typeof window !== 'undefined' ? window : this);
