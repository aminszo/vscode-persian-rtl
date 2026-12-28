/*
 * The browser picks a line's direction from its first letter, so a Persian line that starts with an
 * English word is laid out LTR. This decides by the whole line: any Persian letter -> RTL; only
 * English -> LTR; no letters -> as the block around it.
 */
(function () {
  'use strict';

  const PERSIAN = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/g;
  const LATIN = /[A-Za-z\u00C0-\u024F]/g;
  const LINES = 'p, li, h1, h2, h3, h4, h5, h6, td, th, dt, dd, summary, figcaption';
  const BOXES = 'ul, ol, table, blockquote, dl';

  const count = (text, letters) => (text.match(letters) || []).length;

  // The text of a line without the lists nested in it: they have lines of their own.
  const ownText = (el) => [...el.childNodes]
    .filter((node) => node.nodeType !== 8 && !/^(UL|OL|PRE|TABLE|STYLE|SCRIPT)$/.test(node.nodeName))
    .map((node) => node.textContent)
    .join('');

  function mark(el, direction) {
    if (el.getAttribute('data-prtl') === direction) return;
    if (direction) el.setAttribute('data-prtl', direction);
    else el.removeAttribute('data-prtl');
  }

  function run() {
    const page = document.querySelector('.markdown-body') || document.body;
    // On a mostly English page nothing changes, except the lines that do have Persian in them.
    const persianPage = count(page.textContent, PERSIAN) * 3 > count(page.textContent, LATIN);
    for (const el of page.querySelectorAll(LINES)) {
      const text = ownText(el);
      if (!el.closest('pre')) mark(el, count(text, PERSIAN) ? 'rtl' : count(text, LATIN) ? 'ltr' : null);
    }
    for (const el of page.querySelectorAll(BOXES)) {
      const persian = count(el.textContent, PERSIAN);
      mark(el, persian > (persianPage ? 0 : count(el.textContent, LATIN)) ? 'rtl' : null);
    }
  }

  // While the file is being edited VS Code patches the page in place, and may drop the attribute.
  let timer = null;
  const soon = () => {
    timer ??= setTimeout(() => { timer = null; run(); }, 30);
  };
  window.addEventListener('vscode.markdown.updateContent', run);
  new MutationObserver(soon).observe(document.documentElement, {
    childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['data-prtl'],
  });
  run();
})();
