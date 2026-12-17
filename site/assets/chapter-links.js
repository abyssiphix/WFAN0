// Preserve inbound links to earlier editions, including the requested language and diagram.
(() => {
  const fallback = document.currentScript?.dataset.fallback;
  if (!fallback) return;
  const target = new URL('index.html', location.href);
  target.search = location.search;
  target.hash = location.hash || fallback;
  location.replace(target.href);
})();
