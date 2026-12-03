// The saved light or dark mode before the first paint (the theme kit applies the rest once its module loads).
// A classic script, not a module, so it runs before the body is drawn.
try {
  const mode = JSON.parse(localStorage.getItem('solenoid.theme') || '{}').mode === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
} catch {}
