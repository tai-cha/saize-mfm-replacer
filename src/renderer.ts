import { MenuItem } from './api';

export function renderMenuItem(item: MenuItem): HTMLElement {
  const span = document.createElement('span');
  span.classList.add('saize-replaced');

  // Customization point: Change how the item is displayed
  const idSpan = document.createElement('span');
  idSpan.classList.add('saize-id');
  idSpan.textContent = String(item.id);
  span.appendChild(idSpan);
  span.appendChild(document.createTextNode(` ${item.name}`));

  // Tooltip content
  span.title = `${item.id}\n${item.name}\n${item.price}円\n${item.calorie}kcal\n${item.salt}g`;

  return span;
}

export function renderError(originalText: string): HTMLElement {
  const span = document.createElement('span');
  span.classList.add('saize-error');
  span.textContent = originalText;
  return span;
}
