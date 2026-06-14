(function () {
  var storageKey = 'elyan-theme';
  var root = document.documentElement;

  function getStoredTheme() {
    try {
      var value = window.localStorage.getItem(storageKey);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (error) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch (error) {
      // Browsers can disable storage; the toggle still works for this page view.
    }
  }

  function systemTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  }

  function currentTheme() {
    return root.getAttribute('data-theme') || getStoredTheme() || systemTheme();
  }

  function setTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) {
      storeTheme(theme);
    }
    updateToggle(theme);
  }

  function updateToggle(theme) {
    var toggle = document.querySelector('[data-theme-toggle]');
    if (!toggle) {
      return;
    }
    var nextTheme = theme === 'dark' ? 'light' : 'dark';
    toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    toggle.setAttribute('aria-label', 'Switch to ' + nextTheme + ' theme');
    toggle.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  }

  setTheme(getStoredTheme() || systemTheme(), false);

  document.addEventListener('DOMContentLoaded', function () {
    updateToggle(currentTheme());
    var toggle = document.querySelector('[data-theme-toggle]');
    if (!toggle) {
      return;
    }
    toggle.addEventListener('click', function () {
      setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });
  });
}());
