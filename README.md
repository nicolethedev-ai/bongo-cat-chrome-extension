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
  * Drag anywhere on screen; snaps neatly to screen edges when minimized into a compact bubble with a quick Play/Pause toggle and live status ring.
  * Isolated via **Shadow DOM** so website styles never break the widget (and widget keystrokes never trigger page shortcuts).
* **Full YouTube & YouTube Music Sync:**
  * Play/Pause, Previous, Next (automatically plays the next recommended video when outside a playlist), Shuffle, Repeat, Seek bar, and Volume/Mute synced directly with YouTube's internal player.
  * Click the track title anytime to jump straight back to the playing YouTube tab.
* **Smart Auto-Pause:** Automatically pauses your YouTube music when another browser tab plays audio and smoothly resumes 1.5 seconds after the other tab goes silent.
* **Built-In Favorites & History:** Save up to **500 favorite tracks** and browse your last **100 played tracks**, stored 100% locally in your browser.
* **DRM-Safe:** Automatically detects DRM-protected media (`mediaKeys`) to ensure playback audio is never muted or interrupted.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Alt + Shift + P` | Play / Pause |
| `Alt + Shift + .` | Next track |
| `Alt + Shift + ,` | Previous track / restart |
| `Alt + Shift + H` | Show / hide Pongo Cat across all tabs |

> **Tip:** You can also bind custom shortcuts for **Shuffle**, **Repeat**, **Mute**, **Favorite**, and **Toggle Auto-Pause** at `chrome://extensions/shortcuts`.

---

## 🛠️ Installation (Developer Mode)

1. Clone or download this repository to your computer.
2. Open `chrome://extensions/` (or `edge://extensions/`) in your browser.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the project root folder containing `manifest.json`.
5. Open any video on [YouTube](https://www.youtube.com) or [YouTube Music](https://music.youtube.com) and start listening!

---

## 📂 Project Structure

```text
pongo-cat-music/
├── manifest.json        # Manifest V3 configuration, permissions, and commands
├── background.js        # Service worker: state sync, auto-pause logic, local library
├── content.js           # Shadow DOM floating widget, animations, YouTube DOM & Web Audio beat analyzer
├── yt-bridge.js         # MAIN-world bridge for syncing volume/mute with YouTube's movie_player API
├── widget.html          # Floating bubble & expanded player card markup + SVG cat artwork
├── widget.css           # Keyframe animations and widget styling
├── fonts/               # Bundled Nunito variable fonts (Latin & Vietnamese)
├── icons/               # Extension toolbar & store icons (16, 32, 48, 128px)
├── PRIVACY.md           # Privacy policy for Chrome Web Store listing
└── README.md            # Project documentation
```

---

## 🔒 Privacy

Pongo Cat Music operates **100% locally**. No browsing data, audio streams, or listening history are ever sent to external servers. See [PRIVACY.md](./PRIVACY.md) for full details.