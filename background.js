// Service worker: gom trạng thái từ các tab YouTube / YouTube Music, phát cho mọi widget, chuyển lệnh về đúng tab
const ports = new Set();
const sources = new Map(); // tabId -> { s: trạng thái, ts: lần báo gần nhất }
const NONE = { state: 'idle', none: true, title: '', cur: 0, dur: 0, vol: 80, muted: false };

async function loadUI() {
  const [html, css] = await Promise.all(
    ['widget.html', 'widget.css'].map((f) => fetch(chrome.runtime.getURL(f)).then((r) => r.text()))
  );
  return { html, css };
}

// Ưu tiên tab đang phát; nếu không có thì tab vừa báo gần nhất
function pick() {
  let best = null;
  for (const [id, o] of sources) {
    const score = (o.s.state === 'playing' ? 1e15 : 0) + o.ts;
    if (!best || score > best.score) best = { id, o, score };
  }
  return best;
}
function current() {
  const b = pick();
  return b ? Object.assign({ tabId: b.id }, b.o.s) : NONE;
}

let toolbarKey = '';

function updateToolbar(s) {
  const playing = !s.none && s.state === 'playing';
  const key = (playing ? 'p' : s.none ? 'n' : 'x') + '|' + (s.title || '');
  if (key === toolbarKey) return;
  toolbarKey = key;
  chrome.action.setBadgeBackgroundColor({ color: '#FF94B2' });
  chrome.action.setBadgeText({ text: playing ? '♪' : '' });
  chrome.action.setTitle({ title: s.none || !s.title ? 'Show / hide Bongo Cat' : 'Bongo Cat · ' + s.title });
}

function broadcast() {
  const s = current();
  ports.forEach((p) => { try { p.postMessage({ type: 'state', s }); } catch (e) { ports.delete(p); } });
  updateToolbar(s); 
}

// Service worker có thể bị Chrome tắt khi rảnh: hỏi lại các tab YouTube để dựng lại trạng thái
async function resync() {
  try {
    const tabs = await chrome.tabs.query({ url: ['*://www.youtube.com/*', '*://music.youtube.com/*'] });
    await Promise.all(tabs.map((t) => chrome.tabs.sendMessage(t.id, { type: 'resync' }).catch(() => {})));
    await new Promise((r) => setTimeout(r, 250));
  } catch (e) {}
}

chrome.runtime.onConnect.addListener(async (port) => {
  if (port.name !== 'bongo') return;
  ports.add(port);
  port.onDisconnect.addListener(() => ports.delete(port));
  if (!sources.size) await resync();
  try { port.postMessage({ type: 'state', s: current() }); } catch (e) {}
});

async function handleCmd(m) {
  if (!sources.size) await resync();
  const b = pick();
  if (!b) return;
  if (m.cmd === 'focus') {
    chrome.tabs.update(b.id, { active: true })
      .then((t) => chrome.windows.update(t.windowId, { focused: true }))
      .catch(() => {});
    return;
  }
  chrome.tabs.sendMessage(b.id, { type: 'ctl', cmd: m.cmd, time: m.time, value: m.value }).catch(() => {});
}

chrome.runtime.onMessage.addListener((m, sender, sendResponse) => {
  if (m.type === 'report' && sender.tab) {
    if (m.s.state === 'none') sources.delete(sender.tab.id);
    else sources.set(sender.tab.id, { s: m.s, ts: Date.now() });
    broadcast();
  } else if (m.type === 'beat' && sender.tab) {
    const b = pick();
    if (b && b.id === sender.tab.id) {
      ports.forEach((p) => { try { p.postMessage({ type: 'beat' }); } catch (e) { ports.delete(p); } });
    }
  } else if (m.type === 'cmd') {
    handleCmd(m);
  }
  else if (m.type === 'getUI') {
      loadUI().then(sendResponse).catch(() => sendResponse(null));
    return true; // giữ kênh mở để trả lời bất đồng bộ
  }
});

chrome.tabs.onRemoved.addListener((id) => { if (sources.delete(id)) broadcast(); });

// Nhấn icon trên thanh công cụ = ẩn / hiện mèo ở mọi tab
chrome.action.onClicked.addListener(async () => {
  const { hidden = false } = await chrome.storage.local.get('hidden');
  chrome.storage.local.set({ hidden: !hidden });
});
