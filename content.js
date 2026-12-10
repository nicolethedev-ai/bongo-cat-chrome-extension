(async () => {
  if (window.top !== window.self || window.__pongoCat) return;
  window.__pongoCat = true;

  // HTML + CSS nằm ở widget.html / widget.css, background đọc giúp
  let ui = null;
  try {
    ui = await chrome.runtime.sendMessage({ type: "getUI" });
  } catch (e) {}
  if (!ui || !ui.html) return;

  const host = document.createElement("div");
  host.id = "pongo-cat-host";
  host.style.cssText = "all:initial";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML =
    "<style>" +
    ui.css +
    "\n/*# sourceURL=pongo-widget.css */</style>" +
    ui.html;
  document.documentElement.appendChild(host);
  const $ = (id) => shadow.getElementById(id);
  // Không để phím gõ trong widget lọt ra làm kích hoạt phím tắt của trang
  ["keydown", "keyup", "keypress"].forEach((t) =>
    $("pongo").addEventListener(t, (e) => e.stopPropagation()),
  );

  const appState = {
    isPlaying: false,
    isDraggingSeek: false,
    volume: 80,
    isMuted: false,
    hasSource: false,
    currentTitle: "",
    beatInterval: null,
    beatStep: 0,
    noteInterval: null,
    manualTapTimers: { left: null, right: null },
    isPetting: false,
    petLeaveTimer: null,
    lastHeartTime: 0,
    lastActivityTime: Date.now(),
    isSleeping: false,
    isMicroNapping: false,
    sleepZInterval: null,
    microNapTimeout: null,
    lastMicroNapTime: 0,
  };

  /* ===== Nhận trạng thái video YouTube đang phát (qua background), gửi lệnh điều khiển ===== */
  const S = {
    state: "idle",
    none: true,
    title: "",
    cur: 0,
    dur: 0,
    vol: 80,
    muted: false,
    t: 0,
  };
  const HINT =
    "Open a YouTube video in any tab and the cat will listen along with you!";
  let port = null;
  let libData = { favs: [], history: [] }; // danh sách yêu thích + lịch sử do background gửi sang
  let libRender = () => {};
  let statsData = null; // thống kê do background gửi sang
  let statsRender = () => {};
  const statMsg = (op) => {
    try {
      chrome.runtime.sendMessage({ type: "stat", op }).catch(() => {});
    } catch (e) {}
  };

  function connect() {
    if (port || !chrome.runtime || !chrome.runtime.id) return; // đã có kết nối thì thôi
    try {
      const p = chrome.runtime.connect({ name: "pongo" });
      port = p;
      p.onMessage.addListener((m) => {
        if (m.type === "state") applyState(m.s);
        else if (m.type === "beat") onBeat();
        else if (m.type === "lib") {
          libData = { favs: m.favs || [], history: m.history || [] };
          libRender();
        } else if (m.type === "stats") {
          statsData = m;
          applySkins();
          statsRender();
        } else if (m.type === "unlocked") {
          const names = m.ids.map(
            (id) =>
              ((skinPack && skinPack.catalog.find((c) => c.id === id)) || {})
                .name || id,
          );
          showAlert("New unlocked: " + names.join(", ") + " 🎉");
          setTimeout(hideAlert, 6000);
        }
      });
      p.onDisconnect.addListener(() => {
        if (port === p) {
          port = null;
          setTimeout(connect, 1500);
        }
      });
    } catch (e) {}
  }

  // Quay lại tab: nối lại với background để lấy ngay trạng thái nhạc mới nhất
  let lastSync = 0;
  function syncNow() {
    const now = Date.now();
    if (now - lastSync < 500) return; // visibilitychange và focus thường bắn gần nhau
    lastSync = now;
    if (port) {
      try {
        port.disconnect();
      } catch (e) {}
      port = null;
    }
    connect();
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncNow();
  });
  window.addEventListener("focus", syncNow);

  function send(cmd, extra) {
    try {
      chrome.runtime
        .sendMessage(Object.assign({ type: "cmd", cmd }, extra || {}))
        .catch(() => {});
    } catch (e) {}
  }

  let fontsRequested = false;
  async function ensureFont() {
    if (fontsRequested) return;
    fontsRequested = true;
    try {
      const fonts = await chrome.runtime.sendMessage({ type: "getFonts" });
      for (const f of fonts || []) {
        const bin = Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0));
        const face = new FontFace("PongoNunito", bin.buffer, {
          weight: "200 1000",
          unicodeRange: f.range,
        });
        document.fonts.add(await face.load());
      }
    } catch (e) {
      fontsRequested = false;
    }
  }

  function setMuteIcon(muted) {
    $("spkOn").classList.toggle("hidden", muted);
    $("spkOff").classList.toggle("hidden", !muted);
    $("spkBody").classList.toggle("off", muted);
  }

  function applyState(s) {
    const was = appState.isPlaying;
    Object.assign(S, { none: false }, s, { t: performance.now() });
    appState.hasSource = !S.none;
    appState.isPlaying = !S.none && S.state === "playing";
    appState.volume = S.vol;
    appState.isMuted = S.muted;
    $("trackTitle").textContent = S.none
      ? "No video playing"
      : S.title || "Loading...";
    if (shadow.activeElement !== $("volumeSlider"))
      $("volumeSlider").value = S.vol;
    // $('muteBtn').textContent = (S.muted || S.vol === 0) ? '🔇' : '🔊';
    setMuteIcon(S.muted || S.vol === 0);
    $("repeatBtn").classList.toggle("on", !S.none && !!S.loop);
    $("favBtn").classList.toggle("on", !S.none && !!S.fav);
    $("favBtn").setAttribute("aria-pressed", String(!S.none && !!S.fav));

    if (S.none) showAlert(HINT);
    else hideAlert();

    if (appState.isPlaying) {
      if (!was) {
        wakeUpCat();
        updateCatMoodUI();
        startPongoAnimation();
      }
    } else if (!S.none && S.state === "buffering") {
      $("statusBadge").textContent = "...";
    } else {
      if (was) {
        appState.isMicroNapping = false;
        stopPongoAnimation();
      }
      updateCatMoodUI();
    }
  }

  function togglePlayPause() {
    registerUserActivity();
    if (!appState.hasSource) {
      showAlert(HINT);
      return;
    }
    send(appState.isPlaying ? "pause" : "play");
  }
  function changeVolume(val) {
    registerUserActivity();
    appState.volume = Number(val);
    appState.isMuted = false;
    // $('muteBtn').textContent = appState.volume === 0 ? '🔇' : '🔊';
    setMuteIcon(appState.volume === 0);
    send("volume", { value: appState.volume });
  }
  function toggleMute() {
    registerUserActivity();
    appState.isMuted = !appState.isMuted;
    // $('muteBtn').textContent = appState.isMuted ? '🔇' : '🔊';
    setMuteIcon(appState.isMuted);
    send("mute", { value: appState.isMuted });
  }
  function handleSeekInput(val) {
    registerUserActivity();
    appState.isDraggingSeek = true;
    $("timeLabel").textContent =
      formatSeconds((Number(val) / 100) * S.dur) + " / " + formatSeconds(S.dur);
  }
  function handleSeekCommit(val) {
    if (S.dur > 0) {
      const time = (Number(val) / 100) * S.dur;
      S.cur = time;
      S.t = performance.now();
      send("seek", { time });
    }
    appState.isDraggingSeek = false;
  }
  setInterval(() => {
    if (appState.isDraggingSeek) return;
    let cur =
      S.cur + (appState.isPlaying ? (performance.now() - S.t) / 1000 : 0);
    if (S.dur > 0) cur = Math.min(cur, S.dur);
    $("timeLabel").textContent =
      formatSeconds(cur) + " / " + formatSeconds(S.dur);
    if (S.dur > 0) $("seekSlider").value = (cur / S.dur) * 100;
  }, 300);

  function parseYouTubeVideoId(url) {
    const text = url.trim();
    if (!text) return null;
    if (/^[a-zA-Z0-9_-]{11}$/.test(text)) return text;

    const regexList = [
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/|music\.youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
      /[?&]v=([a-zA-Z0-9_-]{11})/,
    ];

    for (const regex of regexList) {
      const match = text.match(regex);
      if (match && match[1]) return match[1];
    }
    return null;
  }

  function formatSeconds(sec) {
    if (!sec || isNaN(sec) || sec < 0) return "00:00";
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  /* ==========================================================================
       5. CHUYỂN ĐỘNG HỌC BÀI, XOA ĐẦU & NGỦ GẬT (IM LẶNG HOÀN TOÀN)
       ========================================================================== */
  function setPawState(side, isDown) {
    const upEl = $(side === "left" ? "leftPawUp" : "rightPawUp");
    const downEl = $(side === "left" ? "leftPawDown" : "rightPawDown");
    const slapEl = $(side === "left" ? "slapEffectLeft" : "slapEffectRight");

    if (isDown) {
      upEl.classList.add("hidden");
      downEl.classList.remove("hidden");
      slapEl.classList.remove("hidden");
    } else {
      upEl.classList.remove("hidden");
      downEl.classList.add("hidden");
      slapEl.classList.add("hidden");
    }
  }

  function resetBothPawsResting() {
    $("leftPawUp").classList.add("hidden");
    $("leftPawDown").classList.remove("hidden");
    $("slapEffectLeft").classList.add("hidden");

    $("rightPawUp").classList.add("hidden");
    $("rightPawDown").classList.remove("hidden");
    $("slapEffectRight").classList.add("hidden");
  }

  function setEyesMode(mode) {
    // mode: 'open' | 'blink' | 'happy' | 'sleep'
    $("eyesOpen").classList.toggle("hidden", mode !== "open");
    $("eyesBlink").classList.toggle("hidden", mode !== "blink");
    $("eyesHappy").classList.toggle("hidden", mode !== "happy");
    $("eyesSleep").classList.toggle("hidden", mode !== "sleep");
  }

  function updateCatMoodUI() {
    const iconPlay = $("iconPlay");
    const iconPause = $("iconPause");
    const statusBadge = $("statusBadge");
    const catChar = $("catCharacter");
    const faceGroup = $("catFaceGroup");
    const mouthClosed = $("mouthClosed");
    const mouthHappy = $("mouthHappy");
    const cheekLeft = $("cheekLeft");
    const cheekRight = $("cheekRight");

    // Cập nhật nút Play/Pause
    iconPlay.classList.toggle("hidden", appState.isPlaying);
    iconPause.classList.toggle("hidden", !appState.isPlaying);

    // Xóa các class hoạt ảnh cũ trước khi áp trạng thái ưu tiên
    catChar.classList.remove("cat-idle", "cat-sleeping", "cat-pet-wiggle");
    faceGroup.classList.remove("cat-head-bobbing");

    // 1. Ưu tiên cao nhất: Đang được rê chuột xoa đầu
    if (appState.isPetting) {
      statusBadge.textContent = "Being petted ♥";
      statusBadge.className = "badge cFFD1DF";

      catChar.classList.add("cat-pet-wiggle");
      setEyesMode("happy");
      mouthClosed.classList.add("hidden");
      mouthHappy.classList.remove("hidden");
      cheekLeft.setAttribute("opacity", "1");
      cheekRight.setAttribute("opacity", "1");
      return;
    }

    cheekLeft.setAttribute("opacity", "0.65");
    cheekRight.setAttribute("opacity", "0.65");

    // 2. Trạng thái ngủ gật (treo máy khi dừng nhạc hoặc gật gù nhẹ khi nghe lâu)
    if (appState.isSleeping || appState.isMicroNapping) {
      statusBadge.textContent = appState.isMicroNapping
        ? "Getting sleepy... zZ"
        : "Napping zZ";
      statusBadge.className = "badge cE8E2F0";

      catChar.classList.add("cat-sleeping");
      faceGroup.style.transform = "";
      setEyesMode("sleep");
      mouthClosed.classList.remove("hidden");
      mouthHappy.classList.add("hidden");
      if (!appState.isPlaying) {
        resetBothPawsResting();
      }
      return;
    }

    // 3. Trạng thái học bài / vỗ bàn theo nhịp nhạc
    if (appState.isPlaying) {
      statusBadge.textContent = "Listening 🎶";
      statusBadge.className = "badge cFF94B2";

      faceGroup.style.transform = "";
      faceGroup.classList.add("cat-head-bobbing");
      setEyesMode("open");
      mouthClosed.classList.add("hidden");
      mouthHappy.classList.remove("hidden");
    } else {
      // 4. Trạng thái nghỉ ngơi tỉnh táo
      statusBadge.textContent = "Resting";
      statusBadge.className = "badge cF3ECE2";

      catChar.classList.add("cat-idle");
      faceGroup.style.transform = "";
      setEyesMode("open");
      mouthClosed.classList.remove("hidden");
      mouthHappy.classList.add("hidden");
      resetBothPawsResting();
    }
  }

  function startPongoAnimation() {
    stopPongoAnimation();
    appState.beatStep = 0;

    // Nhịp vỗ bàn học bài luân phiên trái - phải
    appState.beatInterval = setInterval(() => {
      if (!appState.isPlaying) return;
      if (performance.now() - (appState.lastBeatAt || 0) < 1200) return;
      // Nếu đang gật gù micro-nap thì gõ chậm lại một nhịp cho tự nhiên
      if (appState.isMicroNapping && appState.beatStep % 2 === 1) {
        appState.beatStep++;
        return;
      }
      const isLeftTurn = appState.beatStep % 2 === 0;
      if (isLeftTurn) {
        setPawState("left", true);
        setPawState("right", false);
      } else {
        setPawState("left", false);
        setPawState("right", true);
      }
      appState.beatStep++;
    }, 340);

    // Thả nốt nhạc ♪ ♫ bay lên nhẹ nhàng
    appState.noteInterval = setInterval(() => {
      if (!appState.isPlaying || appState.isMicroNapping) return;
      spawnFloatingSymbol(
        ["♪", "♫"][Math.floor(Math.random() * 2)],
        "music-note",
      );
    }, 1150);
  }

  function stopPongoAnimation() {
    clearInterval(appState.beatInterval);
    clearInterval(appState.noteInterval);
    appState.beatInterval = null;
    appState.noteInterval = null;
  }

  function onBeat() {
    if (!appState.isPlaying || appState.isSleeping || appState.isMicroNapping)
      return;
    if ($("card").classList.contains("hidden")) return; // đang thu nhỏ thì khỏi animate tay
    appState.lastBeatAt = performance.now();
    const leftTurn = appState.beatStep % 2 === 0;
    setPawState("left", leftTurn);
    setPawState("right", !leftTurn);
    appState.beatStep++;
  }

  function spawnFloatingSymbol(text, className, customLeftPercent = null) {
    const layer = $("notesLayer");
    const el = document.createElement("span");
    el.className = className;
    el.textContent = text;
    el.style.left = `${customLeftPercent !== null ? customLeftPercent : 24 + Math.random() * 52}%`;
    el.style.top = "32%";
    layer.appendChild(el);
    setTimeout(() => el.remove(), 2100);
  }

  /* ==========================================================================
       6. TƯƠNG TÁC XOA ĐẦU BẰNG CHUỘT / CHẠM & NGỦ GẬT KHI TREO LÂU
       ========================================================================== */
  const headHitbox = $("catHeadHitbox");
  const faceGroupEl = $("catFaceGroup");
  const pongoSvgEl = $("pongoSvg");

  function handlePetMove(e) {
    registerUserActivity();
    wakeUpCat();

    if (!appState.isPetting) {
      appState.isPetting = true;
      statMsg("pet");
      updateCatMoodUI();
    }

    // Nghiêng nhẹ khuôn mặt theo vị trí con trỏ chuột trên đầu mèo
    const rect = pongoSvgEl.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 đến +0.5
    const tiltDeg = Math.max(-7, Math.min(7, relX * 16));
    const shiftX = Math.max(-4, Math.min(4, relX * 8));
    faceGroupEl.style.transform = `translateX(${shiftX}px) rotate(${tiltDeg}deg)`;

    // Thả tim ♥ bay lên theo nhịp rê chuột
    const now = Date.now();
    if (now - appState.lastHeartTime > 380) {
      appState.lastHeartTime = now;
      const heartLeft = Math.max(
        20,
        Math.min(78, ((e.clientX - rect.left) / rect.width) * 100),
      );
      spawnFloatingSymbol("♥", "pet-heart", heartLeft);
    }

    clearTimeout(appState.petLeaveTimer);
    appState.petLeaveTimer = setTimeout(() => {
      appState.isPetting = false;
      updateCatMoodUI();
    }, 450);
  }

  headHitbox.addEventListener("pointermove", handlePetMove);
  headHitbox.addEventListener("pointerdown", handlePetMove);
  headHitbox.addEventListener("pointerleave", () => {
    clearTimeout(appState.petLeaveTimer);
    appState.isPetting = false;
    updateCatMoodUI();
  });

  function startSleepZLoop() {
    if (appState.sleepZInterval) return;
    spawnFloatingSymbol("z", "sleep-zzz", 56);
    appState.sleepZInterval = setInterval(() => {
      if (!appState.isSleeping && !appState.isMicroNapping) {
        stopSleepZLoop();
        return;
      }
      const zChars = ["z", "Z", "zZ"];
      spawnFloatingSymbol(
        zChars[Math.floor(Math.random() * zChars.length)],
        "sleep-zzz",
        54 + Math.random() * 12,
      );
    }, 1500);
  }

  function stopSleepZLoop() {
    clearInterval(appState.sleepZInterval);
    appState.sleepZInterval = null;
  }

  function enterFullSleep() {
    if (appState.isSleeping || appState.isPlaying || appState.isPetting) return;
    appState.isSleeping = true;
    updateCatMoodUI();
    startSleepZLoop();
  }

  function triggerMicroNap() {
    if (!appState.isPlaying || appState.isMicroNapping || appState.isPetting)
      return;
    appState.isMicroNapping = true;
    appState.lastMicroNapTime = Date.now();
    updateCatMoodUI();
    startSleepZLoop();

    // Ngủ gật khoảng 5.5 giây rồi lại giật mình tỉnh dậy gõ tiếp
    clearTimeout(appState.microNapTimeout);
    appState.microNapTimeout = setTimeout(() => {
      appState.isMicroNapping = false;
      stopSleepZLoop();
      updateCatMoodUI();
    }, 5500);
  }

  function wakeUpCat() {
    let changed = false;
    if (appState.isSleeping) {
      appState.isSleeping = false;
      changed = true;
    }
    if (appState.isMicroNapping) {
      appState.isMicroNapping = false;
      clearTimeout(appState.microNapTimeout);
      changed = true;
    }
    if (changed) {
      stopSleepZLoop();
      updateCatMoodUI();
    }
  }

  function registerUserActivity() {
    appState.lastActivityTime = Date.now();
    if (appState.isSleeping || appState.isMicroNapping) {
      wakeUpCat();
    }
  }

  // Theo dõi tương tác chung của người dùng trên trang
  ["pointerdown", "keydown"].forEach((evt) => {
    window.addEventListener(evt, registerUserActivity, { passive: true });
  });

  // Kiểm tra treo máy mỗi 2 giây:
  // - Nếu nhạc đang dừng & treo > 12 giây -> mèo ngủ gật say sưa
  // - Nếu nhạc đang phát & treo > 32 giây -> thi thoảng gật gù 5.5 giây rồi gõ tiếp
  setInterval(() => {
    const idleDuration = Date.now() - appState.lastActivityTime;
    if (!appState.isPlaying) {
      if (
        idleDuration >= 12000 &&
        !appState.isSleeping &&
        !appState.isPetting
      ) {
        enterFullSleep();
      }
    } else {
      const sinceLastNap = Date.now() - appState.lastMicroNapTime;
      if (
        idleDuration >= 32000 &&
        sinceLastNap >= 28000 &&
        !appState.isMicroNapping &&
        !appState.isPetting
      ) {
        triggerMicroNap();
      }
    }
  }, 2000);

  /* ==========================================================================
       7. TƯƠNG TÁC VỖ BÀN TĨNH (CLICK CHUỘT HOẶC PHÍM A / D - KHÔNG TIẾNG ĐỘNG)
       ========================================================================== */
  function triggerManualTap(side) {
    registerUserActivity();
    setPawState(side, true);
    if (Math.random() > 0.45) {
      spawnFloatingSymbol(
        ["♪", "♫"][Math.floor(Math.random() * 2)],
        "music-note",
      );
    }

    clearTimeout(appState.manualTapTimers[side]);
    appState.manualTapTimers[side] = setTimeout(() => {
      if (!appState.isPlaying) {
        setPawState(side, false);
        setTimeout(() => {
          if (!appState.isPlaying) resetBothPawsResting();
        }, 130);
      }
    }, 150);
  }

  // Click trái / phải trên vùng bàn của mèo (bỏ qua nếu đang chạm trúng đầu mèo để ưu tiên xoa đầu)
  $("pongoStage").addEventListener("pointerdown", (e) => {
    if (e.target && e.target.id === "catHeadHitbox") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeft = e.clientX - rect.left < rect.width / 2;
    triggerManualTap(isLeft ? "left" : "right");
  });

  // Chớp mắt tự nhiên khi mèo đang tỉnh táo và không được xoa đầu
  setInterval(() => {
    if (appState.isPetting || appState.isSleeping || appState.isMicroNapping)
      return;
    setEyesMode("blink");
    setTimeout(() => {
      if (
        !appState.isPetting &&
        !appState.isSleeping &&
        !appState.isMicroNapping
      ) {
        setEyesMode("open");
      }
    }, 150);
  }, 3800);

  /* ==========================================================================
       8. THÔNG BÁO TRẠNG THÁI
       ========================================================================== */
  function showAlert(msg) {
    const box = $("alertBox");
    box.textContent = msg;
    box.classList.remove("hidden");
  }

  function hideAlert() {
    $("alertBox").classList.add("hidden");
  }

  // Đặt trạng thái nghỉ ban đầu cho hai bàn chân mèo
  resetBothPawsResting();

  /* ==========================================================================
   9. LỚP WIDGET NỔI: kéo thả, thu nhỏ / mở rộng, icon bong bóng, lưu vị trí
   ========================================================================== */
  (() => {
    const root = $("pongo"),
      dock = $("dock"),
      bubble = $("bubble"),
      card = $("card"),
      mini = $("miniPlay");
    const KEY = "pongoCatUI"; // trong extension: đổi sang chrome.storage.local
    let ui = { x: 24, y: 120, open: false };
    const save = () => {
      try {
        chrome.storage.local.set({ [KEY]: ui });
      } catch (e) {}
    };

    function clamp() {
      const w = root.offsetWidth,
        h = root.offsetHeight;
      ui.x = Math.min(Math.max(8, ui.x), Math.max(8, innerWidth - w - 8));
      ui.y = Math.min(Math.max(8, ui.y), Math.max(8, innerHeight - h - 12));
      root.style.left = ui.x + "px";
      root.style.top = ui.y + "px";
    }
    function apply() {
      card.classList.toggle("hidden", !ui.open);
      dock.classList.toggle("hidden", ui.open);
      clamp();
      if (ui.open) ensureFont();
    }
    function setOpen(v) {
      ui.open = v;
      apply();
      save();
      if (!v) bubble.focus();
    }
    function snapToEdge() {
      const w = root.offsetWidth;
      ui.x = ui.x + w / 2 < innerWidth / 2 ? 12 : innerWidth - w - 12;
      root.classList.add("snap");
      clamp();
      setTimeout(() => root.classList.remove("snap"), 260);
    }

    function makeDraggable(handle, onTap) {
      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.target.closest(".ibtn")) return;
        const sx = e.clientX,
          sy = e.clientY,
          ox = ui.x,
          oy = ui.y;
        let moved = false;
        handle.setPointerCapture(e.pointerId);
        const move = (ev) => {
          const dx = ev.clientX - sx,
            dy = ev.clientY - sy;
          if (!moved && Math.hypot(dx, dy) < 5) return; // dưới 5px vẫn tính là click
          moved = true;
          root.classList.add("dragging");
          ui.x = ox + dx;
          ui.y = oy + dy;
          clamp();
        };
        const up = () => {
          handle.removeEventListener("pointermove", move);
          handle.removeEventListener("pointerup", up);
          handle.removeEventListener("pointercancel", up);
          root.classList.remove("dragging");
          if (moved) {
            if (!ui.open) snapToEdge();
            save();
          } else if (onTap) onTap();
        };
        handle.addEventListener("pointermove", move);
        handle.addEventListener("pointerup", up);
        handle.addEventListener("pointercancel", up);
      });
    }
    makeDraggable(bubble, () => setOpen(true));
    makeDraggable($("bar"));

    bubble.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
    $("minBtn").addEventListener("click", () => setOpen(false));
    mini.addEventListener("click", () => {
      if (!appState.hasSource) setOpen(true);
      else togglePlayPause();
    });

    // Nối điều khiển (thay cho onclick / oninput inline, hợp lệ với CSP của extension)
    $("playPauseBtn").addEventListener("click", togglePlayPause);
    $("trackTitle").addEventListener("click", () => send("focus"));
    $("muteBtn").addEventListener("click", toggleMute);

    const remote = (cmd) => () => {
      registerUserActivity();
      if (!appState.hasSource) {
        showAlert(HINT);
        return;
      }
      send(cmd);
    };
    ["prev", "next", "shuffle", "repeat", "fav"].forEach((c) =>
      $(c + "Btn").addEventListener("click", remote(c)),
    );

    /* ===== Thư viện: bài yêu thích + lịch sử ===== */
    let libTab = "favs";
    const libEl = $("library");
    const libMsg = (msg) => {
      try {
        chrome.runtime
          .sendMessage(Object.assign({ type: "lib" }, msg))
          .catch(() => {});
      } catch (e) {}
    };

    function fmtDur(ms) {
      const m = Math.floor(ms / 60000);
      if (m < 60) return m + " min";
      return (
        Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") + " min"
      );
    }
    function renderStats(list) {
      const st = statsData || { total: 0, today: 0, pets: 0, streak: 0 };
      const rows = [
        ["Listened today", fmtDur(st.today)],
        ["Total listening", fmtDur(st.total)],
        ["Head pats", String(st.pets)],
        ["Day streak", st.streak + (st.streak ? " 🔥" : "")],
      ];
      for (const [k, v] of rows) {
        const li = document.createElement("li");
        li.className = "stat-row";
        const a = document.createElement("span");
        a.textContent = k;
        const b = document.createElement("b");
        b.textContent = v;
        li.append(a, b);
        list.appendChild(li);
      }
    }
    const SLOT_LABEL = { fur: "Fur", head: "Head", face: "Face" };
    function unlockText(u) {
      const st = statsData || {};
      if (u.kind === "hours")
        return (
          Math.min((st.total || 0) / 3.6e6, u.n).toFixed(1) + " / " + u.n + " h listened"
        );
      if (u.kind === "streak")
        return Math.min(st.streak || 0, u.n) + " / " + u.n + " day streak";
      return Math.min(st.pets || 0, u.n) + " / " + u.n + " head pats";
    }
    function renderSkins(list) {
      if (!skinPack || !statsData || !statsData.equip) {
        const li = document.createElement("li");
        li.className = "lib-empty";
        li.textContent = "Loading...";
        list.appendChild(li);
        return;
      }
      const eq = statsData.equip;
      const owned = new Set(statsData.unlocked || []);
      for (const slot of ["fur", "head", "face"]) {
        const sep = document.createElement("li");
        sep.className = "lib-sep";
        sep.textContent = SLOT_LABEL[slot];
        list.appendChild(sep);
        for (const it of skinPack.catalog.filter((c) => c.slot === slot)) {
          const li = document.createElement("li");
          li.className = "skin-row";
          const name = document.createElement("button");
          name.className = "lib-title";
          name.textContent = it.name;
          const meta = document.createElement("span");
          meta.className = "skin-meta";
          if (!it.unlock || owned.has(it.id)) {
            const on = eq[slot] === it.id;
            meta.textContent = on ? "✓ On" : slot === "fur" ? "Use" : "Wear";
            li.classList.toggle("on", on);
            // phụ kiện bấm lần nữa để tháo; màu lông thì luôn phải có một cái
            li.addEventListener("click", () => {
              registerUserActivity();
              skinMsg({
                op: "equip",
                slot,
                id: on && slot !== "fur" ? null : it.id,
              });
            });
          } else {
            li.classList.add("locked");
            name.disabled = true;
            meta.textContent = "🔒 " + unlockText(it.unlock);
          }
          li.append(name, meta);
          list.appendChild(li);
        }
      }
    }

    function renderLib() {
      if (libEl.classList.contains("hidden")) return;
      const list = $("libList");
      const items = libData[libTab] || [];
      list.textContent = "";
      $("tabFavs").classList.toggle("on", libTab === "favs");
      $("tabHist").classList.toggle("on", libTab === "history");
      $("tabStats").classList.toggle("on", libTab === "stats");
      $("tabSkins").classList.toggle("on", libTab === "skins");
      $("clearHist").classList.toggle(
        "hidden",
        libTab !== "history" || !items.length,
      );

      if (libTab === "stats") {
        renderStats(list);
        return;
      }

      if (libTab === "skins") {
        renderSkins(list);
        return;
      }

      if (!items.length) {
        const li = document.createElement("li");
        li.className = "lib-empty";
        li.textContent =
          libTab === "favs"
            ? "Tap the heart while a track is playing to save it here."
            : "Tracks you listen to will show up here.";
        list.appendChild(li);
        return;
      }
      for (const it of items) {
        const li = document.createElement("li");
        const t = document.createElement("button");
        t.className = "lib-title";
        t.textContent = it.title || it.id; // textContent: tiêu đề đến từ trang web, không được chèn như HTML
        t.title = it.title || it.url;
        t.addEventListener("click", () => {
          registerUserActivity();
          send("open", { url: it.url });
        });
        const x = document.createElement("button");
        x.className = "ibtn lib-x";
        x.textContent = "✕";
        x.setAttribute("aria-label", "Remove");
        x.addEventListener("click", () =>
          libMsg({ op: "remove", list: libTab, id: it.id }),
        );
        li.append(t, x);
        list.appendChild(li);
      }
    }
    libRender = renderLib;
    statsRender = () => {
      if (libTab === "stats" || libTab === "skins") renderLib();
    };
    function setLib(open) {
      libEl.classList.toggle("hidden", !open);
      $("libBtn").classList.toggle("on", open);
      $("libBtn").setAttribute("aria-expanded", String(open));
      renderLib();
      clamp(); // khung cao thêm thì đẩy lên nếu tràn đáy màn hình
    }
    $("libBtn").addEventListener("click", () =>
      setLib(libEl.classList.contains("hidden")),
    );
    $("tabFavs").addEventListener("click", () => {
      libTab = "favs";
      renderLib();
    });
    $("tabHist").addEventListener("click", () => {
      libTab = "history";
      renderLib();
    });
    $("tabSkins").addEventListener("click", () => {
      libTab = "skins";
      renderLib();
    });
    $("tabStats").addEventListener("click", () => {
      libTab = "stats";
      renderLib();
    });
    $("clearHist").addEventListener("click", () =>
      libMsg({ op: "clear", list: "history" }),
    );

    $("seekSlider").addEventListener("input", (e) =>
      handleSeekInput(e.target.value),
    );
    $("seekSlider").addEventListener("change", (e) =>
      handleSeekCommit(e.target.value),
    );
    $("volumeSlider").addEventListener("input", (e) =>
      changeVolume(e.target.value),
    );

    addEventListener("resize", clamp);

    // Đồng bộ icon bong bóng + thanh tiến trình có màu
    setInterval(() => {
      const sleeping =
        (appState.isSleeping || appState.isMicroNapping) && !appState.isPetting;
      const st = sleeping ? "sleep" : appState.isPlaying ? "play" : "rest";
      if (bubble.dataset.state !== st) bubble.dataset.state = st;
      mini.textContent = appState.isPlaying ? "❚❚" : "▶";
      bubble.title = appState.hasSource
        ? "Pongo Cat · " + $("trackTitle").textContent
        : "Pongo Cat — click to open, drag to moven";
      ["seekSlider", "volumeSlider"].forEach((id) => {
        const s = $(id);
        s.style.setProperty("--p", (s.value / s.max) * 100 + "%");
      });
    }, 250);

    apply();
    const applyHidden = (h) => {
      host.style.display = h ? "none" : "";
    };
    chrome.storage.local
      .get([KEY, "hidden"])
      .then((r) => {
        Object.assign(ui, r[KEY] || {});
        apply();
        applyHidden(r.hidden);
      })
      .catch(() => {});
    chrome.storage.onChanged.addListener((c) => {
      if (c.hidden) applyHidden(c.hidden.newValue);
      const n = c[KEY] && c[KEY].newValue;
      if (!n || root.classList.contains("dragging")) return; // đang kéo thì đừng giật lại
      if (n.x === ui.x && n.y === ui.y && n.open === ui.open) return; // chính tab này vừa lưu
      Object.assign(ui, n);
      apply();
    });
  })();

  /* ===== Skin & phụ kiện: file SVG trong skins/, do background nạp và gửi sang ===== */
  let skinPack = null; // { catalog, files: { id: "<svg…>" } }
  const skinApplied = {}; // slot -> id đang vẽ, để chỉ vẽ lại khi đổi
  const SKIN_NS = "http://www.w3.org/2000/svg";
  const SKIN_VARS = ["--fur", "--ear", "--cheek"];
  const skinMsg = (msg) => {
    try {
      chrome.runtime
        .sendMessage(Object.assign({ type: "skin" }, msg))
        .catch(() => {});
    } catch (e) {}
  };

  // Mỗi slot có một lớp <g> riêng, tạo một lần rồi tái dùng:
  //   fur  = họa tiết lông, nằm dưới mặt   head = phụ kiện đầu, nằm trên đầu (dưới vùng xoa đầu)
  //   face = phụ kiện mặt, nằm trong nhóm mặt nên lắc theo nhịp nhạc
  function skinLayer(slot) {
    const svg = $("pongoSvg");
    let g = svg.querySelector("#skin-" + slot);
    if (g) return g;
    g = document.createElementNS(SKIN_NS, "g");
    g.id = "skin-" + slot;
    g.setAttribute("pointer-events", "none");
    if (slot === "fur") $("catCharacter").insertBefore(g, $("catFaceGroup"));
    else if (slot === "head")
      $("catCharacter").insertBefore(g, $("catHeadHitbox"));
    else $("catFaceGroup").appendChild(g);
    return g;
  }

  function applySkins() {
    if (!skinPack || !statsData || !statsData.equip || !$("pongoSvg")) return;
    for (const slot of ["fur", "head", "face"]) {
      const id = statsData.equip[slot] || null;
      if (skinApplied[slot] === id) continue;
      skinApplied[slot] = id;
      const layer = skinLayer(slot);
      layer.textContent = "";
      if (slot === "fur")
        SKIN_VARS.forEach((v) => $("pongoSvg").style.removeProperty(v));
      const text = id && skinPack.files[id];
      if (!text) continue;
      const root = new DOMParser().parseFromString(text, "image/svg+xml")
        .documentElement;
      if (!root || root.localName !== "svg") continue;
      root.querySelectorAll("script,foreignObject").forEach((n) => n.remove());
      if (slot === "fur") {
        // màu lông / tai / má nằm trong thuộc tính style của thẻ <svg> gốc, dạng --fur:#fff;
        const style = root.getAttribute("style") || "";
        for (const [, k, v] of style.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g))
          $("pongoSvg").style.setProperty(k, v.trim());
      }
      for (const n of [...root.childNodes]) {
        if (n.nodeType !== 1) continue;
        if (/^(style|metadata|title|desc|parsererror)$/i.test(n.localName))
          continue;
        layer.appendChild(document.importNode(n, true));
      }
    }
  }

  try {
    chrome.runtime
      .sendMessage({ type: "getSkins" })
      .then((p) => {
        skinPack = p;
        applySkins();
        statsRender();
      })
      .catch(() => {});
  } catch (e) { }

  connect();
})();

(() => {
  if (
    window.top !== window.self ||
    !/(^|\.)youtube\.com$/.test(location.hostname)
  )
    return;
  let video = null,
    lastKey = "",
    lastSent = 0,
    hadVideo = false;
  const EVENTS = [
    "play",
    "pause",
    "ended",
    "waiting",
    "playing",
    "volumechange",
    "durationchange",
    "loadedmetadata",
    "emptied",
    "seeked",
  ];
  const send = (msg) => {
    try {
      chrome.runtime.sendMessage(msg).catch(() => {});
    } catch (e) {}
  };

  // Âm lượng lấy từ player của YouTube (yt-bridge.js). Chưa có bridge thì dùng video.volume.
  let bridge = null; // { vol, muted } hoặc null
  const askBridge = (op, value) =>
    window.postMessage({ tag: "pongo:req", op, value }, "*");
  window.addEventListener("message", (e) => {
    const d = e.data;
    if (e.source !== window || !d || d.tag !== "pongo:res") return;
    if (d.vol == null) {
      bridge = null;
      return;
    }
    const changed = !bridge || bridge.vol !== d.vol || bridge.muted !== d.muted;
    bridge = { vol: d.vol, muted: d.muted };
    if (changed) report(true);
  });

  // Selector các nút của YouTube / YouTube Music. YouTube đổi giao diện thì chỉ cần sửa ở đây.
  const SEL = {
    next: [".next-button.ytmusic-player-bar", ".ytp-next-button"],
    prev: [".previous-button.ytmusic-player-bar", ".ytp-prev-button"],
    shuffle: [".shuffle.ytmusic-player-bar"],
  };
  function clickFirst(list) {
    for (const q of list) {
      const el = document.querySelector(q);
      if (el && el.getClientRects().length) {
        el.click();
        return true;
      } // chỉ bấm nút đang hiện
    }
    return false;
  }

  // Không có nút next (video không nằm trong playlist): mở video đề xuất đầu tiên
  function clickRelated() {
    const cur = new URLSearchParams(location.search).get("v");
    const roots = [
      "ytd-watch-next-secondary-results-renderer",
      "#related",
      "#secondary",
    ];
    for (const q of roots) {
      const root = document.querySelector(q);
      if (!root) continue;
      const a = [...root.querySelectorAll('a[href^="/watch"]')].find((el) => {
        if (!el.getClientRects().length) return false; // bỏ link đang ẩn
        const id = new URLSearchParams(
          el.getAttribute("href").split("?")[1],
        ).get("v");
        return id && id !== cur;
      });
      if (a) {
        a.click();
        return true;
      }
    }
    return false;
  }

  function findVideo() {
    // Bỏ qua video xem trước khi rê chuột ở trang chủ
    const list = [...document.querySelectorAll("video")].filter(
      (v) => !v.closest("ytd-video-preview"),
    );
    return (
      list.find((v) => !v.paused) ||
      list.find((v) =>
        v.closest("#movie_player, ytmusic-player, ytd-player"),
      ) ||
      list[0] ||
      null
    );
  }
  function title() {
    try {
      const m = navigator.mediaSession && navigator.mediaSession.metadata;
      if (m && m.title) return m.title;
    } catch (e) {}
    return document.title
      .replace(/^\(\d+\)\s*/, "")
      .replace(/\s*-\s*YouTube( Music)?$/, "");
  }
  function report(force) {
    const v = video;
    if (!v) return;
    const state = v.ended
      ? "ended"
      : v.paused
        ? "paused"
        : v.readyState < 3
          ? "buffering"
          : "playing";
    const s = {
      state,
      title: title(),
      cur: v.currentTime || 0,
      dur: isFinite(v.duration) ? v.duration : 0,
      vol: bridge ? bridge.vol : Math.round(v.volume * 100),
      muted: bridge ? bridge.muted : v.muted,
      loop: v.loop,
      id: new URLSearchParams(location.search).get("v") || "",
      url: /[?&]v=/.test(location.search)
        ? location.origin +
          "/watch?v=" +
          new URLSearchParams(location.search).get("v")
        : "",
    };
    const key = [
      state,
      s.title,
      s.vol,
      s.muted,
      s.loop,
      Math.round(s.dur),
    ].join("|");
    const now = Date.now();
    if (!force && key === lastKey && now - lastSent < 900) return; // thay đổi báo ngay, còn lại tối đa 1 lần / giây
    lastKey = key;
    lastSent = now;
    send({ type: "report", s });
  }
  const onEvt = () => report(true);
  const onTime = () => report(false);

  function scan() {
    const v = findVideo();
    if (v !== video) {
      if (video) {
        EVENTS.forEach((e) => video.removeEventListener(e, onEvt));
        video.removeEventListener("timeupdate", onTime);
      }
      video = v;
      if (video) {
        EVENTS.forEach((e) => video.addEventListener(e, onEvt));
        video.addEventListener("timeupdate", onTime);
        askBridge("get");
        report(true);
      } else if (hadVideo) send({ type: "report", s: { state: "none" } });
      hadVideo = !!video;
    } else if (video) report(false);
  }
  setInterval(scan, 1000);
  scan();

  chrome.runtime.onMessage.addListener((m) => {
    if (m.type === "resync") {
      report(true);
      return;
    }
    if (m.type !== "ctl" || !video) return;
    const v = video;
    switch (m.cmd) {
      case "play":
        v.play().catch(() => {});
        break;
      case "pause":
        v.pause();
        break;
      case "seek":
        v.currentTime = m.time;
        break;
      case "volume":
        if (bridge)
          askBridge("volume", Math.round(Math.min(100, Math.max(0, m.value))));
        else {
          v.volume = Math.min(1, Math.max(0, m.value / 100));
          v.muted = false;
        }
        break;
      case "mute":
        if (bridge) askBridge("mute", !!m.value);
        else v.muted = !!m.value;
        break;
      case "next":
        if (!clickFirst(SEL.next) && !clickRelated())
          console.warn("[Pongo] Next button and related video not found.");
        break;
      case "prev":
        if (v.currentTime > 3 || !clickFirst(SEL.prev)) v.currentTime = 0;
        break;
      case "repeat":
        v.loop = !v.loop;
        report(true);
        break;
      case "shuffle":
        if (!clickFirst(SEL.shuffle))
          console.warn(
            "[Pongo Cat] Shuffle button not found. Add its selector to SEL.shuffle.",
          );
        break;
    }
  });

  /* ===== Bắt nhịp từ âm thanh của chính video ===== */
  let ac = null,
    an = null,
    bins = null,
    prevBins = null;
  let fluxAvg = 0,
    lastBeat = 0;
  const srcs = new WeakSet();

  function attachAudio(v) {
    if (v.mediaKeys) return; // nội dung DRM: đụng vào là mất tiếng
    if (!ac) {
      if (!(navigator.userActivation && navigator.userActivation.hasBeenActive))
        return;
      ac = new AudioContext();
      an = ac.createAnalyser();
      an.fftSize = 1024;
      an.smoothingTimeConstant = 0;
      an.connect(ac.destination);
      bins = new Uint8Array(an.frequencyBinCount);
      prevBins = new Uint8Array(an.frequencyBinCount);
      ac.onstatechange = () => {
        if (ac.state === "suspended") ac.resume().catch(() => {});
      };
    }
    if (ac.state !== "running") {
      ac.resume().catch(() => {});
      return;
    } // chưa chạy thì chưa gắn, kẻo video bị câm
    if (srcs.has(v)) return;
    srcs.add(v);
    try {
      ac.createMediaElementSource(v).connect(an);
    } catch (e) {}
  }

  function analyse() {
    if (!an || !video || video.paused || ac.state !== "running") return;
    an.getByteFrequencyData(bins);
    let flux = 0;
    for (let i = 1; i <= 12; i++) {
      // khoảng 45–550 Hz: trống, bass
      const d = bins[i] - prevBins[i];
      if (d > 0) flux += d;
      prevBins[i] = bins[i];
    }
    fluxAvg = fluxAvg * 0.94 + flux * 0.06;
    const now = performance.now();
    if (flux > fluxAvg * 1.6 + 12 && now - lastBeat > 220) {
      lastBeat = now;
      send({ type: "beat" });
    }
  }
  setInterval(analyse, 30);
  setInterval(() => {
    if (video && !video.paused && !video.ended) attachAudio(video);
  }, 1000);

  window.addEventListener("pagehide", () =>
    send({ type: "report", s: { state: "none" } }),
  );
})();
