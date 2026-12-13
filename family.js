// The family code: a long secret that decides which list you see.
//
// It travels in the share link, after the "#":
//   https://…/family-shopping-list/#family=abc123…
// The part after "#" is never sent to any web server, and the code is never
// saved in this project's files, so it stays out of GitHub.
//
// The first time someone opens the link, the code is remembered on their
// phone. The code also stays in the address bar, because an iPhone's
// "Add to Home Screen" saves the address as it is, and the home screen app
// doesn't share Safari's memory: without the code it wouldn't find the list.

const KEY = 'shopping-list-family';
const MIN_LENGTH = 24; // must match the security rules in Firebase

export function familyCode() {
  const fromLink = new URLSearchParams(location.hash.slice(1)).get('family');
  if (fromLink && fromLink.length >= MIN_LENGTH && /^[A-Za-z0-9_-]+$/.test(fromLink)) {
    localStorage.setItem(KEY, fromLink);
  }
  const code = localStorage.getItem(KEY) || '';
  if (code && location.hash !== `#family=${code}`) {
    history.replaceState(null, '', `${location.pathname}${location.search}#family=${code}`);
  }
  return code;
}

export function shareLink() {
  const base = location.origin + location.pathname;
  return `${base}#family=${familyCode()}`;
}
