'use strict';
// Local visual navigation only. No storage, analytics, or network services.
const filters = document.querySelectorAll('[data-filter]');
const cards = Array.from(document.querySelectorAll('[data-realm-type]'));
const count = document.getElementById('gallery-count');
filters.forEach(button => button.addEventListener('click', () => {
  const active = button.dataset.filter;
  filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  cards.forEach(card => card.hidden = active !== 'all' && card.dataset.realmType !== active);
  count.textContent = cards.filter(card => !card.hidden).length + ' pictures shown';
}));
const dialog = document.getElementById('lightbox');
const picture = document.getElementById('lightbox-picture');
const title = document.getElementById('lightbox-title');
const description = document.getElementById('lightbox-description');
const counter = document.getElementById('lightbox-count');
const close = document.getElementById('lightbox-close');
let items = [], activeIndex = 0, trigger = null;
function view(index) {
  if (!items.length) return;
  activeIndex = (index + items.length) % items.length;
  const item = items[activeIndex];
  picture.src = item.href;
  picture.alt = item.querySelector('img').alt;
  title.textContent = item.dataset.title;
  description.textContent = item.dataset.description;
  counter.textContent = (activeIndex + 1) + ' of ' + items.length;
}
document.querySelectorAll('.image-preview').forEach(link => link.addEventListener('click', event => {
  if (!dialog || typeof dialog.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  trigger = link;
  items = Array.from(document.querySelectorAll('.image-preview')).filter(item => item.dataset.gallery === link.dataset.gallery && !item.closest('[hidden]'));
  view(items.indexOf(link));
  dialog.showModal();
  close.focus();
}));
close.addEventListener('click', () => dialog.close());
dialog.querySelector('.lightbox-prev').addEventListener('click', () => view(activeIndex - 1));
dialog.querySelector('.lightbox-next').addEventListener('click', () => view(activeIndex + 1));
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); view(activeIndex - 1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); view(activeIndex + 1); }
});
dialog.addEventListener('close', () => { picture.removeAttribute('src'); if (trigger) trigger.focus(); });
