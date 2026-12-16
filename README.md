# 🛒 Family Shopping List

A bright, simple shopping list the whole family shares. When something runs out at home, anyone adds it from their phone. At the supermarket, open the app, see what's needed and tick things off.

## How it works

- **Plain web page:** HTML, CSS and JavaScript, with no build step. It's hosted free on GitHub Pages.
- **Shared list:** stored in a free [Firebase Firestore](https://firebase.google.com/docs/firestore) database. Every phone listens for changes, so new items appear on everyone's screen within a second or two.
- **Private:** each family's list lives under a long secret code. The code travels in the family's share link, after the `#`, and is never stored in this repository. The Firestore security rules refuse any request without a code.

## Files

| File | What it does |
|---|---|
| `index.html` | The page layout |
| `style.css` | Colours, fonts and look |
| `app.js` | Showing the list and handling taps |
| `emoji.js` | The picture for each item, and each person's colour |
| `store.js` | Chooses where the list is saved |
| `firebase-store.js` | Saves and syncs the list through Firebase |
| `family.js` | Handles the secret family code from the share link |
| `config.js` | Firebase connection settings (public by design) |
| `sw.js` | Fetches the newest version of the app each time it opens, and lets it open without signal |
| `manifest.json` | Lets Android phones install the app |
| `icon.svg`, `*.png` | The app's icon |

## Try it locally

```bash
python3 -m http.server 8123
```

Then open http://127.0.0.1:8123/#family=YOUR-FAMILY-CODE
