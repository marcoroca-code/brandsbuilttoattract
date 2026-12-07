(() => {
  'use strict';
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  if (!canonical) return;
  const pageURL = new URL(canonical);
  pageURL.hash = '';
  pageURL.search = '';
  const cleanURL = pageURL.href;
  function showStatus(container, message) {
    const status = container.querySelector('.share-status');
    if (status) status.textContent = message;
  }
  async function copyText(container, value) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(value);
      container.querySelector('.copy-fallback')?.remove();
      showStatus(container, 'Copied. Ready to share with attribution.');
    } catch {
      let field = container.querySelector('.copy-fallback');
      if (!field) {
        field = document.createElement('textarea');
        field.className = 'copy-fallback';
        field.readOnly = true;
        field.setAttribute('aria-label', 'Text to copy and share');
        container.append(field);
      }
      field.value = value;
      field.focus();
      field.select();
      showStatus(container, 'Select and copy the text below.');
    }
  }
  document.querySelectorAll('.share-tools').forEach(container => {
    const title = container.dataset.shareTitle || document.title;
    const targetURL = new URL(container.dataset.sharePath || cleanURL, pageURL.origin).href;
    container.querySelectorAll('.js-copy-link').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => copyText(container, targetURL));
    });
    container.querySelectorAll('.js-copy-quote').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        const quote = button.dataset.quote || '';
        copyText(container, '“' + quote + '”\n\nMarco Roca Sr. & Marco Roca Jr.\nBrands Built to Attract, Chapter 1\n' + targetURL);
      });
    });
    container.querySelectorAll('.js-share').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', async () => {
        if (navigator.share) {
          try { await navigator.share({ title, url: targetURL }); showStatus(container, 'Share sheet opened.'); return; }
          catch (error) { if (error.name === 'AbortError') return; }
        }
        await copyText(container, targetURL);
      });
    });
  });
  document.querySelectorAll('.js-print').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => window.print());
  });
})();
