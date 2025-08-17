// Translate.js — Dropdown “Idioma”
const API_KEY = 'AIzaSyBC7h4eqquz6LryHbGAGCgGk9svOdZI2mg';
const LANG_STORAGE_KEY = 'llang';

const LANG_NAMES = { es: 'Español', en: 'English', fr: 'Français', de: 'Deutsch' };
const LANG_EMOJI = { es: '🇪🇸', en: '🇬🇧', fr: '🇫🇷', de: '🇩🇪' };

// --- Utilidades ---
function getTextNodes() {
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const p = node.parentElement;
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_SKIP;
        if (!p) return NodeFilter.FILTER_SKIP;
        if (['SCRIPT','STYLE','CODE','PRE'].includes(p.nodeName)) return NodeFilter.FILTER_SKIP;
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  return nodes;
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// --- Traducción principal ---
async function translatePage(targetLang = 'es') {
  document.documentElement.lang = targetLang;

  const nodes = getTextNodes();
  if (!nodes.length) return;

  // Guarda texto original la primera vez
  const originals = nodes.map(n => {
    if (n.__i18nOriginal === undefined) n.__i18nOriginal = n.nodeValue;
    return n.__i18nOriginal;
  });

  // Restaurar español
  if (targetLang === 'es') {
    nodes.forEach((n, i) => n.nodeValue = originals[i]);
    localStorage.setItem(LANG_STORAGE_KEY, 'es');
    updateLangUI('es');
    return;
  }

  // Traducción en lotes
  const pieces = chunk(originals, 80);
  let offset = 0;
  for (const part of pieces) {
    const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: part, target: targetLang, format: 'text' })
    });
    const data = await res.json();
    const translations = data?.data?.translations || [];
    translations.forEach((t, j) => {
      const node = nodes[offset + j];
      node.nodeValue = t.translatedText;
    });
    offset += part.length;
  }

  localStorage.setItem(LANG_STORAGE_KEY, targetLang);
  updateLangUI(targetLang);
}

// --- UI del dropdown (marca activo y etiqueta) ---
function updateLangUI(lang) {
  const label = document.getElementById('langCurrent');
  if (label) label.textContent = LANG_NAMES[lang] || lang;

  // marca activo en el menú
  document.querySelectorAll('.language-menu .dropdown-item').forEach(a => {
    a.classList.toggle('active', a.dataset.lang === lang);
  });
}

// --- Enlaces del dropdown ---
document.addEventListener('DOMContentLoaded', () => {
  // Clic en opciones del dropdown
  document.querySelectorAll('.language-menu .dropdown-item[data-lang]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const lang = a.dataset.lang;
      translatePage(lang);
    });
  });

  // Cargar preferencia guardada
  const saved = localStorage.getItem(LANG_STORAGE_KEY) || 'es';
  updateLangUI(saved);
  if (saved !== 'es') translatePage(saved);
});