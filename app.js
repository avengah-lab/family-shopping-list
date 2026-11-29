// The app itself: shows the list and reacts when you tap things.

import { createStore } from './store.js';
import { shareLink } from './family.js';

// ---------- Find the bits of the page we need ----------
const $ = (id) => document.getElementById(id);
const form = $('add-form');
const nameBox = $('item-name');
const qtyBox = $('item-qty');
const addNote = $('add-note');
const needList = $('need-list');
const gotList = $('got-list');
const status = $('status');

let items = [];

// ---------- Who is using this phone? ----------
// Saved on this device only, so each person sets it once.
function myName() { return localStorage.getItem('shopping-list-name') || ''; }

function askName() {
  $('name-input').value = myName();
  $('name-dialog').showModal();
}
$('name-form').addEventListener('submit', () => {
  const name = $('name-input').value.trim();
  if (name) localStorage.setItem('shopping-list-name', name);
  showName();
});
$('who').addEventListener('click', askName);

function showName() { $('who').textContent = myName() ? `👤 ${myName()}` : '👤 Set your name'; }

// ---------- Draw the list on the screen ----------
function render() {
  const need = items.filter((i) => !i.done).sort((a, b) => a.addedAt - b.addedAt);
  const got = items.filter((i) => i.done).sort((a, b) => (a.doneAt || 0) - (b.doneAt || 0));

  needList.replaceChildren(...need.map(row));
  gotList.replaceChildren(...got.map(row));

  $('need-count').textContent = need.length ? `(${need.length})` : '';
  $('got-count').textContent = got.length ? `(${got.length})` : '';
  $('need-empty').hidden = need.length > 0;
  $('trolley-section').hidden = got.length === 0;
}

// One line of the list. Uses textContent (never innerHTML) so whatever
// someone types is always shown as plain words.
function row(item) {
  const li = document.createElement('li');
  if (item.done) li.className = 'done';

  const tick = document.createElement('button');
  tick.type = 'button';
  tick.className = 'tick';
  tick.setAttribute('aria-label', item.done ? `Put ${item.name} back on the list` : `Got ${item.name}`);
  tick.addEventListener('click', () =>
    store.update(item.id, item.done ? { done: false, doneAt: null } : { done: true, doneAt: Date.now() }));

  const what = document.createElement('div');
  what.className = 'what';
  const name = document.createElement('span');
  name.className = 'name';
  name.textContent = item.name;
  what.append(name);
  if (item.qty) {
    const qty = document.createElement('span');
    qty.className = 'qty';
    qty.textContent = `× ${item.qty}`;
    what.append(qty);
  }
  if (item.addedBy) {
    const by = document.createElement('div');
    by.className = 'by';
    by.textContent = `added by ${item.addedBy} · ${whenText(item.addedAt)}`;
    what.append(by);
  }

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove';
  remove.textContent = '×';
  remove.setAttribute('aria-label', `Remove ${item.name}`);
  remove.addEventListener('click', () => store.remove(item.id));

  li.append(tick, what, remove);
  return li;
}

// "just now", "3 hours ago", "Tue"...
function whenText(time) {
  const mins = Math.round((Date.now() - time) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  return new Date(time).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

// ---------- Adding something ----------
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = nameBox.value.trim();
  const qty = qtyBox.value.trim();
  if (!name) return;

  // Don't add "milk" twice if it's already on the list.
  const already = items.find((i) => !i.done && i.name.toLowerCase() === name.toLowerCase());
  if (already) {
    note(`"${already.name}" is already on the list.`);
  } else {
    store.add({
      id: crypto.randomUUID(),
      name,
      qty,
      addedBy: myName(),
      addedAt: Date.now(),
      done: false,
      doneAt: null,
    });
    note('');
  }
  form.reset();
  nameBox.focus();
});

function note(text) { addNote.textContent = text; addNote.hidden = !text; }

// ---------- Clear everything that's in the trolley ----------
$('clear-trolley').addEventListener('click', () => {
  items.filter((i) => i.done).forEach((i) => store.remove(i.id));
});

// ---------- Start up ----------
showName();
const store = await createStore();

if (store.mode === 'no-family') {
  // No family link yet: hide the list and explain what to do.
  form.hidden = true;
  document.querySelector('main').hidden = true;
  $('no-family').hidden = false;
} else {
  status.textContent = store.mode === 'local'
    ? 'Trial mode: this list is only saved on this device.'
    : 'Shared with the family ✓';
  store.subscribe(
    (latest) => { items = latest; render(); },
    () => { status.textContent = '⚠️ Can’t reach the shared list right now. Check your internet.'; },
  );
  if (store.mode === 'shared') $('share').hidden = false;
  if (!myName()) askName();
}

// ---------- Share the family link ----------
// On phones this opens the normal share sheet (Messages, WhatsApp…);
// on computers it copies the link instead.
$('share').addEventListener('click', async () => {
  const link = shareLink();
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Family shopping list', text: 'Our shopping list — add anything we need:', url: link });
    } else {
      await navigator.clipboard.writeText(link);
      status.textContent = 'Link copied ✓ Paste it to your family.';
    }
  } catch { /* they closed the share sheet; nothing to do */ }
});

// If saving ever fails (no internet, or the database refuses), say so.
window.addEventListener('unhandledrejection', () => {
  status.textContent = '⚠️ That change didn’t save. Check your internet and try again.';
});

// Refresh the "3 min ago" labels every minute.
setInterval(render, 60000);
