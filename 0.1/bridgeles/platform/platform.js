'use strict';

const settings = window.BRIDGELES_SETTINGS;
const { readStorage, updateStorage, logout } = window.BRIDGELES_PLATFORM_STORAGE;
const { slideCount, slideTitles } = settings.lesson;

const ui = Object.fromEntries(
  [...document.querySelectorAll('[id]')].map(element => [element.id, element])
);
const screens = [ui.login, ui.home, ui.lesson];
ui.boardName.textContent = settings.labels.boardName;
ui.boardLink.textContent = 'Open ' + settings.labels.boardName;
ui.number.max = slideCount;
ui.slideCount.textContent = slideCount;

function normalizeSlide(value) {
  return Math.max(1, Math.min(slideCount, Math.trunc(Number(value) || 1)));
}

let savedSlide = readStorage('localStorage', 'slide');
let currentSlide = normalizeSlide(savedSlide);
let renderedSlide;
let signedIn = Boolean(
  readStorage('sessionStorage', 'demo') || readStorage('localStorage', 'demo')
);

function renderSlide(value) {
  const slideNumber = normalizeSlide(value);
  ui.number.value = slideNumber;
  if (slideNumber === renderedSlide) return;

  const title = slideTitles[slideNumber];
  ui.slide.alt = 'Dia ' + slideNumber + ' – ' + (title || 'Les 1a');
  ui.slide.src = 'platform/slides/dia-' + String(slideNumber).padStart(2, '0') + '.png';
  ui.prev.disabled = slideNumber === 1;
  ui.next.disabled = slideNumber === slideCount;
  ui.caption.textContent = 'Dia ' + slideNumber + ' van ' + slideCount + (title ? ' – ' + title : '');
  ui.toc.value = String(slideNumber);

  if (savedSlide !== String(slideNumber)) {
    savedSlide = String(slideNumber);
    updateStorage('localStorage', 'slide', savedSlide);
  }
  currentSlide = slideNumber;
  renderedSlide = slideNumber;
}

function showScreen(name) {
  const screen = signedIn ? ui[name] : ui.login;
  for (const section of screens) section.hidden = section !== screen;
  ui.nav.hidden = !signedIn;

  if (screen === ui.home) {
    ui.progress.textContent = savedSlide
      ? 'Laatst bekeken dia: ' + currentSlide + ' van ' + slideCount
      : 'Nog niet gestart';
  }

  if (screen === ui.lesson && renderedSlide === undefined) {
    const options = document.createDocumentFragment();
    for (let number = 1; number <= slideCount; number++) {
      options.append(new Option(number + ' – ' + (slideTitles[number] || 'Les 1a'), number));
    }
    ui.toc.append(options);
    renderSlide(currentSlide);
  }
}

for (const button of document.querySelectorAll('[data-go]')) {
  button.addEventListener('click', () => showScreen(button.dataset.go));
}

ui.form.addEventListener('submit', event => {
  event.preventDefault();
  signedIn = true;
  updateStorage('sessionStorage', 'demo', '1');
  if (ui.remember.checked) updateStorage('localStorage', 'demo', '1');
  ui.form.reset();
  ui.pw.type = 'password';
  ui.message.textContent = '';
  showScreen('home');
});

ui.show.addEventListener('change', () => {
  ui.pw.type = ui.show.checked ? 'text' : 'password';
});

ui.logout.addEventListener('click', () => {
  signedIn = false;
  logout();
  showScreen('login');
});

for (const button of [ui.register, ui.reset]) {
  button.addEventListener('click', () => {
    ui.message.textContent = 'Deze functie is nog niet beschikbaar in de demonstratie.';
  });
}

ui.prev.addEventListener('click', () => renderSlide(currentSlide - 1));
ui.next.addEventListener('click', () => renderSlide(currentSlide + 1));
for (const control of [ui.number, ui.toc]) {
  control.addEventListener('change', () => renderSlide(control.value));
}

let presenting = false;
let nativeFullscreen = false;
const presentationBackground = [
  ...document.querySelectorAll('body > header, body > footer'),
  ...[...ui.lesson.children].filter(element => element !== ui.viewer),
];

function setPresentation(active) {
  presenting = active;
  document.body.classList.toggle('presenting', active);
  ui.viewer.classList.toggle('presenting', active);
  ui.presentationHelp.hidden = !active;
  ui.fullscreen.textContent = active ? 'Presentatie stoppen' : 'Presenteren';
  ui.fullscreen.setAttribute('aria-pressed', String(active));
  for (const element of presentationBackground) element.inert = active;
  (active ? ui.viewer : ui.fullscreen).focus();
}

async function stopPresentation() {
  setPresentation(false);
  if (document.fullscreenElement === ui.viewer) {
    await document.exitFullscreen();
  }
}

ui.fullscreen.addEventListener('click', async () => {
  if (presenting) {
    await stopPresentation();
    return;
  }

  setPresentation(true);
  try {
    await ui.viewer.requestFullscreen();
    // Het verzoek kan pas worden voltooid nadat de gebruiker al gestopt is.
    if (!presenting && document.fullscreenElement === ui.viewer) {
      await document.exitFullscreen();
    }
  } catch {
    // De vaste weergave vult het browservenster als volledig scherm niet beschikbaar is.
  }
});

document.addEventListener('fullscreenchange', () => {
  const wasNativeFullscreen = nativeFullscreen;
  nativeFullscreen = document.fullscreenElement === ui.viewer;
  if (wasNativeFullscreen && !nativeFullscreen && presenting) {
    setPresentation(false);
  }
});

document.addEventListener('keydown', event => {
  if (ui.lesson.hidden || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;

  if (presenting && event.key === 'Escape') {
    if (!nativeFullscreen) {
      event.preventDefault();
      stopPresentation();
    }
    return;
  }

  if (!presenting && event.target.closest('input, select, button, a, [contenteditable]')) return;

  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    renderSlide(currentSlide + (event.key === 'ArrowRight' ? 1 : -1));
  }
});

showScreen('home');
