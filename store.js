// The "store" is where the list is kept.
//
// The rest of the app only ever calls these four things, so it doesn't care
// where the list actually lives:
//   subscribe(fn)       - call fn(items) now, and again whenever the list changes
//   add(item)           - put a new item on the list
//   update(id, changes) - change an item (e.g. tick it off)
//   remove(id)          - take an item off the list

import * as config from './config.js';
import { familyCode } from './family.js';

export async function createStore() {
  if (config.firebase) {
    const code = familyCode();
    if (!code) return { mode: 'no-family' };
    const { firebaseStore } = await import('./firebase-store.js');
    return firebaseStore(config.firebase, code);
  }
  return localStore();
}

// Keeps the list in this browser only ("trial mode").
function localStore() {
  const KEY = 'shopping-list-items';
  const listeners = [];

  const read = () => JSON.parse(localStorage.getItem(KEY) || '[]');
  const tellEveryone = () => listeners.forEach((fn) => fn(read()));
  const write = (items) => {
    localStorage.setItem(KEY, JSON.stringify(items));
    tellEveryone();
  };

  // If the app is open in two tabs, keep them in step.
  window.addEventListener('storage', (e) => { if (e.key === KEY) tellEveryone(); });

  return {
    mode: 'local',
    subscribe(fn) { listeners.push(fn); fn(read()); },
    add(item) { write([...read(), item]); },
    update(id, changes) { write(read().map((i) => (i.id === id ? { ...i, ...changes } : i))); },
    remove(id) { write(read().filter((i) => i.id !== id)); },
  };
}
