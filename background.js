// Service worker: gom trạng thái từ các tab YouTube / YouTube Music, phát cho mọi widget, chuyển lệnh về đúng tab
const ports = new Set();
const sources = new Map(); // tabId -> { s: trạng thái, ts: lần báo gần nhất }
const NONE = {
  state: "idle",
  none: true,
  title: "",
  cur: 0,
  dur: 0,
  vol: 80,
  muted: false,
};

async function loadUI() {
  const [html, css] = await Promise.all(
    ["widget.html", "widget.css"].map((f) =>
      fetch(chrome.runtime.getURL(f)).then((r) => r.text()),
    ),
  );
  return { html, css };
}

// Font Nunito đóng gói sẵn trong thư mục fonts/, đọc một lần rồi giữ trong bộ nhớ
const FONT_FILES = [
  {
    file: "fonts/nunito-latin-wght.woff2",
    range:
      "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
  },
  {
    file: "fonts/nunito-vietnamese-wght.woff2",
    range:
      "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB",
  },
];
let fontCache = null;

function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

async function loadFonts() {
  if (fontCache) return fontCache;
  fontCache = await Promise.all(
    FONT_FILES.map(async (f) => {
      const buf = await (
        await fetch(chrome.runtime.getURL(f.file))
      ).arrayBuffer();
      return { data: toBase64(buf), range: f.range };
    }),
  );
  return fontCache;
}

// Ưu tiên tab đang phát; nếu không có thì tab vừa báo gần nhất
function pick() {
  let best = null;
  for (const [id, o] of sources) {
    const score = (o.s.state === "playing" ? 1e15 : 0) + o.ts;
    if (!best || score > best.score) best = { id, o, score };
  }
  return best;
}
function current() {
  const b = pick();
  return b
    ? Object.assign({ tabId: b.id }, b.o.s, { fav: isFav(b.o.s.id) })
    : NONE;
}

let toolbarKey = "";

function updateToolbar(s) {
  const playing = !s.none && s.state === "playing";
  const key = (playing ? "p" : s.none ? "n" : "x") + "|" + (s.title || "");
  if (key === toolbarKey) return;
  toolbarKey = key;
  chrome.action.setBadgeBackgroundColor({ color: "#FF94B2" });
  chrome.action.setBadgeText({ text: playing ? "♪" : "" });
  chrome.action.setTitle({
    title:
      s.none || !s.title ? "Show / hide Pongo Cat" : "Pongo Cat · " + s.title,
  });
}

function broadcast() {
  const s = current();
  ports.forEach((p) => {
    try {
      p.postMessage({ type: "state", s });
    } catch (e) {
      ports.delete(p);
    }
  });
  updateToolbar(s);
}

// Service worker có thể bị Chrome tắt khi rảnh: hỏi lại các tab YouTube để dựng lại trạng thái
async function resync() {
  try {
    const tabs = await chrome.tabs.query({
      url: ["*://www.youtube.com/*", "*://music.youtube.com/*"],
    });
    await Promise.all(
      tabs.map((t) =>
        chrome.tabs.sendMessage(t.id, { type: "resync" }).catch(() => {}),
      ),
    );
    await new Promise((r) => setTimeout(r, 250));
  } catch (e) {}
}

chrome.runtime.onConnect.addListener(async (port) => {
  if (port.name !== "pongo") return;
  ports.add(port);
  port.onDisconnect.addListener(() => ports.delete(port));
  if (!sources.size) await resync();
  try {
    port.postMessage({ type: "state", s: current() });
  } catch (e) {}
  sendLib(port);
  sendStats(port);
});

async function handleCmd(m) {
  if (m.cmd === "open") {
    openTrack(m.url);
    return;
  }
  if (!sources.size) await resync();
  const b = pick();
  if (!b) return;
  if (m.cmd === "fav") {
    toggleFav(b.o.s);
    return;
  }
  if (m.cmd === "focus") {
    chrome.tabs
      .update(b.id, { active: true })
      .then((t) => chrome.windows.update(t.windowId, { focused: true }))
      .catch(() => {});
    return;
  }
  chrome.tabs
    .sendMessage(b.id, {
      type: "ctl",
      cmd: m.cmd,
      time: m.time,
      value: m.value,
    })
    .catch(() => {});
}

chrome.runtime.onMessage.addListener((m, sender, sendResponse) => {
  if (m.type === "report" && sender.tab) {
    const prev = sources.get(sender.tab.id); // bản báo cáo trước, để tính thời gian nghe
    if (m.s.state === "none") sources.delete(sender.tab.id);
    else sources.set(sender.tab.id, { s: m.s, ts: Date.now() });
    // Người dùng tự bấm phát lại trong lúc đang bị tự dừng: tôn trọng, không tự phát lại nữa
    if (
      held &&
      sender.tab.id === held.tabId &&
      m.s.state === "playing" &&
      Date.now() - held.ts > 1500
    ) {
      setHeld(null);
    }
    if (m.s.state === "playing") {
      trackHistory(m.s);
      trackListening(sender.tab.id, prev, m.s);
    }
    broadcast();
  } else if (m.type === "beat" && sender.tab) {
    const b = pick();
    if (b && b.id === sender.tab.id) {
      ports.forEach((p) => {
        try {
          p.postMessage({ type: "beat" });
        } catch (e) {
          ports.delete(p);
        }
      });
    }
  } else if (m.type === "cmd") {
    handleCmd(m);
  } else if (m.type === "lib") {
    libOp(m);
  } else if (m.type === "getUI") {
    loadUI()
      .then(sendResponse)
      .catch(() => sendResponse(null));
    return true; // giữ kênh mở để trả lời bất đồng bộ
  } else if (m.type === "getFonts") {
    loadFonts()
      .then(sendResponse)
      .catch(() => sendResponse([]));
    return true;
  } else if (m.type === "stat") {
    statOp(m);
  } else if (m.type === "skin") {
    skinOp(m);
  } else if (m.type === "getSkins") {
    loadSkinPack()
      .then(sendResponse)
      .catch(() => sendResponse(null));
    return true;
  }
});

chrome.tabs.onRemoved.addListener((id) => {
  if (sources.delete(id)) broadcast();
});

async function toggleHidden() {
  const { hidden = false } = await chrome.storage.local.get("hidden");
  chrome.storage.local.set({ hidden: !hidden });
}

// Nhấn icon trên thanh công cụ = ẩn / hiện mèo ở mọi tab
chrome.action.onClicked.addListener(toggleHidden);

// Phím tắt toàn trình duyệt (khai báo trong manifest "commands").
// Mỗi phím quy về cùng một lệnh mà nút trên khung mèo gửi, nên đi chung đường handleCmd.
const SHORTCUTS = {
  "toggle-play": () => {
    const s = current();
    if (s.none) return null;
    return { cmd: s.state === "playing" ? "pause" : "play" };
  },
  next: () => ({ cmd: "next" }),
  prev: () => ({ cmd: "prev" }),
  shuffle: () => ({ cmd: "shuffle" }),
  repeat: () => ({ cmd: "repeat" }),
  fav: () => ({ cmd: "fav" }),
  mute: () => {
    const s = current();
    if (s.none) return null;
    return { cmd: "mute", value: !s.muted };
  },
};

chrome.commands.onCommand.addListener(async (name) => {
  if (name === "toggle-cat") {
    toggleHidden();
    return;
  }
  if (name === "toggle-autopause") {
    const { autoPause = true } = await chrome.storage.local.get("autoPause");
    chrome.storage.local.set({ autoPause: !autoPause });
    return;
  }
  const build = SHORTCUTS[name];
  if (!build) return;
  // Service worker vừa thức dậy thì chưa biết tab nào đang phát: hỏi lại trước khi quyết định
  if (!sources.size) await resync();
  const m = build();
  if (m) handleCmd(m);
});

/* ===== Tự dừng nhạc khi tab khác phát tiếng, hết tiếng thì phát lại =====
   "held" = tab nhạc do CHÍNH extension này dừng. Chỉ những tab ta dừng mới được tự phát lại,
   nhạc bạn tự dừng thì để yên. Lưu trong storage.session vì service worker có thể bị tắt giữa chừng. */
const RESUME_DELAY = 1500; // chờ tab kia im hẳn rồi mới phát lại, tránh giật khi có khoảng lặng ngắn
let held = null; // { tabId, ts }
let resumeTimer = null;
const heldReady = chrome.storage.session
  .get("held")
  .then((r) => {
    held = r.held || null;
  })
  .catch(() => {});

function setHeld(h) {
  held = h;
  return (
    h
      ? chrome.storage.session.set({ held: h })
      : chrome.storage.session.remove("held")
  ).catch(() => {});
}

function ctl(tabId, cmd) {
  chrome.tabs.sendMessage(tabId, { type: "ctl", cmd }).catch(() => {});
}

// Tab đang phát tiếng mà không phải tab YouTube đã báo cho mình (tức không phải nguồn nhạc)
async function otherAudible() {
  const tabs = await chrome.tabs.query({ audible: true });
  return tabs.filter((t) => !sources.has(t.id));
}

async function evaluate() {
  await heldReady;
  clearTimeout(resumeTimer);
  const { autoPause = true } = await chrome.storage.local.get("autoPause");
  if (!autoPause) return;
  if (!sources.size) await resync();

  if ((await otherAudible()).length) {
    if (held) return; // đã dừng rồi
    const b = pick();
    if (b && b.o.s.state === "playing") {
      await setHeld({ tabId: b.id, ts: Date.now() });
      ctl(b.id, "pause");
    }
  } else if (held) {
    resumeTimer = setTimeout(async () => {
      if ((await otherAudible()).length || !held) return; // lại có tiếng, hoặc người dùng đã tự phát
      const { tabId } = held;
      await setHeld(null);
      ctl(tabId, "play");
    }, RESUME_DELAY);
  }
}

// tab.audible không cần quyền "tabs"
chrome.tabs.onUpdated.addListener((id, change) => {
  if ("audible" in change) evaluate();
});
chrome.tabs.onRemoved.addListener(async (id) => {
  await heldReady;
  if (held && held.tabId === id) setHeld(null);
  evaluate();
});

/* ===== Lịch sử + bài yêu thích (lưu cục bộ trong chrome.storage.local) ===== */
const HISTORY_MAX = 100;
const FAVS_MAX = 500;
const YT_HOSTS = new Set(["www.youtube.com", "music.youtube.com"]);
const lib = { favs: [], history: [] };
const libReady = chrome.storage.local
  .get(["favs", "history"])
  .then((r) => {
    lib.favs = r.favs || [];
    lib.history = r.history || [];
    broadcast(); // trạng thái nay đã biết bài nào được yêu thích
  })
  .catch(() => {});
let libChain = libReady;
let lastLoggedId = "";

function isFav(id) {
  return !!id && lib.favs.some((f) => f.id === id);
}

async function sendLib(p) {
  await libReady;
  const msg = { type: "lib", favs: lib.favs, history: lib.history };
  for (const t of p ? [p] : [...ports]) {
    try {
      t.postMessage(msg);
    } catch (e) {
      ports.delete(t);
    }
  }
}

// Mọi thay đổi xếp hàng qua một chuỗi promise để không ghi chồng lên nhau
function mutateLib(fn) {
  libChain = libChain
    .then(async () => {
      if (fn(lib) === false) return;
      await chrome.storage.local.set({
        favs: lib.favs,
        history: lib.history,
      });
      sendLib();
      broadcast();
    })
    .catch(() => {});
}

const entry = (s) => ({
  id: s.id,
  title: s.title || s.id,
  url: s.url,
  ts: Date.now(),
});

// Chỉ ghi khi đã nghe >= 5 giây: bài bấm qua nhanh không vào lịch sử,
// và lúc đó tiêu đề của YouTube đã kịp cập nhật theo bài mới
function trackHistory(s) {
  if (!s.id || !s.url || s.state !== "playing" || s.cur < 5) return;
  if (s.id === lastLoggedId) return;
  lastLoggedId = s.id;
  mutateLib((l) => {
    l.history = [entry(s), ...l.history.filter((h) => h.id !== s.id)].slice(
      0,
      HISTORY_MAX,
    );
  });
}

function toggleFav(s) {
  if (!s.id || !s.url) return;
  mutateLib((l) => {
    if (l.favs.some((f) => f.id === s.id))
      l.favs = l.favs.filter((f) => f.id !== s.id);
    else l.favs = [entry(s), ...l.favs].slice(0, FAVS_MAX);
  });
}

function libOp(m) {
  if (m.list !== "favs" && m.list !== "history") return;
  mutateLib((l) => {
    if (m.op === "remove") l[m.list] = l[m.list].filter((x) => x.id !== m.id);
    else if (m.op === "clear" && m.list === "history") l.history = [];
    else return false;
  });
}

// Mở bài trong chính tab đang nghe nhạc (không đẻ thêm tab); chưa có thì mở tab mới
async function openTrack(url) {
  let u;
  try {
    u = new URL(url);
  } catch (e) {
    return;
  }
  if (u.protocol !== "https:" || !YT_HOSTS.has(u.hostname)) return;
  if (!sources.size) await resync();
  const b = pick();
  if (b) {
    try {
      await chrome.tabs.update(b.id, { url: u.href });
      return;
    } catch (e) {}
  }
  chrome.tabs.create({ url: u.href });
}

/* ===== Thống kê: thời gian nghe, số lần xoa đầu, streak theo ngày ===== */
const STAT_MIN_DAY_MS = 60000; // một ngày chỉ vào streak khi nghe >= 1 phút
const STAT_TICK_CAP = 3000; // mỗi nhịp báo cáo cộng tối đa 3 giây, tránh cộng nhầm khoảng trống
const stats = { total: 0, pets: 0, days: {} }; // days: { "YYYY-MM-DD": ms đã nghe }
let statsLoaded = false;
const statsReady = chrome.storage.local
  .get("stats")
  .then((r) => {
    const s = r.stats || {};
    stats.total = s.total || 0;
    stats.pets = s.pets || 0;
    stats.days = s.days || {};
    const cutoff = Date.now() - 400 * 864e5; // bỏ ngày quá cũ cho dữ liệu khỏi phình
    for (const k of Object.keys(stats.days))
      if (new Date(k).getTime() < cutoff) delete stats.days[k];
    statsLoaded = true;
  })
  .catch(() => {});

const dayKey = (d = new Date()) => d.toLocaleDateString("sv-SE"); // YYYY-MM-DD theo giờ máy

function streakOf(days) {
  const d = new Date();
  d.setHours(12, 0, 0, 0); // giữa trưa để đổi giờ mùa hè không làm lệch ngày
  if ((days[dayKey(d)] || 0) < STAT_MIN_DAY_MS) d.setDate(d.getDate() - 1); // hôm nay chưa đủ thì tính chuỗi đến hôm qua
  let n = 0;
  while ((days[dayKey(d)] || 0) >= STAT_MIN_DAY_MS) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

async function sendStats(p) {
  await Promise.all([statsReady, skinReady]);
  await checkUnlocks();
  const msg = {
    type: "stats",
    total: stats.total,
    today: stats.days[dayKey()] || 0,
    pets: stats.pets,
    streak: streakOf(stats.days),
    unlocked: skinState.unlocked,
    equip: skinState.equip,
  };
  for (const t of p ? [p] : [...ports]) {
    try {
      t.postMessage(msg);
    } catch (e) {
      ports.delete(t);
    }
  }
}

// Gom ghi: tối đa 1 lần / 5 giây, đồng thời đẩy số mới cho các widget đang mở
let statsTimer = null;
function statsDirty() {
  if (statsTimer) return;
  statsTimer = setTimeout(async () => {
    statsTimer = null;
    try {
      await chrome.storage.local.set({ stats });
    } catch (e) {}
    sendStats();
  }, 5000);
}

// prev = bản báo cáo trước của cùng tab. Chỉ tính tab đang được chọn làm nguồn nhạc,
// nên hai tab cùng phát cũng không bị cộng đôi.
function trackListening(tabId, prev, s) {
  if (!statsLoaded || !prev) return;
  if (prev.s.state !== "playing" || s.state !== "playing") return;
  const b = pick();
  if (!b || b.id !== tabId) return;
  const dt = Math.min(Date.now() - prev.ts, STAT_TICK_CAP);
  if (dt <= 0) return;
  stats.total += dt;
  const k = dayKey();
  stats.days[k] = (stats.days[k] || 0) + dt;
  statsDirty();
}

function statOp(m) {
  if (m.op === "pet" && statsLoaded) {
    stats.pets++;
    statsDirty();
    sendStats();
  }
}

/* ===== Skin & phụ kiện: file SVG trong skins/, mở khóa theo thống kê ===== */
const DEFAULT_EQUIP = { fur: "classic", head: null, face: null };
const skinState = { unlocked: [], equip: { ...DEFAULT_EQUIP } };
const skinReady = chrome.storage.local
  .get("skins")
  .then((r) => {
    const s = r.skins || {};
    skinState.unlocked = s.unlocked || [];
    skinState.equip = Object.assign({}, DEFAULT_EQUIP, s.equip);
  })
  .catch(() => {});
const saveSkins = () =>
  chrome.storage.local.set({ skins: skinState }).catch(() => {});

// catalog.json liệt kê các skin: id, tên, slot (fur / head / face), file SVG, điều kiện mở khóa.
// Thêm skin mới = bỏ file SVG vào skins/ rồi thêm một dòng vào catalog.json.
let catalogP = null;
function loadCatalog() {
  if (!catalogP)
    catalogP = fetch(chrome.runtime.getURL("skins/catalog.json"))
      .then((r) => r.json())
      .catch(() => {
        catalogP = null;
        return [];
      });
  return catalogP;
}

let skinPackCache = null;
async function loadSkinPack() {
  if (skinPackCache) return skinPackCache;
  const catalog = await loadCatalog();
  const files = {};
  await Promise.all(
    catalog
      .filter((c) => c.file)
      .map(async (c) => {
        try {
          const r = await fetch(chrome.runtime.getURL("skins/" + c.file));
          files[c.id] = await r.text();
        } catch (e) {}
      }),
  );
  if (catalog.length) skinPackCache = { catalog, files };
  return { catalog, files };
}

function meets(u) {
  if (!u) return true; // skin mặc định
  const v =
    u.kind === "hours"
      ? stats.total / 3.6e6
      : u.kind === "streak"
        ? streakOf(stats.days)
        : stats.pets;
  return v >= u.n;
}

// Mở khóa là vĩnh viễn: đã mở rồi thì streak đứt hay xóa dữ liệu cũng không mất
async function checkUnlocks() {
  await skinReady;
  if (!statsLoaded) return;
  const catalog = await loadCatalog();
  const fresh = [];
  let changed = false;
  for (const c of catalog) {
    if (skinState.unlocked.includes(c.id) || !meets(c.unlock)) continue;
    skinState.unlocked.push(c.id);
    changed = true;
    if (c.unlock) fresh.push(c.id); // skin mặc định thì không cần báo
  }
  if (!changed) return;
  await saveSkins();
  if (!fresh.length) return;
  for (const p of [...ports]) {
    try {
      p.postMessage({ type: "unlocked", ids: fresh });
    } catch (e) {
      ports.delete(p);
    }
  }
}

async function skinOp(m) {
  if (m.op !== "equip") return;
  await skinReady;
  if (!["fur", "head", "face"].includes(m.slot)) return;
  if (m.id === null) {
    if (m.slot === "fur") return; // màu lông luôn phải có một cái
  } else {
    const catalog = await loadCatalog();
    const c = catalog.find((x) => x.id === m.id && x.slot === m.slot);
    if (!c || !skinState.unlocked.includes(c.id)) return; // chưa mở khóa thì không cho mặc
  }
  skinState.equip[m.slot] = m.id;
  await saveSkins();
  sendStats();
}
