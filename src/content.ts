import { getMenuItem } from './api';
import { renderMenuItem, renderError } from './renderer';
import './style.css';

console.log('[Saize] Content script loaded');

// Track processed elements without modifying them
const processedElements = new WeakSet<Node>();

const REGEX = /\$\[saize\s+(\d+)\]/g;

// Domain check
const hostname = window.location.hostname;
chrome.storage.sync.get({ allowedDomains: [] }).then((data) => {
  const allowedDomains = data.allowedDomains as string[];
  if (allowedDomains.length > 0 && !allowedDomains.includes(hostname)) {
    console.log(`[Saize] Disabled on this domain: ${hostname}`);
    return;
  }

  if (allowedDomains.length === 0) {
    console.log('[Saize] No allowed domains configured. Please configure in extension options.');
    console.log('[Saize] Stopping execution until domains are configured.');
    return;
  }

  startObserver();
});

function startObserver() {
  console.log('[Saize] Starting observer on ' + hostname);
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Process initial content
  document.body.childNodes.forEach(child => processNode(child));
}

async function processNode(node: Node) {
  if (processedElements.has(node)) return;

  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent;
    if (!text) return;

    const parent = node.parentElement;
    if (!parent) return;

    // Skip certain elements
    if (parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE' ||
      parent.tagName === 'TEXTAREA' || parent.tagName === 'INPUT') {
      return;
    }

    if (parent.isContentEditable) return;
    if (!parent.closest('article')) return;

    // Check if text matches pattern
    REGEX.lastIndex = 0;
    if (REGEX.test(text)) {
      processedElements.add(node);
      await replaceTextNode(node, text);
      return;
    }

    // Strategy 2: Check if parent span contains the full pattern
    if (parent.tagName === 'SPAN' && parent.children.length === 0 && !processedElements.has(parent)) {
      const parentText = parent.textContent || '';
      REGEX.lastIndex = 0;
      if (REGEX.test(parentText)) {
        processedElements.add(parent);
        await replaceSpan(parent, parentText);
        return;
      }
    }

    // Strategy 3: Removed to prevent destroying sibling elements (e.g. <a> tags)
    // The previous implementation replaced the entire grandparent, which caused layout breakage.
    // If split node handling across siblings is needed, a non-destructive Range-based approach is required.
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    const element = node as Element;
    if (processedElements.has(element)) return;

    // Recursively check children
    element.childNodes.forEach(child => processNode(child));
  }
}

async function replaceTextNode(node: Node, text: string) {
  REGEX.lastIndex = 0;
  const matches = Array.from(text.matchAll(REGEX));
  if (matches.length === 0) return;

  const fragment = document.createDocumentFragment();
  let lastIndex = 0;

  for (const match of matches) {
    const [fullMatch, id] = match;
    const index = match.index!;

    if (index > lastIndex) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex, index)));
    }

    const replacement = await createReplacement(id, fullMatch);
    processedElements.add(replacement);
    fragment.appendChild(replacement);

    lastIndex = index + fullMatch.length;
  }

  if (lastIndex < text.length) {
    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
  }

  if (node.parentNode) {
    node.parentNode.replaceChild(fragment, node);
  }
}

async function replaceSpan(element: Element, text: string) {
  REGEX.lastIndex = 0;
  const matches = Array.from(text.matchAll(REGEX));
  if (matches.length === 0) return;

  // Create a fragment with all replacements
  const fragment = document.createDocumentFragment();
  let lastIndex = 0;

  for (const match of matches) {
    const [fullMatch, id] = match;
    const index = match.index!;

    if (index > lastIndex) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex, index)));
    }

    const replacement = await createReplacement(id, fullMatch);
    processedElements.add(replacement);
    fragment.appendChild(replacement);

    lastIndex = index + fullMatch.length;
  }

  if (lastIndex < text.length) {
    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
  }

  // Replace the entire element with the fragment
  element.replaceWith(fragment);
}

async function createReplacement(id: string, fullMatch: string): Promise<HTMLElement> {
  try {
    const item = await getMenuItem(id);
    if (item) {
      return renderMenuItem(item);
    } else {
      return renderError(fullMatch);
    }
  } catch (e) {
    console.error(e);
    return renderError(fullMatch);
  }
}

const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      processNode(node);
    }
  }
});

