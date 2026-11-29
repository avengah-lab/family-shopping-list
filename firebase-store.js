// Keeps the list in your Firebase database, so the whole family shares it.
// Every phone listens for changes, so when someone adds "eggs" it pops up
// on everyone else's screen within a second or two.

import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {
  initializeFirestore, persistentLocalCache, collection, doc,
  setDoc, updateDoc, deleteDoc, onSnapshot,
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

export function firebaseStore(config, familyCode) {
  const app = initializeApp(config);
  // The local cache keeps a copy on the phone, so the list still opens
  // in a supermarket with bad reception, and catches up when signal returns.
  const db = initializeFirestore(app, { localCache: persistentLocalCache() });
  const items = collection(db, 'families', familyCode, 'items');

  // The item's id becomes the database document's name, so it isn't stored twice.
  const strip = ({ id, ...rest }) => rest;

  return {
    mode: 'shared',
    subscribe(fn, onError) {
      onSnapshot(
        items,
        (snap) => fn(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        (err) => onError?.(err),
      );
    },
    add(item) { return setDoc(doc(items, item.id), strip(item)); },
    update(id, changes) { return updateDoc(doc(items, id), changes); },
    remove(id) { return deleteDoc(doc(items, id)); },
  };
}
