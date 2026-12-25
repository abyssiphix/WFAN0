// Preserve inbound links to earlier editions, including the requested language and diagram.
(() => {
  const fallback = document.currentScript?.dataset.fallback;
  if (!fallback) return;
  const page = document.documentElement.lang.startsWith('en') && !/\/en(\/|$)/.test(location.pathname) ? 'en/index.html' : 'index.html';
  const target = new URL(page, location.href);
  target.search = location.search;
  target.hash = location.hash || fallback;
  location.replace(target.href);
})();