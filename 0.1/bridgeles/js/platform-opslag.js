(() => {
  'use strict';

  const storagePrefix = window.BRIDGELES_SETTINGS.storage.platformPrefix;

  function readStorage(store, key) {
    try {
      return window[store].getItem(storagePrefix + key);
    } catch {
      return null;
    }
  }

  function updateStorage(store, key, value) {
    try {
      const storage = window[store];
      if (value === null) {
        storage.removeItem(storagePrefix + key);
      } else {
        storage.setItem(storagePrefix + key, value);
      }
    } catch {
      // De demo blijft bruikbaar als de browser opslag blokkeert.
    }
  }

  function logout() {
    updateStorage('sessionStorage', 'demo', null);
    updateStorage('localStorage', 'demo', null);
  }

  window.BRIDGELES_PLATFORM_STORAGE = { readStorage, updateStorage, logout };

  for (const button of document.querySelectorAll('[data-platform-logout]')) {
    button.addEventListener('click', () => {
      logout();
      window.location.replace('platform.html');
    });
  }
})();
