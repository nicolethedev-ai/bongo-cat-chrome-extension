# 🐾 Pongo Cat Music

A cute, interactive floating **Pongo Cat** browser extension that lives on every tab and jams along in real time to whatever you're listening to on **YouTube** and **YouTube Music**.

---

## ✨ Features

* **Real-Time Beat-Synced Animation:** Analyzes low-frequency audio (bass & drums) from your active YouTube / YouTube Music tab via the Web Audio API so Pongo Cat taps its paws on the desk to the beat.
* **Interactive Companion:**
  * Hover or click on Pongo Cat's head to pet it—watch it tilt its head, wiggle its ears, and float little hearts (`♥`).
  * Click the left or right side of the desk to manually tap its paws.
  * Expressive moods: natural blinking, head-bobbing while listening, and drowsy napping (`zZ`) when paused or idle.
* **Floating Collapsible Mini-Player:**
  * Drag anywhere on screen; snaps neatly to screen edges when minimized into a compact bubble with a quick Play/Pause toggle and live status ring. The position is remembered.
  * Isolated via **Shadow DOM** so website styles never break the widget (and widget keystrokes never trigger page shortcuts).
* **Full YouTube & YouTube Music Sync:**
  * Play/Pause, Previous, Next (automatically plays the next recommended video when outside a playlist), Shuffle, Repeat, Seek bar, and Volume/Mute synced directly with YouTube's internal player.
  * Click the track title anytime to jump straight back to the playing YouTube tab.
  * With several YouTube tabs open, Pongo controls the one that is currently playing.
* **Toolbar Integration:** The extension icon shows a `♪` badge while music is playing and the current track in its tooltip. Click it to show or hide the cat on every tab.
* **Smart Auto-Pause:** Automatically pauses your YouTube music when another browser tab plays audio and smoothly resumes 1.5 seconds after the other tab goes silent. It only resumes music that *it* paused, and if you press play yourself in the meantime it leaves you alone.
* **Built-In Favorites & History:** Save up to **500 favorite tracks** and browse your last **100 played tracks**, stored 100% locally in your browser. A track is added to history after 5 seconds of listening, so skipped tracks don't clutter it. Click any entry to play it in the tab you already use for music.
* **Stats & Streaks:** Total listening time, listening time today, number of head pats, and a daily listening streak.
* **Unlockable Skins & Accessories:** Nine skins drawn as plain SVG files unlock as your stats grow. See [Skins & Accessories](#-skins--accessories).
* **DRM-Safe:** Automatically detects DRM-protected media (`mediaKeys`) to ensure playback audio is never muted or interrupted.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Alt + Shift + P` | Play / Pause |
| `Alt + Shift + .` | Next track |
| `Alt + Shift + ,` | Previous track / restart |
| `Alt + Shift + H` | Show / hide Pongo Cat across all tabs |

> **Tip:** Chrome allows an extension at most four default shortcuts, so the rest are unbound. You can bind custom shortcuts for **Shuffle**, **Repeat**, **Mute**, **Favorite**, and **Toggle Auto-Pause** at `chrome://extensions/shortcuts`.

---

## 🛠️ Installation (Developer Mode)

1. Clone or download this repository to your computer.
2. Open `chrome://extensions/` (or `edge://extensions/`) in your browser.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the project root folder containing `manifest.json`.
5. Open any video on [YouTube](https://www.youtube.com) or [YouTube Music](https://music.youtube.com) and start listening!

> **Requires Chrome 111 or newer** (needed for the content script that runs in the page's main world to sync volume).
> After editing any file, click the reload icon on the extension's card **and reload your YouTube tabs**. Tabs that are already open keep running the old content script.

---

## 🎨 Skins & Accessories

Skins are SVG files in `skins/`, listed in `skins/catalog.json`. Open the library panel (list button next to the volume slider) and pick the **Skins** tab to see what you have and how far you are from the rest. Unlocks are permanent: a broken streak never takes a skin away.

| Slot | Skin | Unlock |
| :--- | :--- | :--- |
| Fur | Classic | Always available |
| Fur | Ginger | 2 hours listened |
| Fur | Grey tabby | 3-day streak |
| Fur | Sakura | 30 head pats |
| Head | Headphones | 5 hours listened |
| Head | Bow | 10 head pats |
| Head | Crown | 7-day streak |
| Face | Round glasses | 10 hours listened |
| Face | Sunglasses | 5-day streak |

A day counts toward the streak when you listen for at least one minute.

### Adding a skin

All skins are drawn in the cat's coordinate space (`viewBox="0 0 360 215"`).

1. Create the SVG file in `skins/`.
2. Add an entry to `skins/catalog.json`:

```json
{ "id": "ginger", "name": "Ginger", "slot": "fur", "file": "fur-ginger.svg",
  "unlock": { "kind": "hours", "n": 2 } }
```

* `slot` is `fur`, `head` or `face`.
* `unlock.kind` is `hours` (listening time), `streak` (consecutive days) or `pets` (head pats). Use `"unlock": null` for a skin that is always available.
* A **fur** skin sets its colors with CSS variables on the root `<svg>`, for example `style="--fur:#FFC98B;--ear:#FFB08A;--cheek:#FF9A7A"`. Any shapes inside it, such as stripes, are drawn over the body and under the face.
* A **head** accessory is drawn on top of the head and stays still with it. A **face** accessory is drawn inside the face group, so it bobs with the music.
* `<script>` and `<foreignObject>` elements are stripped when a skin is loaded. Avoid using exactly `#FFFFFF` or `#FFC2D4` as fills in accessories, because the fur theming selects those two colors.

> **Tip:** To test a skin without waiting for the unlock, lower its `n` in `catalog.json` and reload the extension.

---

## 🧠 How It Works

```text
 YouTube / YouTube Music tab                    Any page
┌──────────────────────────────┐        ┌───────────────────────┐
│ content.js (controller part) │        │ content.js (widget)   │
│  reads <video>, sends reports│        │  Shadow DOM cat card  │
│ yt-bridge.js (page world)    │        │  connects via a port  │
│  talks to the YouTube player │        └──────────▲────────────┘
└───────────────┬──────────────┘                   │ state, beat, lib,
                │ report / beat                    │ stats, unlocked
                ▼                                  │
        ┌───────────────────────────────────────────────┐
        │ background.js (service worker)                │
        │  merges tab states, picks the active source,  │
        │  broadcasts to every widget, routes commands, │
        │  owns favorites / history / stats / skins     │
        └───────────────────────────────────────────────┘
```

* **`background.js`** is the single source of truth. It collects a state report from each YouTube tab, chooses the tab that is playing (otherwise the most recent one), and pushes the result to the widget in every tab. Commands from the widget and from keyboard shortcuts go through the same `handleCmd` path and are forwarded to the right tab. It also loads the UI files, fonts and skins on behalf of content scripts, and re-syncs with open YouTube tabs when Chrome wakes the service worker.
* **`content.js`** does two jobs depending on the page. On every page it builds the widget inside a shadow root. On YouTube pages it also finds the `<video>` element, reports its state, analyzes the audio for beats, and executes commands.
* **`yt-bridge.js`** runs in the page's main world, where it can call the YouTube player API (`getVolume`, `setVolume`, `mute`, …). YouTube keeps its own volume value and re-applies it on track change, so setting `video.volume` directly would drift out of sync. The bridge talks to `content.js` with `window.postMessage`.

### Messages

| Direction | Type | Purpose |
| :--- | :--- | :--- |
| content → background | `report`, `beat` | Player state and beat pulses from a YouTube tab |
| content → background | `cmd` | Player commands: `play`, `pause`, `next`, `prev`, `seek`, `volume`, `mute`, `shuffle`, `repeat`, `focus`, `fav`, `open` |
| content → background | `lib`, `stat`, `skin` | Remove or clear library items, count a head pat, equip a skin |
| content → background | `getUI`, `getFonts`, `getSkins` | Load widget files, fonts and the skin pack |
| background → widget (port `pongo`) | `state`, `beat`, `lib`, `stats`, `unlocked` | Player state, beats, favorites and history, stats with unlocked and equipped skins, a "new skin unlocked" notice |

---

## 💾 Stored Data

Everything lives in the browser's extension storage on your machine.

| Key | Where | Content |
| :--- | :--- | :--- |
| `hidden` | `storage.local` | Whether the cat is hidden |
| `autoPause` | `storage.local` | Auto-pause on or off (default on) |
| `favs`, `history` | `storage.local` | Saved tracks: `{ id, title, url, ts }` |
| `stats` | `storage.local` | `{ total, pets, days }`, with listening time in milliseconds per day |
| `skins` | `storage.local` | Unlocked skin ids and the equipped skin per slot |
| widget position | `storage.local` | Where the cat was left and whether the card is open |
| `held` | `storage.session` | The tab that auto-pause paused, so it survives a service-worker restart |

---

## 📂 Project Structure

```text
pongo-cat-music/
├── manifest.json        # Manifest V3 configuration, permissions, and commands
├── background.js        # Service worker: state sync, auto-pause logic, local library, stats, skin unlocks
├── content.js           # Shadow DOM floating widget, animations, YouTube DOM & Web Audio beat analyzer
├── yt-bridge.js         # MAIN-world bridge for syncing volume/mute with YouTube's movie_player API
├── widget.html          # Floating bubble & expanded player card markup + SVG cat artwork
├── widget.css           # Keyframe animations and widget styling
├── fonts/               # Bundled Nunito variable fonts (Latin & Vietnamese)
├── icons/               # Extension toolbar & store icons (16, 32, 48, 128px)
├── skins/
│   ├── catalog.json     # Skin list, slots, and unlock rules
│   └── *.svg            # One file per skin or accessory
├── PRIVACY.md           # Privacy policy for Chrome Web Store listing
└── README.md            # Project documentation
```

---

## ⚠️ Known Limitations

* Only YouTube and YouTube Music are supported.
* The volume slider controls the YouTube player. Chrome extensions cannot read or change the operating system's volume, so the sound you hear is the player volume multiplied by your system volume.
* Favorites and history work for videos with a `v=` parameter in the URL. Shorts are not saved.
* The player buttons are found with CSS selectors. If YouTube changes its markup, some controls may need their selectors updated.
* When auto-pause resumes music, Chrome may block playback if the tab has been inactive for a long time. In that case the track stays paused.
* Listening time counts any time the video is playing, including ads. Stats only start counting from the moment the feature was installed.
* The cat cannot appear on Chrome's internal pages (`chrome://…`) or the Web Store.

---

## 🔒 Privacy

Pongo Cat Music operates **100% locally**. No browsing data, audio streams, or listening history are ever sent to external servers. See [PRIVACY.md](./PRIVACY.md) for full details.

| Permission | Why |
| :--- | :--- |
| `storage` | Saves settings, favorites, history, stats, and unlocked skins locally. |
| Host access to `youtube.com` and `music.youtube.com` | Reads the player state and sends it commands. |
| Content script on all pages | So the cat can appear on whatever page you are on. |

The `tabs` permission is **not** requested: auto-pause only uses the `audible` flag that Chrome exposes without it.
