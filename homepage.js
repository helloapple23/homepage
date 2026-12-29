const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const themeToggle = document.querySelector('#theme');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function isDark() {
  return root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
}

function syncTheme() {
  const dark = isDark();
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.firstElementChild.textContent = dark ? '☀' : '☾';
  themeMeta.content = dark ? '#121212' : '#FAF8F5';
}

themeToggle.hidden = false;
syncTheme();
systemDark.addEventListener('change', syncTheme);
themeToggle.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('lars-theme', root.dataset.theme); } catch {}
  syncTheme();
});

const languageToggle = document.querySelector('#language');
const copyStatus = document.querySelector('#copy-status');
const translations = [
  ...Array.from(document.querySelectorAll('[data-en]'), element => ({
    nl: element.textContent,
    en: element.dataset.en,
    apply: value => { element.textContent = value; }
  })),
  ...['aria-label', 'alt'].flatMap(attribute => {
    const data = attribute === 'alt' ? 'data-en-alt' : 'data-en-label';
    return Array.from(document.querySelectorAll(`[${data}]`), element => ({
      nl: element.getAttribute(attribute),
      en: element.getAttribute(data),
      apply: value => element.setAttribute(attribute, value)
    }));
  })
];

function setLanguage(language) {
  root.lang = language;
  for (const translation of translations) translation.apply(translation[language]);
  languageToggle.setAttribute('aria-label', language === 'nl' ? 'Switch to English' : 'Wissel naar Nederlands');
  copyStatus.textContent = '';
}

let savedLanguage;
try { savedLanguage = localStorage.getItem('lars-language'); } catch {}
setLanguage(savedLanguage === 'en' ? 'en' : 'nl');
languageToggle.hidden = false;
languageToggle.addEventListener('click', () => {
  const language = root.lang === 'nl' ? 'en' : 'nl';
  setLanguage(language);
  try { localStorage.setItem('lars-language', language); } catch {}
});

const navLinks = document.querySelectorAll('.nav-link');
function syncNavigation() {
  navLinks.forEach(link => {
    if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', syncNavigation);
syncNavigation();

const email = document.querySelector('#email');
const copy = document.querySelector('#copy');
copy.hidden = false;
copy.addEventListener('click', async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    copied = true;
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(email);
    selection.removeAllRanges();
    selection.addRange(range);
    try { copied = document.execCommand('copy'); } catch {}
    if (copied) selection.removeAllRanges();
  }
  if (root.lang === 'en') {
    copyStatus.textContent = copied ? 'Email address copied.' : 'Address selected. Use Ctrl+C or ⌘C to copy.';
  } else {
    copyStatus.textContent = copied ? 'E-mailadres gekopieerd.' : 'Adres geselecteerd. Gebruik Ctrl+C of ⌘C.';
  }
});
