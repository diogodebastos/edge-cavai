/**
 * Initialize dark/light theme toggle.
 * @param {string} buttonId - ID of the toggle button
 */
var THEME_KEY = 'theme';

function applyStoredTheme() {
  try {
    var stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark') document.documentElement.classList.add('dark-theme');
    else if (stored === 'light') document.documentElement.classList.remove('dark-theme');
  } catch (e) {}
}

function initTheme(buttonId) {
  applyStoredTheme();
  var button = document.getElementById(buttonId);
  if (!button) return;

  // The button is the word "Theme" with a Grape square, drawn in CSS. Here it
  // only needs to say which way it will switch.
  function updateButton() {
    var isDark = document.documentElement.classList.contains('dark-theme');
    button.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
  }

  // Toggle theme, persist, and update the label
  button.addEventListener('click', function () {
    var isDark = document.documentElement.classList.toggle('dark-theme');
    try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (e) {}
    var scheme = document.querySelector('meta[name=color-scheme]');
    if (scheme) scheme.content = isDark ? 'dark' : 'light';
    updateButton();
  });

  // Set initial state based on current html class
  updateButton();
}
