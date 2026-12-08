# Privacy Policy for Pongo Cat Music

**Last Updated:** December 8, 2026

Thank you for using **Pongo Cat Music** ("the Extension"). Your privacy is important to us, and we designed this extension to operate completely locally on your device without collecting, transmitting, or selling any personal data.

## 1. Data Collection and Usage

**Pongo Cat Music does not collect, store on external servers, or share any personal information, browsing history, or user activity.**

To provide its core features, the Extension processes the following information strictly locally within your browser:

* **Media Playback State:** On active `youtube.com` and `music.youtube.com` tabs, the Extension reads basic player states (track title, playback status, duration, current timestamp, volume, and mute status) to synchronize the floating cat animation and mini-player controls.
* **Audio Frequency Analysis:** The Extension uses the browser's Web Audio API locally in real time to detect bass/beat frequencies from active YouTube/YouTube Music videos so Pongo Cat can tap its paws to the rhythm. No audio is recorded, saved, or transmitted.
* **Tab Audible Status:** The Extension checks whether other browser tabs are emitting sound solely to power the optional **Auto-Pause** feature (pausing YouTube playback when another tab plays audio and resuming afterward).
* **Local Preferences & Library:** Your widget screen position, collapsed/expanded state, Auto-Pause setting, Favorite tracks (up to 500 items), and Playback History (up to 100 items) are saved exclusively in your browser's local storage (`chrome.storage.local` and `chrome.storage.session`).

## 2. Permissions Explained

* **`storage`:** Saves your widget layout preferences, Auto-Pause setting, Favorites, and History locally on your device.
* **Host Permissions (`*://www.youtube.com/*`, `*://music.youtube.com/*`):** Enables playback synchronization, volume syncing with YouTube's player, beat detection, and media controls (play, pause, next, previous, seek).
* **Content Script on All Websites (`<all_urls>`):** Injects the isolated Shadow DOM floating Pongo Cat widget so you can view and control your music from any webpage without switching tabs. The Extension does not read or modify the content of non-YouTube pages.

## 3. Third-Party Services & Remote Code

* **No External Servers or Analytics:** The Extension makes zero network requests to external analytics, tracking, or backend servers.
* **No Remote Code:** All scripts, styles, SVG assets, and fonts are bundled directly inside the extension package.

## 4. Data Deletion

You have full control over your local data at any time:
* You can remove individual Favorites or clear your Listening History directly inside the Pongo Cat widget's Library panel.
* Uninstalling the Extension from your browser immediately removes all data stored in `chrome.storage.local` and `chrome.storage.session`.

## 5. Changes to This Privacy Policy

If future updates introduce changes to how data is handled, this Privacy Policy will be updated accordingly with a revised "Last Updated" date.

## 6. Contact

If you have any questions or concerns about this Privacy Policy or the Extension, please open an issue on our official GitHub repository or contact the developer via the support section on the Chrome Web Store listing.