// The app itself: shows the list and reacts when you tap things.

import { createStore } from './store.js';
import { shareLink } from './family.js';
import { pictureFor, colourFor } from './emoji.js';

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

function showName() {
  $('who').textContent = myName() ? `✏️ ${myName()}` : '✏️ Your name';
  $('hello').textContent = myName() ? `${greeting()}, ${myName()}! 👋` : `${greeting()}! 👋`;
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// ---------- Draw the list on the screen ----------
function render() {
  const need = items.filter((i) => !i.done).sort((a, b) => a.addedAt - b.addedAt);
  const got = items.filter((i) => i.done).sort((a, b) => (a.doneAt || 0) - (b.doneAt || 0));

  needList.replaceChildren(...need.map(row));
  gotList.replaceChildren(...got.map(row));

  $('need-count').textContent = need.length;
  $('got-count').textContent = got.length;
  $('need-count').hidden = need.length === 0;
  $('need-empty').hidden = need.length > 0;
  $('edit-tip').hidden = need.length === 0;
  $('trolley-section').hidden = got.length === 0;

  // The friendly line under the title.
  let summary;
  if (need.length === 0 && got.length > 0) summary = 'All done! Everything’s in the trolley 🎉';
  else if (need.length === 0) summary = 'Nothing to buy right now ✨';
  else if (need.length === 1) summary = 'Just 1 thing to grab';
  else summary = `${need.length} things to grab`;
  $('summary').textContent = summary;
}

// One line of the list. Uses textContent (never innerHTML) so whatever
// someone types is always shown as plain words.
function row(item) {
  const li = document.createElement('li');
  if (item.done) li.className = 'done';
  // Each person's items get their own colour stripe.
  if (item.addedBy) li.style.setProperty('--person', colourFor(item.addedBy));

  const pic = document.createElement('div');
  pic.className = 'pic';
  pic.textContent = pictureFor(item.name);
  pic.setAttribute('aria-hidden', 'true');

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
    const who = document.createElement('b');
    who.textContent = item.addedBy;
    by.append(who, ` · ${whenText(item.addedAt)}`);
    what.append(by);
  }

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove';
  remove.textContent = '×';
  remove.setAttribute('aria-label', `Remove ${item.name}`);
  remove.addEventListener('click', () => store.remove(item.id));

  li.append(pic, what, tick, remove);
  onHold(what, li, () => openEdit(item));
  return li;
}

// ---------- Press and hold an item to change it ----------
// Holding for half a second opens the edit box. Moving your finger (to
// scroll) cancels it. On a computer, double-click does the same.
function onHold(el, li, action) {
  let timer = null, startX = 0, startY = 0;
  const stop = () => { clearTimeout(timer); timer = null; li.classList.remove('holding'); };
  el.addEventListener('pointerdown', (e) => {
    startX = e.clientX; startY = e.clientY;
    li.classList.add('holding');
    timer = setTimeout(() => { stop(); navigator.vibrate?.(15); action(); }, 500);
  });
  el.addEventListener('pointermove', (e) => {
    if (timer && Math.hypot(e.clientX - startX, e.clientY - startY) > 10) stop();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => el.addEventListener(t, stop));
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('dblclick', action);
}

let editing = null;
function openEdit(item) {
  editing = item.id;
  $('edit-pic').textContent = pictureFor(item.name);
  $('edit-name').value = item.name;
  $('edit-qty').value = item.qty || '';
  $('edit-dialog').returnValue = '';
  $('edit-dialog').showModal();
  $('edit-name').focus();
}
$('edit-name').addEventListener('input', () => {
  $('edit-pic').textContent = pictureFor($('edit-name').value);
});
$('edit-dialog').addEventListener('close', () => {
  const item = items.find((i) => i.id === editing);
  editing = null;
  if ($('edit-dialog').returnValue !== 'save' || !item) return;
  const name = $('edit-name').value.trim();
  const qty = $('edit-qty').value.trim();
  if (name && (name !== item.name || qty !== (item.qty || ''))) store.update(item.id, { name, qty });
});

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
  if (store.mode === 'shared') { $('share').hidden = false; $('show-qr').hidden = false; }
  if (!myName()) askName();
  offerInstall();
}

// ---------- "Put it on your home screen" steps ----------
// Shown once until someone taps "Got it", and never once the app has
// been opened from the home screen. The link at the bottom brings it back.
function offerInstall() {
  const onHomeScreen = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (onHomeScreen) return;
  $('install-help').hidden = false;
  if (!localStorage.getItem('shopping-list-install-seen')) $('install').hidden = false;
}

function showSteps(os) {
  document.querySelectorAll('#install [data-os]').forEach((el) => {
    if (el.tagName === 'OL') el.hidden = el.dataset.os !== os;
    else el.setAttribute('aria-selected', el.dataset.os === os);
  });
}
// Start on the right tab for this phone.
showSteps(/Android/i.test(navigator.userAgent) ? 'android' : 'iphone');
document.querySelectorAll('#install [role=tab]').forEach((tab) =>
  tab.addEventListener('click', () => showSteps(tab.dataset.os)));

function hideSteps() {
  $('install').hidden = true;
  localStorage.setItem('shopping-list-install-seen', '1');
}
$('install-close').addEventListener('click', hideSteps);
$('install-done').addEventListener('click', hideSteps);
// When Chrome says the app can be installed, offer a one-tap button.
// (index.html catches Chrome's offer in window.installPrompt.)
function showInstallButton() { $('install-now-step').hidden = !window.installPrompt; }
showInstallButton();
window.addEventListener('install-ready', showInstallButton);
$('install-now').addEventListener('click', async () => {
  if (!window.installPrompt) return;
  const offer = window.installPrompt;
  window.installPrompt = null; // Chrome lets each offer be used once
  showInstallButton();
  offer.prompt();
  const { outcome } = await offer.userChoice;
  if (outcome === 'accepted') hideSteps();
});
window.addEventListener('appinstalled', () => {
  window.installPrompt = null;
  $('install-now-step').hidden = true;
  hideSteps();
});
$('install-help').addEventListener('click', () => {
  $('install').hidden = false;
  $('install').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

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

// ---------- QR code of the family link ----------
// The code is drawn on this phone; the link is never sent anywhere to make it.
$('show-qr').addEventListener('click', async () => {
  try {
    const { default: qrcode } = await import('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm');
    const qr = qrcode(0, 'M'); // 0 = pick the size automatically
    qr.addData(shareLink());
    qr.make();
    drawQr(qr, $('qr-canvas'));
    $('qr-dialog').showModal();
  } catch {
    status.textContent = '⚠️ Couldn’t make the QR code. Check your internet, or use Invite family instead.';
  }
});

function drawQr(qr, canvas) {
  const modules = qr.getModuleCount();
  const quiet = 4; // the white border scanners need
  const size = 240 * (window.devicePixelRatio || 1);
  const cell = size / (modules + quiet * 2);
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#2b2d42';
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (qr.isDark(r, c)) {
        // Round to whole pixels so there are no faint lines between squares.
        const x = Math.round((c + quiet) * cell), y = Math.round((r + quiet) * cell);
        ctx.fillRect(x, y, Math.round((c + quiet + 1) * cell) - x, Math.round((r + quiet + 1) * cell) - y);
      }
    }
  }
}

// If saving ever fails (no internet, or the database refuses), say so.
window.addEventListener('unhandledrejection', () => {
  status.textContent = '⚠️ That change didn’t save. Check your internet and try again.';
});

// ---------- Keep the app up to date ----------
// sw.js fetches the newest version whenever the app is opened.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

// Phones often keep an app open in the background for days. When it comes
// back to the front, check whether a newer version has gone live since it
// was loaded, and if so reload, unless someone is in the middle of typing.
async function liveVersion() {
  try {
    const res = await fetch('./', { method: 'HEAD', cache: 'no-store' });
    return res.headers.get('last-modified') || res.headers.get('etag');
  } catch { return null; } // no signal: try again next time
}
let loadedVersion = null;
liveVersion().then((v) => { loadedVersion ??= v; });
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible') return;
  const now = await liveVersion();
  if (!now) return;
  if (!loadedVersion) { loadedVersion = now; return; }
  const busy = nameBox.value || qtyBox.value || document.querySelector('dialog[open]');
  if (now !== loadedVersion && !busy) location.reload();
});

// Refresh the "3 min ago" labels every minute.
setInterval(render, 60000);
