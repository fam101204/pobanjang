'use strict';
const gameLanguage = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ko';
const translatedFragments = new Map();

function uiText(source) {
  if (gameLanguage === 'ko') return source;
  if (Object.hasOwn(englishText, source)) return englishText[source];
  if (!translatedFragments.has(source)) {
    // Dialog templates mix markup and translated text, sometimes across several literals.
    const translated = source.split(/([<>"'])/).map(part => englishText[part] ?? part).join('');
    translatedFragments.set(source, translated);
  }
  return translatedFragments.get(source);
}

if (gameLanguage === 'en') {
  document.documentElement.lang = 'en';
  document.title = uiText(document.title);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (/[가-힣]/.test(node.data)) node.data = uiText(node.data);
  }
  for (const attr of ['aria-label', 'title', 'data-hint', 'alt']) {
    for (const el of document.querySelectorAll('[' + attr + ']')) {
      el.setAttribute(attr, uiText(el.getAttribute(attr)));
    }
  }
  for (const key of ['og:title', 'og:description']) {
    const meta = document.querySelector('meta[property="' + key + '"]');
    meta.content = uiText(meta.content);
  }
  document.querySelector('meta[property="og:locale"]').content = 'en_US';
}
