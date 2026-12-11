(() => {
  'use strict';

  const { SUITS, SYM, NAME, RANKS } = window.BL;
  const settings = window.BRIDGELES_SETTINGS;
  document.getElementById('board-title').textContent = settings.labels.boardName;
  document.title = settings.labels.boardName + ' | ' + document.title;
  const seats = settings.seats.map(seat => seat.id);
  const names = settings.seats.map(seat => seat.name);
  const seatNames = new Map(settings.seats.map(seat => [seat.id, seat.name]));
  for (const element of document.querySelectorAll('[data-seat-name]')) {
    element.textContent = seatNames.get(element.dataset.seatName);
  }
  for (const element of document.querySelectorAll('[data-seat-abbr]')) {
    const name = seatNames.get(element.dataset.seatAbbr);
    element.abbr = name;
    element.textContent = name[0];
  }
  const hands = seats.map(seat => document.getElementById(seat));
  const cardAreas = hands.map(hand => hand.querySelector('.hand-cards'));
  const handToggles = hands.map(hand => hand.querySelector('.hand-toggle'));
  const hiddenHands = seats.map(() => false);
  const cardView = document.getElementById('card-view');
  const fanSizeField = document.getElementById('fan-size-field');
  const fanSize = document.getElementById('fan-size');
  const courtRanks = { B: 'J', V: 'Q', H: 'K' };
  let fanView = false;
  const turn = document.getElementById('turn');
  const trickCards = document.getElementById('trick-cards');
  const trickOrder = document.getElementById('trick-order');
  const score = document.getElementById('score');
  const openingLead = document.getElementById('opening-lead');
  const modePrompt = document.getElementById('mode-prompt');
  const playButton = document.getElementById('play-open');
  const playSetup = document.getElementById('play-setup');
  const playLevel = document.getElementById('play-level');
  const playStrain = document.getElementById('play-strain');
  const playDouble = document.getElementById('play-double');
  const playStart = document.getElementById('play-start');
  const undoCard = document.getElementById('undo-card');
  const playHistory = [];
  const replay = document.getElementById('restart');
  const auctionButton = document.getElementById('auction-open');
  const auctionPanel = document.getElementById('auction-panel');
  const auctionRestartPrompt = document.getElementById('auction-restart-prompt');
  const auctionRestart = document.getElementById('auction-restart');
  const auctionBox = document.getElementById('auction-box');
  const auctionActions = document.getElementById('auction-actions');
  const leaderButtons = [...document.querySelectorAll('#board-leaders button')];
  const dealerGroup = document.getElementById('board-dealers');
  const dealerButtons = [...document.querySelectorAll('#board-dealers button')];
  const dealerPrompt = document.getElementById('auction-dealer-prompt');
  const auctionCenter = document.getElementById('auction-center');
  const playTable = document.getElementById('play-table');
  const bridgeBoard = document.getElementById('bridge-board');
  const dealerSummary = document.getElementById('auction-dealer-summary');
  const auctionStatus = document.getElementById('auction-status');
  const auctionHistory = document.getElementById('auction-history');
  const auctionTray = document.getElementById('auction-tray');
  const auctionLevels = document.getElementById('auction-levels');
  const auctionSuits = document.getElementById('auction-strains');
  const auctionApply = document.getElementById('auction-apply');
  const auctionStrains = ['C', 'D', 'H', 'S', ''];
  const auctionBids = Array.from({ length: 7 }, (_, index) =>
    auctionStrains.map(strain => ({ level: index + 1, strain }))
  ).flat();
  let selectedLevel = null;
  let selectedStrain = null;
  let selectedAction = null;
  let lastBidTap = null;
  let dealer = null;
  let fragmentLead = null;
  let fragmentStrain = null;
  let bidding = false;
  let declarer = null;
  let chosenLeader = null;
  let calls = [];
  let highestBid = null;
  let doubling = '';
  let passes = 0;
  let auctionFinished = false;

  const newDealButton = document.getElementById('new-deal');
  const editDealButton = document.getElementById('deal-edit');
  const dealEditor = document.getElementById('deal-editor');
  const boardWorkspace = document.getElementById('board-workspace');
  const dealPositionLabel = document.getElementById('deal-position-label');
  const dealPositionPlaceholder = document.getElementById('deal-position-placeholder');
  const dealDealer = document.getElementById('deal-dealer');
  const dealLeadField = document.getElementById('deal-lead-field');
  const dealLead = document.getElementById('deal-lead');
  const dealStrainField = document.getElementById('deal-strain-field');
  const dealStrain = document.getElementById('deal-strain');
  const dealSize = document.getElementById('deal-size');
  const dealSeats = document.getElementById('deal-seats');
  const dealCards = document.getElementById('deal-cards');
  const dealStatus = document.getElementById('deal-status');
  const applyDeal = document.getElementById('deal-apply');
  const deck = SUITS.flatMap(suit => RANKS.map(rank => ({ suit, rank })));
  const cardKey = card => card.suit + card.rank;
  const assignments = new Map();
  let editingDeal = false;
  let editSeat = 0;

  const fragmentStrainField = document.getElementById('fragment-strain-field');
  const fragmentStrainPicker = document.getElementById('fragment-strain');
  const contractSummary = document.getElementById('contract-summary');

  let deal = settings.exampleDeal.map(hand => hand.split(' ').map(card => ({ suit: card[0], rank: card.slice(1) })));

  let remaining;
  let nextSeat;
  let trick;
  let scores;
  let winner;
  let contract = null;

  function showContract() {
    if (isShortDeal()) {
      const trickCount = deal[0].length;
      contractSummary.textContent = 'Leider: ' + names[declarer] + ' · ' +
        trickCount + (trickCount === 1 ? ' resterende slag' : ' resterende slagen');
      return;
    }
    const strain = contract.strain ? SYM[contract.strain] : 'SA';
    contractSummary.textContent = 'Contract: ' + contract.level + strain + contract.double +
      ' door ' + names[declarer] + ' · ' + (6 + Number(contract.level)) + ' slagen nodig';
  }

  function isShortDeal() {
    return deal[0].length < RANKS.length;
  }

  function start() {
    auctionButton.hidden = isShortDeal();
    if (fragmentStrain !== null) fragmentStrainPicker.value = fragmentStrain;
    setAuctionOpen(false);
    setPlaySetupOpen(false);
    playHistory.length = 0;
    remaining = deal.map(hand => [...hand]);
    trick = [];
    scores = [0, 0];
    winner = null;
    renderDealers();
    setOpeningLead();
  }

  function setOpeningLead() {
    const ready = contract !== null;
    nextSeat = ready ? (fragmentLead ?? (declarer + 1) % seats.length) : null;
    contractSummary.hidden = !ready;
    openingLead.hidden = !ready;
    replay.hidden = !ready;
    if (ready) {
      showContract();
      openingLead.textContent = fragmentLead === null
        ? names[nextSeat] + ' komt uit, links van leider ' + names[declarer] + '.'
        : names[nextSeat] + ' speelt voor in dit fragment.';
    }
    renderModePrompt();
    render();
  }

  function canPlay(card) {
    const lead = trick[0]?.card.suit;
    return winner !== null || !lead || card.suit === lead ||
      !remaining[nextSeat].some(item => item.suit === lead);
  }

  function strength(card, lead) {
    const suitValue = card.suit === contract.strain ? 2 : Number(card.suit === lead);
    return suitValue * RANKS.length + RANKS.length - RANKS.indexOf(card.rank);
  }

  function winningPlay() {
    const lead = trick[0].card.suit;
    return trick.reduce((best, entry) =>
      strength(entry.card, lead) > strength(best.card, lead) ? entry : best
    );
  }

  function play(card, seat) {
    if (!contract || editingDeal || bidding || !auctionPanel.hidden || !playSetup.hidden || seat !== nextSeat || !remaining[seat].includes(card) || !canPlay(card)) return;

    playHistory.push({
      remaining: [...remaining],
      trick: [...trick],
      scores: [...scores],
      nextSeat,
      winner,
    });
    if (winner !== null) {
      trick = [];
      winner = null;
    }
    remaining[seat] = remaining[seat].filter(item => item !== card);
    trick.push({ card, seat });
    renderDealers();
    nextSeat = (seat + 1) % seats.length;

    if (trick.length === seats.length) {
      winner = winningPlay().seat;
      scores[winner % 2]++;
      nextSeat = remaining[winner].length ? winner : null;
    }

    render(seat);
    if (nextSeat === null) turn.focus();
    else focusNextCard();
  }

  function focusNextCard() {
    const nextCard = cardAreas[nextSeat].querySelector('button:not(:disabled)');
    (nextCard ?? handToggles[nextSeat]).focus();
  }

  function makeCardCorner(card, position) {
    const corner = document.createElement('span');
    corner.className = 'card-corner ' + position;
    const rank = document.createElement('span');
    rank.textContent = courtRanks[card.rank] ?? card.rank;
    const suit = document.createElement('span');
    suit.textContent = SYM[card.suit];
    corner.append(rank, suit);
    return corner;
  }

  function makeCardFace(card) {
    const face = document.createElement('span');
    face.className = 'card-face';
    if (card.suit === 'D' || card.suit === 'H') face.classList.add('red');
    const topCorner = makeCardCorner(card, 'card-corner--upper');
    const lowerCorner = makeCardCorner(card, 'card-corner--lower');
    const center = document.createElement('span');
    center.className = 'card-suit';
    center.textContent = SYM[card.suit];
    face.append(topCorner, center, lowerCorner);
    return face;
  }

  function handCard(card, seat, active) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = fanView ? 'board-card fan-card' : 'board-card';
    if (fanView) {
      const face = makeCardFace(card);
      face.setAttribute('aria-hidden', 'true');
      button.append(face);
    } else {
      button.textContent = card.rank;
    }
    button.setAttribute('aria-label', names[seat] + ', ' + NAME[card.suit] + ' ' + card.rank);
    button.disabled = editingDeal || bidding || !active || !canPlay(card);
    button.addEventListener('click', () => play(card, seat));
    return button;
  }

  function renderHand(seat) {
    const active = editingDeal ? seat === editSeat : (
      bidding ? !auctionFinished && seat === biddingSeat()
        : Boolean(contract && auctionPanel.hidden && playSetup.hidden && seat === nextSeat)
    );
    const cardsInHand = editingDeal
      ? deck.filter(card => assignments.get(cardKey(card)) === seat)
      : remaining[seat];
    hands[seat].classList.toggle('is-active', active);
    const hidden = !editingDeal && hiddenHands[seat];
    const toggle = handToggles[seat];
    toggle.hidden = editingDeal;
    toggle.textContent = hidden ? 'Toon' : 'Verberg';
    toggle.setAttribute('aria-expanded', String(!hidden));
    toggle.setAttribute('aria-label', toggle.textContent + ' hand van ' + names[seat]);

    if (hidden) {
      const backs = document.createElement('div');
      backs.className = fanView ? 'card-backs hand-fan' : 'card-backs';
      backs.setAttribute('role', 'img');
      const count = cardsInHand.length;
      if (fanView) backs.style.setProperty('--fan-gaps', Math.max(1, count - 1));
      backs.setAttribute('aria-label', count + (count === 1 ? ' gedekte kaart' : ' gedekte kaarten'));
      for (let index = 0; index < count; index++) {
        const back = document.createElement('span');
        back.className = 'card-back';
        back.setAttribute('aria-hidden', 'true');
        backs.append(back);
      }
      cardAreas[seat].replaceChildren(backs);
      return;
    }

    if (fanView) {
      const fan = document.createElement('div');
      fan.className = 'hand-fan';
      fan.style.setProperty('--fan-gaps', Math.max(1, cardsInHand.length - 1));
      const sorted = [...cardsInHand].sort((a, b) =>
        SUITS.indexOf(a.suit) - SUITS.indexOf(b.suit) || RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank)
      );
      fan.append(...sorted.map(card => handCard(card, seat, active)));
      cardAreas[seat].replaceChildren(fan);
      return;
    }

    const rows = SUITS.map(suit => {
      const row = document.createElement('div');
      row.className = 'card-row';
      const mark = document.createElement('span');
      mark.className = suit === 'H' || suit === 'D' ? 'suit-mark red' : 'suit-mark';
      mark.textContent = SYM[suit];
      mark.setAttribute('aria-label', NAME[suit]);
      row.append(mark);

      const cards = cardsInHand.filter(card => card.suit === suit)
        .sort((a, b) => RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank));
      if (!cards.length) row.append('–');
      row.append(...cards.map(card => handCard(card, seat, active)));
      return row;
    });
    cardAreas[seat].replaceChildren(...rows);
  }

  function render(playedSeat) {
    fragmentStrainField.hidden = editingDeal || !isShortDeal();
    turn.hidden = editingDeal || !contract || bidding || !auctionPanel.hidden || !playSetup.hidden;
    undoCard.hidden = turn.hidden;
    undoCard.disabled = playHistory.length === 0;
    seats.forEach((_, seat) => renderHand(seat));
    const topSeat = fanView && trick.length ? (winner ?? winningPlay().seat) : null;
    trickCards.setAttribute('aria-hidden', String(fanView));
    trickOrder.hidden = topSeat === null;
    trickOrder.replaceChildren(...(fanView ? trick : []).map(({ card, seat }) => {
      const item = document.createElement('li');
      item.className = seat === topSeat ? 'is-highest' : '';
      item.textContent = names[seat] + ' ' + SYM[card.suit] + ' ' + card.rank;
      item.setAttribute('aria-label', names[seat] + ', ' + NAME[card.suit] + ' ' + card.rank +
        (seat === topSeat ? ', hoogste kaart van de slag' : ''));
      return item;
    }));
    trickCards.replaceChildren(...trick.map(({ card, seat }, index) => {
      const entry = document.createElement('li');
      entry.className = 'trick-card trick-card--' + seats[seat];
      if (fanView) {
        entry.style.setProperty('--stack-layer', seat === topSeat ? 4 : index);
        if (seat === playedSeat) entry.classList.add('is-new-trick-card');
        if (seat === topSeat) entry.classList.add('is-highest');
      }
      const player = document.createElement('small');
      player.textContent = names[seat];
      const face = fanView ? makeCardFace(card) : document.createElement('span');
      if (fanView) {
        face.setAttribute('role', 'img');
        face.setAttribute('aria-label', NAME[card.suit] + ' ' + card.rank);
      } else {
        face.textContent = SYM[card.suit] + ' ' + card.rank;
        if (card.suit === 'H' || card.suit === 'D') face.className = 'red';
      }
      entry.append(player, face);
      return entry;
    }));
    const completed = scores[0] + scores[1];
    const trickCount = deal[0].length;
    const finished = completed === trickCount;
    score.textContent = names[0] + '–' + names[2] + ' ' + scores[0] + ' · ' + names[1] + '–' + names[3] + ' ' + scores[1];
    if (winner !== null) {
      turn.textContent = (finished ? 'Bord klaar. ' : '') + names[winner] + ' wint slag ' + completed + '.' +
        (finished ? '' : ' Kies een kaart van ' + names[winner] + ' voor de volgende slag.');
    } else {
      turn.textContent = 'Slag ' + (completed + 1) + ' van ' + trickCount + ' · ' + names[nextSeat] + ' is aan de beurt.';
    }
  }

  function biddingSeat() {
    return (dealer + calls.length) % seats.length;
  }

  function bidLabel(bid) {
    return bid.level + (bid.strain ? SYM[bid.strain] : 'SA');
  }

  function declaringSeat() {
    const partnership = highestBid.seat % 2;
    return calls.find(call => call.bid && call.bid.strain === highestBid.bid.strain &&
      call.seat % 2 === partnership).seat;
  }

  function addCall(label, bid, double) {
    const call = { label, bid, seat: biddingSeat() };
    calls.push(call);
    passes = label === 'Pas' ? passes + 1 : 0;
    if (bid) {
      highestBid = call;
      doubling = '';
    } else if (double) {
      doubling = double;
    }
    auctionFinished = passes === (highestBid ? 3 : 4);
    clearAuctionSelection();
    renderAuction();
    (auctionFinished && highestBid ? auctionApply : auctionStatus).focus();
  }

  function callButton(label, callback) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', callback);
    return button;
  }

  const callActions = [
    { label: 'Pas', name: 'Pas' },
    { label: 'X', name: 'Doublet' },
    { label: 'XX', name: 'Redoublet' },
  ];

  function clearAuctionSelection() {
    selectedLevel = null;
    selectedStrain = null;
    selectedAction = null;
    lastBidTap = null;
  }

  const levelButtons = Array.from({ length: 7 }, (_, index) => {
    const level = index + 1;
    return callButton(String(level), () => {
      selectedLevel = level;
      selectedAction = null;
      if (selectedStrain !== null && !isLegalBid(level, selectedStrain)) selectedStrain = null;
      renderBidTray();
    });
  });
  const strainButtons = auctionStrains.map(strain => {
    const button = callButton(strain ? SYM[strain] : 'SA', event => {
      if (auctionFinished || selectedLevel === null || !isLegalBid(selectedLevel, strain)) return;
      if (confirmingActivation(event, selectedAction === null && selectedStrain === strain)) {
        confirmBid();
        return;
      }
      selectedStrain = strain;
      selectedAction = null;
      renderBidTray();
    });
    button.setAttribute('aria-label', strain ? NAME[strain] : 'Sans-atout');
    if (strain === 'D' || strain === 'H') button.className = 'red';
    return button;
  });
  const actionButtons = callActions.map(action => {
    const button = callButton(action.label, event => {
      if (auctionFinished || !isLegalAction(action)) return;
      if (confirmingActivation(event, selectedAction === action)) {
        confirmBid();
        return;
      }
      selectedLevel = null;
      selectedStrain = null;
      selectedAction = action;
      renderBidTray();
    });
    button.setAttribute('aria-label', action.name);
    return button;
  });
  auctionLevels.append(...levelButtons);
  auctionSuits.append(...strainButtons);
  auctionActions.append(...actionButtons);

  function isLegalBid(level, strain) {
    const bidIndex = (level - 1) * auctionStrains.length + auctionStrains.indexOf(strain);
    return !highestBid || bidIndex > auctionBids.indexOf(highestBid.bid);
  }

  function isLegalAction(action) {
    if (action.label === 'Pas') return true;
    if (!highestBid) return false;
    const samePartnership = biddingSeat() % 2 === highestBid.seat % 2;
    return action.label === 'X' ? !samePartnership && !doubling : samePartnership && doubling === ' X';
  }

  function setBidButton(button, enabled, selected) {
    button.disabled = !enabled;
    button.setAttribute('aria-pressed', String(selected));
  }

  function renderBidTray() {
    levelButtons.forEach((button, index) => {
      const level = index + 1;
      setBidButton(button, auctionStrains.some(strain => isLegalBid(level, strain)), selectedLevel === level);
    });
    strainButtons.forEach((button, index) => {
      const strain = auctionStrains[index];
      setBidButton(button, selectedLevel !== null && isLegalBid(selectedLevel, strain), selectedStrain === strain);
    });
    actionButtons.forEach((button, index) => {
      const action = callActions[index];
      setBidButton(button, isLegalAction(action), selectedAction === action);
    });
  }

  function confirmingActivation(event, alreadySelected) {
    const touch = event.pointerType === 'touch';
    const doubleTap = touch && lastBidTap?.target === event.currentTarget &&
      event.timeStamp - lastBidTap.time < 500;
    lastBidTap = touch ? { target: event.currentTarget, time: event.timeStamp } : null;
    return alreadySelected && (event.detail === 2 || event.detail === 0 || doubleTap);
  }

  function confirmBid() {
    if (selectedAction && isLegalAction(selectedAction)) {
      addCall(selectedAction.label, null, selectedAction.label === 'Pas' ? '' : ' ' + selectedAction.label);
    } else if (selectedLevel !== null && selectedStrain !== null && isLegalBid(selectedLevel, selectedStrain)) {
      const bid = auctionBids[(selectedLevel - 1) * auctionStrains.length + auctionStrains.indexOf(selectedStrain)];
      addCall(bidLabel(bid), bid);
    }
  }

  function renderAuction() {
    const seat = biddingSeat();
    renderDealers();
    dealerSummary.textContent = dealer === null ? '' : 'Deler: ' + names[dealer] + '.';
    const offset = (dealer + 1) % seats.length;
    const rows = [];
    for (let index = 0; index < offset + calls.length; index += seats.length) {
      const row = document.createElement('tr');
      for (let column = 0; column < seats.length; column++) {
        const cell = document.createElement('td');
        cell.textContent = calls[index + column - offset]?.label || '';
        row.append(cell);
      }
      rows.push(row);
    }
    auctionHistory.replaceChildren(...rows);
    if (rows.length) {
      const scroller = auctionHistory.closest('.auction-history-scroll');
      scroller.scrollTop = scroller.scrollHeight;
    }
    auctionTray.hidden = !bidding;
    render();
    auctionApply.hidden = !auctionFinished || !highestBid;

    if (auctionFinished) {
      for (const button of [...levelButtons, ...strainButtons, ...actionButtons]) {
        setBidButton(button, false, false);
      }
      auctionStatus.textContent = highestBid
        ? 'Eindcontract: ' + bidLabel(highestBid.bid) + doubling + ' door ' + names[declaringSeat()] + '.'
        : 'Rondpas. Er is geen eindcontract.';
      return;
    }

    auctionStatus.textContent = names[seat] + ' is aan de beurt om te bieden.';
    renderBidTray();
  }

  function resetAuction() {
    calls = [];
    highestBid = null;
    doubling = '';
    passes = 0;
    auctionFinished = false;
    clearAuctionSelection();
    renderAuction();
  }

  function setAuctionOpen(open) {
    auctionPanel.hidden = !open;
    if (!open && bidding) setBidding(false);
    auctionButton.setAttribute('aria-expanded', String(open));
    renderModePrompt();
    if (remaining) render();
  }

  function closeAuction() {
    setAuctionOpen(false);
    auctionButton.focus();
  }

  document.getElementById('auction-cancel').addEventListener('click', closeAuction);
  document.getElementById('auction-close').addEventListener('click', closeAuction);

  function setBidding(active) {
    bidding = active;
    auctionCenter.hidden = !active;
    auctionTray.hidden = !active;
    playTable.hidden = active;
    bridgeBoard.classList.toggle('is-bidding', active);
    if (remaining) render();
  }

  function hasPlayedCards() {
    return trick.length > 0 || scores.some(score => score > 0);
  }

  function renderModePrompt() {
    modePrompt.hidden = Boolean(contract || !playSetup.hidden || !auctionPanel.hidden);
    modePrompt.textContent = isShortDeal()
      ? 'Kies Spelen om deze korte verdeling af te spelen.'
      : 'Wil je direct spelen of eerst bieden?';
  }

  function setPlaySetupOpen(open) {
    playSetup.hidden = !open;
    playButton.setAttribute('aria-expanded', String(open));
    renderModePrompt();
    if (remaining) render();
  }

  function renderPlaySetup() {
    leaderButtons.forEach((button, seat) => {
      button.setAttribute('aria-pressed', String(seat === chosenLeader));
    });
    playStart.disabled = chosenLeader === null || playLevel.value === '' || playStrain.value === '';
  }

  leaderButtons.forEach((button, seat) => {
    button.addEventListener('click', () => {
      chosenLeader = seat;
      renderPlaySetup();
    });
  });
  playLevel.addEventListener('change', renderPlaySetup);
  playStrain.addEventListener('change', renderPlaySetup);

  function openPlay() {
    setAuctionOpen(false);
    if (isShortDeal() || hasPlayedCards()) {
      turn.focus();
      return;
    }
    setPlaySetupOpen(true);
    renderPlaySetup();
    (chosenLeader === null ? leaderButtons[0] : playLevel).focus();
  }

  playButton.addEventListener('click', openPlay);

  document.getElementById('play-cancel').addEventListener('click', () => {
    setPlaySetupOpen(false);
    playButton.focus();
  });

  playSetup.addEventListener('submit', event => {
    event.preventDefault();
    if (playStart.disabled || hasPlayedCards()) return;

    declarer = chosenLeader;
    contract = {
      level: Number(playLevel.value),
      strain: playStrain.value === 'N' ? '' : playStrain.value,
      double: playDouble.value,
    };
    setPlaySetupOpen(false);
    setOpeningLead();
    focusNextCard();
  });

  function renderDealers() {
    dealerGroup.hidden = calls.length > 0 || hasPlayedCards();
    dealerButtons.forEach((button, seat) => {
      button.disabled = calls.length > 0 || hasPlayedCards();
      button.setAttribute('aria-pressed', String(seat === dealer));
    });
  }

  dealerButtons.forEach((button, seat) => {
    button.addEventListener('click', () => {
      dealer = seat;
      renderDealers();
      if (bidding) renderAuction();
      else if (!auctionPanel.hidden) openAuction();
    });
  });

  function openAuction() {
    if (isShortDeal()) return;

    setPlaySetupOpen(false);
    setAuctionOpen(true);
    const needsRestart = hasPlayedCards();
    renderDealers();
    auctionRestartPrompt.hidden = !needsRestart;
    if (needsRestart) {
      dealerPrompt.hidden = true;
      auctionBox.hidden = true;
      auctionRestart.focus();
      return;
    }
    dealerPrompt.hidden = dealer !== null;
    auctionBox.hidden = dealer === null;
    if (dealer === null) {
      dealerButtons[0].focus();
      return;
    }
    setBidding(true);
    renderAuction();
    auctionStatus.focus();
  }

  auctionButton.addEventListener('click', openAuction);
  auctionRestart.addEventListener('click', () => {
    start();
    resetAuction();
    openAuction();
  });
  document.getElementById('auction-keep-playing').addEventListener('click', closeAuction);
  document.getElementById('auction-reset').addEventListener('click', resetAuction);
  auctionApply.addEventListener('click', () => {
    if (!auctionFinished || !highestBid) return;

    contract = { ...highestBid.bid, double: doubling };
    declarer = declaringSeat();
    setAuctionOpen(false);
    setOpeningLead();
    focusNextCard();
  });

  function loadDeal(hands, settings = {}) {
    deal = hands;
    dealer = settings.dealer ?? null;
    fragmentLead = settings.lead ?? settings.leader ?? null;
    fragmentStrain = settings.strain ?? null;
    declarer = settings.leader ?? null;
    contract = fragmentStrain === null ? null : { strain: fragmentStrain === 'N' ? '' : fragmentStrain };
    chosenLeader = null;
    playSetup.reset();
    resetAuction();
    start();
  }

  function draftHands() {
    return seats.map((_, seat) => deck.filter(card => assignments.get(cardKey(card)) === seat));
  }

  function renderDealEditor(message) {
    const limit = Number(dealSize.value);
    const needsLead = limit < RANKS.length;
    dealLeadField.hidden = !needsLead;
    dealPositionLabel.textContent = needsLead ? 'Wie is de leider?' : 'Wie deelt?';
    dealPositionPlaceholder.textContent = needsLead ? 'Kies een leider' : 'Kies een deler';
    dealStrainField.hidden = !needsLead;
    dealStrain.required = needsLead;
    const counts = draftHands().map(hand => hand.length);
    dealSeatButtons.forEach((button, seat) => {
      button.textContent = names[seat] + ' ' + counts[seat] + '/' + limit;
      button.setAttribute('aria-pressed', String(seat === editSeat));
    });
    for (const { button, card, seatMark } of dealCardButtons) {
      const owner = assignments.get(cardKey(card));
      seatMark.textContent = owner === undefined ? '' : names[owner][0];
      button.classList.toggle('is-assigned', owner !== undefined);
      button.setAttribute('aria-pressed', String(owner === editSeat));
      button.setAttribute('aria-label', NAME[card.suit] + ' ' + card.rank +
        (owner === undefined ? ', vrij' : ', bij ' + names[owner]));
    }
    const ready = counts.every(count => count === limit);
    const missing = counts.reduce((total, count) => total + Math.max(0, limit - count), 0);
    const excess = counts.reduce((total, count) => total + Math.max(0, count - limit), 0);
    applyDeal.disabled = !ready || dealDealer.value === '' || (needsLead && dealStrain.value === '');
    dealStatus.textContent = message || (ready
      ? (dealDealer.value === '' ? (needsLead ? 'Kies een leider.' : 'Kies wie deelt.')
          : needsLead && dealStrain.value === '' ? 'Kies een speelsoort.'
            : 'Alle vier de spelers hebben ' + limit + (limit === 1 ? ' kaart.' : ' kaarten.'))
      : excess > 0
        ? 'Haal ' + excess + (excess === 1 ? ' overtollige kaart' : ' overtollige kaarten') + ' weg.'
        : names[editSeat] + ' geselecteerd. Nog ' + missing + (missing === 1 ? ' kaart' : ' kaarten') + ' toe te wijzen.');
    render();
  }

  function assignCard(card) {
    const key = cardKey(card);
    if (assignments.get(key) === editSeat) {
      assignments.delete(key);
    } else {
      const limit = Number(dealSize.value);
      if (draftHands()[editSeat].length >= limit) {
        renderDealEditor(names[editSeat] + ' heeft genoeg kaarten. Haal eerst een kaart weg.');
        return;
      }
      assignments.set(key, editSeat);
    }
    renderDealEditor();
  }

  const dealSeatButtons = seats.map((_, seat) => callButton(names[seat], () => {
    editSeat = seat;
    renderDealEditor();
  }));
  dealSeats.append(...dealSeatButtons);

  const dealCardButtons = [];
  for (const suit of SUITS) {
    const group = document.createElement('div');
    group.className = 'deal-suit';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', NAME[suit]);
    const heading = document.createElement('strong');
    heading.textContent = SYM[suit] + ' ' + NAME[suit];
    if (suit === 'D' || suit === 'H') heading.className = 'red';
    group.append(heading);
    const ranks = document.createElement('div');
    ranks.className = 'deal-ranks';
    for (const card of deck.filter(item => item.suit === suit)) {
      const button = callButton(card.rank, () => assignCard(card));
      const seatMark = document.createElement('small');
      seatMark.setAttribute('aria-hidden', 'true');
      button.append(seatMark);
      ranks.append(button);
      dealCardButtons.push({ button, card, seatMark });
    }
    group.append(ranks);
    dealCards.append(group);
  }

  function setDealEditor(open) {
    editingDeal = open;
    dealEditor.hidden = !open;
    boardWorkspace.classList.toggle('is-editing', open);
    editDealButton.setAttribute('aria-expanded', String(open));
    for (const button of [playButton, auctionButton, replay, newDealButton]) button.disabled = open;
    if (open) {
      renderDealEditor();
      dealSeatButtons[editSeat].focus();
    } else {
      render();
    }
  }

  editDealButton.addEventListener('click', () => {
    if (editingDeal) {
      dealSeatButtons[editSeat].focus();
      return;
    }
    setPlaySetupOpen(false);
    setAuctionOpen(false);
    assignments.clear();
    editSeat = 0;
    dealSize.value = String(deal[0].length);
    const position = isShortDeal() ? declarer : dealer;
    dealDealer.value = position === null ? '' : String(position);
    dealLead.value = fragmentLead === null || fragmentLead === declarer ? '' : String(fragmentLead);
    dealStrain.value = fragmentStrain ?? '';
    setDealEditor(true);
  });

  for (const select of [dealSize, dealDealer, dealLead, dealStrain]) {
    select.addEventListener('change', () => renderDealEditor());
  }

  document.getElementById('deal-copy').addEventListener('click', () => {
    assignments.clear();
    dealSize.value = String(deal[0].length);
    deal.forEach((hand, seat) => hand.forEach(card => assignments.set(cardKey(card), seat)));
    renderDealEditor();
  });

  document.getElementById('deal-clear').addEventListener('click', () => {
    assignments.clear();
    renderDealEditor();
  });

  document.getElementById('deal-cancel').addEventListener('click', () => {
    setDealEditor(false);
    editDealButton.focus();
  });

  fragmentStrainPicker.addEventListener('change', () => {
    if (!isShortDeal() || editingDeal) return;
    fragmentStrain = fragmentStrainPicker.value;
    contract.strain = fragmentStrain === 'N' ? '' : fragmentStrain;
    render();
  });

  applyDeal.addEventListener('click', () => {
    const hands = draftHands();
    if (!editingDeal || applyDeal.disabled) return;
    const position = Number(dealDealer.value);
    const settings = hands[0].length < RANKS.length
      ? {
          leader: position,
          lead: dealLead.value === '' ? null : Number(dealLead.value),
          strain: dealStrain.value,
        }
      : { dealer: position };

    setDealEditor(false);
    loadDeal(hands, settings);
    if (isShortDeal()) focusNextCard();
    else playButton.focus();
  });

  undoCard.addEventListener('click', () => {
    if (undoCard.hidden || undoCard.disabled) return;

    ({ remaining, trick, scores, nextSeat, winner } = playHistory.pop());
    renderDealers();
    render();
    if (undoCard.disabled) focusNextCard();
  });

  replay.addEventListener('click', start);
  newDealButton.addEventListener('click', () => {
    const shuffled = [...deck];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const swap = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
    }
    loadDeal(seats.map((_, seat) => shuffled.slice(seat * 13, (seat + 1) * 13)));
  });

  cardView.addEventListener('change', () => {
    fanView = cardView.value === 'fan';
    bridgeBoard.classList.toggle('is-fan-view', fanView);
    fanSizeField.hidden = !fanView;
    render();
  });

  fanSize.addEventListener('change', () => {
    bridgeBoard.style.setProperty('--fan-scale', fanSize.value);
  });

  handToggles.forEach((button, seat) => {
    button.addEventListener('click', () => {
      if (editingDeal) return;
      hiddenHands[seat] = !hiddenHands[seat];
      renderHand(seat);
    });
  });

  start();
})();
