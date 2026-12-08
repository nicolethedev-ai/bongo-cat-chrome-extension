// [VOL-SYNC] Chạy ở MAIN world của YouTube / YouTube Music (khai báo trong manifest).
// Lý do: content.js chạy ở "isolated world" nên không gọi được API của player YouTube.
// YouTube giữ âm lượng riêng của nó (movie_player.getVolume/setVolume, lưu vào localStorage)
// và áp lại khi chuyển bài, nên chỉnh thẳng video.volume sẽ bị ghi đè và lệch với thanh âm lượng của YouTube.
// File này làm cầu nối: nhận lệnh từ content.js, gọi player, và báo ngược lại mỗi khi âm lượng đổi.
(() => {
  if (window.top !== window.self || window.__pongoBridge) return;
  window.__pongoBridge = true;

  const player = () => {
    const p = document.getElementById("movie_player");
    return p && typeof p.getVolume === "function" ? p : null;
  };

  let last = "";
  function post(force) {
    const msg = { tag: "pongo:res", vol: null, muted: false };
    const p = player();
    if (p) {
      try {
        msg.vol = Math.round(p.getVolume());
        msg.muted = !!p.isMuted();
      } catch (err) {}
    }
    const key = msg.vol + "|" + msg.muted;
    if (!force && key === last) return;
    last = key;
    window.postMessage(msg, "*");
  }

  window.addEventListener("message", (e) => {
    const d = e.data;
    if (e.source !== window || !d || d.tag !== "pongo:req") return;
    const p = player();
    if (p) {
      try {
        if (d.op === "volume") {
          p.setVolume(d.value);
          if (d.value > 0 && p.isMuted()) p.unMute();
        } else if (d.op === "mute") {
          if (d.value) p.mute();
          else p.unMute();
        }
      } catch (err) {}
    }
    post(true);
  });

  // Người dùng kéo thanh âm lượng của YouTube, hoặc YouTube tự áp lại âm lượng khi sang bài mới
  setInterval(() => post(false), 400);
  post(true);
})();