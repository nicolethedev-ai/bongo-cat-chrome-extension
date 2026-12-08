(() => {
  if (window.top !== window.self || window.__bongoCat) return;
  window.__bongoCat = true;

  const host = document.createElement('div');
  host.id = 'bongo-cat-host';
  host.style.cssText = 'all:initial';
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `<style>    /* Chuyển động cơ thể khi nghỉ */
    @keyframes catIdleBreathe {
      0%, 100% { transform: scaleY(1); }
      50% { transform: scaleY(1.015); }
    }
    .cat-idle {
      transform-origin: 180px 160px;
      animation: catIdleBreathe 2.8s ease-in-out infinite;
    }

    /* Chuyển động lắc đầu nhẹ theo nhịp nhạc */
    @keyframes catHeadBob {
      0%, 100% { transform: rotate(-2.5deg) translateY(0px); }
      50% { transform: rotate(2.5deg) translateY(2.5px); }
    }
    .cat-head-bobbing {
      transform-origin: 180px 115px;
      animation: catHeadBob 0.68s ease-in-out infinite;
    }

    /* Trạng thái ngủ gật khi treo lâu */
    @keyframes catSleepNod {
      0%, 100% { transform: rotate(-5deg) translateY(5px); }
      50% { transform: rotate(-2deg) translateY(8px); }
    }
    .cat-sleeping {
      transform-origin: 180px 135px;
      animation: catSleepNod 3.2s ease-in-out infinite;
    }

    /* Tai mèo rung nhẹ khi được xoa đầu */
    @keyframes earWiggle {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(-2.5deg); }
    }
    .cat-pet-wiggle {
      transform-origin: 180px 90px;
      animation: earWiggle 0.45s ease-in-out infinite;
    }

    /* Nốt nhạc & trái tim & chữ Z bay lên nhẹ nhàng */
    @keyframes noteFloat {
      0% {
        transform: translateY(0) scale(0.7) rotate(-8deg);
        opacity: 0;
      }
      25% {
        opacity: 1;
      }
      100% {
        transform: translateY(-55px) scale(1.1) rotate(12deg);
        opacity: 0;
      }
    }
    .music-note {
      position: absolute;
      pointer-events: none;
      font-weight: 900;
      color: var(--ink-dark);
      animation: noteFloat 1.4s ease-out forwards;
    }

    .pet-heart {
      position: absolute;
      pointer-events: none;
      font-weight: 900;
      color: #FF6B95;
      animation: noteFloat 1.3s ease-out forwards;
    }

    .sleep-zzz {
      position: absolute;
      pointer-events: none;
      font-weight: 900;
      color: #7A7580;
      animation: noteFloat 2.2s ease-out forwards;
    }

:host{--cream:#FAF6F0;--ink:#2B292D;--pink:#FF94B2;--pink2:#FF7AA0;--soft:#F3ECE2}
.hidden{display:none!important}
#bongo{font-family:'Nunito',ui-rounded,'Segoe UI',system-ui,sans-serif;position:fixed;left:24px;top:120px;z-index:2147483000;color:var(--ink)}
#bongo *{box-sizing:border-box;user-select:none;-webkit-user-select:none}
#bongo input[type=text]{user-select:text;-webkit-user-select:text}
#bongo.snap{transition:left .24s cubic-bezier(.3,1.4,.5,1)}
#bongo.dragging .bubble,#bongo.dragging .bar{cursor:grabbing}
.dock{position:relative;width:60px;height:60px}
.bubble{width:60px;height:60px;border:3px solid var(--ink);border-radius:50%;background:#fff;box-shadow:0 4px 0 var(--ink);padding:0;display:grid;place-items:center;cursor:grab;touch-action:none;position:relative;transition:transform .12s}
.bubble:hover{transform:translateY(-2px) scale(1.04)}
.bubble svg{width:44px;height:44px;pointer-events:none;transform-origin:50% 65%}
#bEyesSleep{display:none}
.bubble[data-state=sleep] #bEyesOpen{display:none}
.bubble[data-state=sleep] #bEyesSleep{display:block}
.bubble[data-state=play] svg{animation:catHeadBob .68s ease-in-out infinite}
.bubble[data-state=play]::after{content:'';position:absolute;inset:-8px;border:2.5px solid var(--pink);border-radius:50%;animation:ring 1.4s ease-out infinite;pointer-events:none}
.bubble[data-state=sleep]::before{content:'z';position:absolute;top:-4px;right:4px;font-weight:900;font-size:14px;color:#7A7580;animation:noteFloat 2.2s ease-out infinite;pointer-events:none}
@keyframes ring{from{transform:scale(.88);opacity:.9}to{transform:scale(1.18);opacity:0}}
.mini{position:absolute;right:-6px;bottom:-6px;width:26px;height:26px;border-radius:50%;border:2.5px solid var(--ink);background:var(--pink);font-size:9px;font-weight:900;padding:0;cursor:pointer;display:grid;place-items:center;box-shadow:0 2px 0 var(--ink);color:var(--ink)}
.mini:hover{background:var(--pink2)}
.card{width:304px;background:#fff;border:3px solid var(--ink);border-radius:24px;box-shadow:0 6px 0 var(--ink);padding:10px 12px 14px;display:flex;flex-direction:column;gap:10px;transform-origin:top left;animation:pop .18s ease-out}
@keyframes pop{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}
.bar{display:flex;align-items:center;gap:8px;cursor:grab;touch-action:none}
.grip{display:grid;grid-template-columns:repeat(2,4px);gap:3px;opacity:.4}
.grip i{width:4px;height:4px;border-radius:50%;background:var(--ink)}
.ttl{font-weight:900;font-size:14px;flex:1;white-space:nowrap}
.badge{font-size:10.5px;font-weight:800;padding:2px 9px;border:2px solid var(--ink);border-radius:99px;white-space:nowrap}
.cF3ECE2{background:#F3ECE2}.cFFD1DF{background:#FFD1DF}.cE8E2F0{background:#E8E2F0}.cFF94B2{background:#FF94B2}
.ibtn{width:28px;height:28px;border:2.5px solid var(--ink);border-radius:50%;background:var(--soft);font:900 16px/1 'Nunito',ui-rounded,system-ui,sans-serif;color:var(--ink);padding:0;cursor:pointer;display:grid;place-items:center;box-shadow:0 2px 0 var(--ink)}
.ibtn:hover{background:var(--pink)}
.ibtn:active{transform:translateY(2px);box-shadow:none}
.row{display:flex;gap:6px}
.inp{flex:1;min-width:0;border:2.5px solid var(--ink);background:var(--cream);border-radius:12px;padding:8px 10px;font:700 12px 'Nunito',ui-rounded,system-ui,sans-serif;color:var(--ink);outline:none}
.inp:focus{background:#fff}
.btn{border:2.5px solid var(--ink);box-shadow:0 3px 0 var(--ink);background:var(--pink);border-radius:12px;font:900 12px 'Nunito',ui-rounded,system-ui,sans-serif;padding:0 14px;cursor:pointer;color:var(--ink);transition:transform .1s,box-shadow .1s}
.btn:hover{background:var(--pink2)}
.btn:active{transform:translateY(2px);box-shadow:0 1px 0 var(--ink)}
#bongoStage{position:relative;overflow:hidden;border:2.5px solid var(--ink);border-radius:18px;background:var(--cream);cursor:pointer;padding-top:6px}
.hint{display:flex;justify-content:space-between;font-size:9.5px;font-weight:800;opacity:.55;padding:0 10px}
.cat-svg{display:block;width:100%;height:auto}
#notesLayer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}
.music-note{font-size:18px}.pet-heart{font-size:16px}.sleep-zzz{font-size:15px}
.alert{background:#FFE4EC;border:2.5px solid var(--ink);border-radius:12px;font-size:11.5px;font-weight:800;padding:6px 10px;text-align:center}
.meta{display:flex;justify-content:space-between;gap:8px;align-items:center}
#trackTitle{cursor:pointer;margin:0;font-size:13px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
#timeLabel{font-size:11px;font-weight:800;opacity:.7;font-variant-numeric:tabular-nums;white-space:nowrap}
.ctl{display:flex;align-items:center;justify-content:space-between;gap:12px}
.play{width:48px;height:48px;border-radius:50%;padding:0;display:grid;place-items:center}
.play svg{width:22px;height:22px}
.vol{display:flex;align-items:center;gap:8px;flex:1;max-width:170px}
#muteBtn{background:none;border:0;font-size:16px;cursor:pointer;padding:0}
.sl{-webkit-appearance:none;appearance:none;height:8px;width:100%;border:2px solid var(--ink);border-radius:99px;outline:none;cursor:pointer;background:linear-gradient(to right,var(--pink) var(--p,0%),var(--soft) var(--p,0%))}
.sl::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:#fff;border:2.5px solid var(--ink);cursor:pointer;transition:transform .12s}
.sl::-webkit-slider-thumb:hover{transform:scale(1.15)}
.sl:focus-visible,.btn:focus-visible,.ibtn:focus-visible,.bubble:focus-visible,.mini:focus-visible,#muteBtn:focus-visible{outline:3px solid #7FB5FF;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.bubble::after,.card{animation:none!important}}

</style><div id="bongo">
  <div id="dock" class="dock">
    <button id="bubble" class="bubble" data-state="rest" aria-label="Mở Bongo Cat" title="Bongo Cat — nhấn để mở, kéo để di chuyển"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M10 28 L12 6 L28 16 Q30 15.6 32 16 L48 6 L50 28 Q50 52 30 52 Q10 52 10 28Z" fill="#fff" stroke="#2B292D" stroke-width="3.2" stroke-linejoin="round"/><path d="M14 20 L15 11 L22 16Z M46 20 L45 11 L38 16Z" fill="#FFC2D4"/><ellipse cx="16" cy="38" rx="4" ry="2.6" fill="#FFB3C6" opacity=".7"/><ellipse cx="44" cy="38" rx="4" ry="2.6" fill="#FFB3C6" opacity=".7"/><g id="bEyesOpen"><circle cx="22" cy="31" r="3" fill="#2B292D"/><circle cx="38" cy="31" r="3" fill="#2B292D"/></g><g id="bEyesSleep" fill="none" stroke="#2B292D" stroke-width="2.6" stroke-linecap="round"><path d="M18 30 Q22 34 26 30"/><path d="M34 30 Q38 34 42 30"/></g><path d="M25 38 Q27.5 42 30 38 Q32.5 42 35 38" fill="none" stroke="#2B292D" stroke-width="2.6" stroke-linecap="round"/></svg></button>
    <button id="miniPlay" class="mini" aria-label="Phát / Tạm dừng">▶</button>
  </div>
  <main id="card" class="card hidden" aria-label="Bongo Cat Music">
    <header class="bar" id="bar">
      <span class="grip" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
      <span class="ttl">🐾 Bongo Cat</span>
      <span id="statusBadge" class="badge cF3ECE2">Đang nghỉ ngơi</span>
      <button id="minBtn" class="ibtn" aria-label="Thu nhỏ (Esc)" title="Thu nhỏ (Esc)">–</button>
    </header>
    <section id="bongoStage" title="Click trái / phải để vỗ bàn, rê chuột lên đầu mèo để xoa đầu">
      <div id="notesLayer"></div>
      <div class="hint"><span>Click trái</span><span>Click phải</span></div>
      <svg id="bongoSvg" viewBox="0 0 360 215" class="cat-svg">
        <!-- Thân & Đầu mèo trắng mũm mĩm -->
        <g id="catCharacter" class="cat-idle">
          <!-- Thân trắng nối liền đầu -->
          <path
            d="M 102 162 C 102 122, 114 96, 122 86 L 114 48 L 148 68 C 166 63, 194 63, 212 68 L 246 48 L 238 86 C 246 96, 258 122, 258 162 Z"
            fill="#FFFFFF"
            stroke="#2B292D"
            stroke-width="4.5"
            stroke-linejoin="round"
            stroke-linecap="round"
          />

          <!-- Tai trong màu hồng nhạt -->
          <path d="M 121 79 L 118 57 L 139 70 Z" fill="#FFC2D4" />
          <path d="M 239 79 L 242 57 L 221 70 Z" fill="#FFC2D4" />

          <!-- Nhóm khuôn mặt lắc lư theo nhịp / nghiêng khi xoa đầu -->
          <g id="catFaceGroup" style="transition: transform 0.18s ease-out; transform-origin: 180px 108px;">
            <!-- Râu mèo 2 bên -->
            <g stroke="#2B292D" stroke-width="3.2" stroke-linecap="round">
              <line x1="94" y1="104" x2="112" y2="106" />
              <line x1="92" y1="115" x2="111" y2="114" />
              <line x1="266" y1="104" x2="248" y2="106" />
              <line x1="268" y1="115" x2="249" y2="114" />
            </g>

            <!-- Má hồng (đậm hơn khi được xoa đầu) -->
            <ellipse id="cheekLeft" cx="136" cy="114" rx="9" ry="5.5" fill="#FFB3C6" opacity="0.65" />
            <ellipse id="cheekRight" cx="224" cy="114" rx="9" ry="5.5" fill="#FFB3C6" opacity="0.65" />

            <!-- Mắt mở tròn dễ thương -->
            <g id="eyesOpen">
              <circle cx="150" cy="102" r="5.5" fill="#2B292D" />
              <circle cx="210" cy="102" r="5.5" fill="#2B292D" />
            </g>

            <!-- Mắt nhắm chớp tự nhiên -->
            <g id="eyesBlink" class="hidden">
              <path d="M 143 102 Q 150 107 157 102" fill="none" stroke="#2B292D" stroke-width="3.5" stroke-linecap="round" />
              <path d="M 203 102 Q 210 107 217 102" fill="none" stroke="#2B292D" stroke-width="3.5" stroke-linecap="round" />
            </g>

            <!-- Mắt híp vui vẻ (^ ^) khi được rê chuột xoa đầu -->
            <g id="eyesHappy" class="hidden">
              <path d="M 142 104 Q 150 94 158 104" fill="none" stroke="#2B292D" stroke-width="3.8" stroke-linecap="round" />
              <path d="M 202 104 Q 210 94 218 104" fill="none" stroke="#2B292D" stroke-width="3.8" stroke-linecap="round" />
            </g>

            <!-- Mắt lim dim ngủ gật (u u) -->
            <g id="eyesSleep" class="hidden">
              <path d="M 142 101 Q 150 110 158 101" fill="none" stroke="#2B292D" stroke-width="3.6" stroke-linecap="round" />
              <path d="M 202 101 Q 210 110 218 101" fill="none" stroke="#2B292D" stroke-width="3.6" stroke-linecap="round" />
            </g>

            <!-- Miệng kiểu :3 đặc trưng của Bongo Cat -->
            <path
              id="mouthClosed"
              d="M 169 108 Q 174.5 115 180 108 Q 185.5 115 191 108"
              fill="none"
              stroke="#2B292D"
              stroke-width="3.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />

            <!-- Miệng mở vui vẻ khi nhạc phát hoặc được xoa đầu -->
            <g id="mouthHappy" class="hidden">
              <path
                d="M 169 108 Q 174.5 114 180 108 Q 185.5 114 191 108"
                fill="none"
                stroke="#2B292D"
                stroke-width="3.6"
                stroke-linecap="round"
              />
              <path
                d="M 173 111 Q 180 124 187 111 Z"
                fill="#FF94B2"
                stroke="#2B292D"
                stroke-width="3"
                stroke-linejoin="round"
              />
            </g>
          </g>

          <!-- Vùng tương tác xoa đầu mèo (vô hình, bao quanh đầu & tai) -->
          <ellipse
            id="catHeadHitbox"
            cx="180"
            cy="92"
            rx="74"
            ry="46"
            fill="transparent"
            style="cursor:grab"
          />
        </g>

        <!-- Chiếc bàn kẻ chéo đặc trưng của Bongo Cat -->
        <g id="bongoDesk">
          <!-- Mặt bàn trắng -->
          <polygon
            points="-10,142 370,174 370,220 -10,220"
            fill="#FFFFFF"
          />
          <!-- Đường viền mặt bàn chéo -->
          <line
            x1="-10"
            y1="142"
            x2="370"
            y2="174"
            stroke="#2B292D"
            stroke-width="4.5"
            stroke-linecap="round"
          />
        </g>

        <!-- Vạch hiệu ứng vỗ tay trái (hiện khi chân trái đập xuống bàn) -->
        <g id="slapEffectLeft" class="hidden" stroke="#2B292D" stroke-width="3" stroke-linecap="round">
          <line x1="94" y1="145" x2="83" y2="138" />
          <line x1="92" y1="156" x2="80" y2="155" />
          <line x1="148" y1="149" x2="158" y2="142" />
        </g>

        <!-- Vạch hiệu ứng vỗ tay phải (hiện khi chân phải đập xuống bàn) -->
        <g id="slapEffectRight" class="hidden" stroke="#2B292D" stroke-width="3" stroke-linecap="round">
          <line x1="212" y1="155" x2="202" y2="148" />
          <line x1="266" y1="159" x2="278" y2="153" />
          <line x1="268" y1="170" x2="280" y2="170" />
        </g>

        <!-- Bàn chân trái (Trạng thái giơ lên) -->
        <g id="leftPawUp">
          <path
            d="M 104 146 C 96 125, 108 112, 122 114 C 135 116, 141 132, 134 150 Z"
            fill="#FFFFFF"
            stroke="#2B292D"
            stroke-width="4.2"
            stroke-linejoin="round"
          />
          <!-- Đệm chân hồng nhỏ -->
          <ellipse cx="118" cy="126" rx="5.5" ry="4.5" fill="#FFC2D4" />
        </g>

        <!-- Bàn chân trái (Trạng thái vỗ xuống mặt bàn) -->
        <g id="leftPawDown" class="hidden">
          <path
            d="M 98 153 C 96 141, 136 143, 138 156 C 139 165, 99 163, 98 153 Z"
            fill="#FFFFFF"
            stroke="#2B292D"
            stroke-width="4.2"
            stroke-linejoin="round"
          />
        </g>

        <!-- Bàn chân phải (Trạng thái giơ lên) -->
        <g id="rightPawUp">
          <path
            d="M 226 158 C 219 140, 225 124, 238 122 C 252 120, 264 133, 256 156 Z"
            fill="#FFFFFF"
            stroke="#2B292D"
            stroke-width="4.2"
            stroke-linejoin="round"
          />
          <!-- Đệm chân hồng nhỏ -->
          <ellipse cx="242" cy="134" rx="5.5" ry="4.5" fill="#FFC2D4" />
        </g>

        <!-- Bàn chân phải (Trạng thái vỗ xuống mặt bàn) -->
        <g id="rightPawDown" class="hidden">
          <path
            d="M 222 164 C 224 151, 264 153, 262 166 C 261 175, 221 173, 222 164 Z"
            fill="#FFFFFF"
            stroke="#2B292D"
            stroke-width="4.2"
            stroke-linejoin="round"
          />
        </g>
      </svg>
    </section>
    <div id="alertBox" class="alert hidden" role="status"></div>
    <section>
      <div class="meta"><h2 id="trackTitle" title="Chuyển tới tab đang phát">Chưa có video nào đang phát</h2><span id="timeLabel">00:00 / 00:00</span></div>
      <input id="seekSlider" class="sl" type="range" min="0" max="100" value="0" step="0.1" aria-label="Tiến trình bài hát" style="margin-top:8px" />
    </section>
    <section class="ctl">
      <button id="playPauseBtn" class="btn play" aria-label="Phát / Tạm dừng" title="Phát / Tạm dừng">
        <svg id="iconPlay" viewBox="0 0 24 24" fill="#2B292D" style="margin-left:2px"><polygon points="6,4 20,12 6,20"/></svg>
        <svg id="iconPause" viewBox="0 0 24 24" fill="#2B292D" class="hidden"><rect x="6" y="4" width="4.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5"/></svg>
      </button>
      <div class="vol">
        <button id="muteBtn" aria-label="Tắt / Bật tiếng">🔊</button>
        <input id="volumeSlider" class="sl" type="range" min="0" max="100" value="80" aria-label="Âm lượng" />
      </div>
    </section>
  </main>
</div>`;
  document.documentElement.appendChild(host);
  const $ = (id) => shadow.getElementById(id);
  // Không để phím gõ trong widget lọt ra làm kích hoạt phím tắt của trang
  ['keydown', 'keyup', 'keypress'].forEach((t) => $('bongo').addEventListener(t, (e) => e.stopPropagation()));

  const appState = {
    isPlaying: false, isDraggingSeek: false, volume: 80, isMuted: false,
    hasSource: false, currentTitle: '',
    beatInterval: null, beatStep: 0, noteInterval: null, manualTapTimers: { left: null, right: null },
    isPetting: false, petLeaveTimer: null, lastHeartTime: 0, lastActivityTime: Date.now(),
    isSleeping: false, isMicroNapping: false, sleepZInterval: null, microNapTimeout: null, lastMicroNapTime: 0
  };

  /* ===== Nhận trạng thái video YouTube đang phát (qua background), gửi lệnh điều khiển ===== */
  const S = { state: 'idle', none: true, title: '', cur: 0, dur: 0, vol: 80, muted: false, t: 0 };
  const HINT = 'Mở một video YouTube ở tab nào đó, mèo sẽ nghe cùng bạn nhé!';
  let port = null;

  function connect() {
    if (!chrome.runtime || !chrome.runtime.id) return;
    try {
      port = chrome.runtime.connect({ name: 'bongo' });
      port.onMessage.addListener((m) => {
        if (m.type === 'state') applyState(m.s);
        else if (m.type === 'beat') onBeat();
      });
      port.onDisconnect.addListener(() => { port = null; setTimeout(connect, 1500); });
    } catch (e) {}
  }
  function send(cmd, extra) {
    try { chrome.runtime.sendMessage(Object.assign({ type: 'cmd', cmd }, extra || {})).catch(() => {}); } catch (e) {}
  }
  function applyState(s) {
    const was = appState.isPlaying;
    Object.assign(S, { none: false }, s, { t: performance.now() });
    appState.hasSource = !S.none;
    appState.isPlaying = !S.none && S.state === 'playing';
    appState.volume = S.vol; appState.isMuted = S.muted;
    $('trackTitle').textContent = S.none ? 'Chưa có video nào đang phát' : (S.title || 'Đang tải...');
    if (shadow.activeElement !== $('volumeSlider')) $('volumeSlider').value = S.vol;
    $('muteBtn').textContent = (S.muted || S.vol === 0) ? '🔇' : '🔊';
    if (S.none) showAlert(HINT); else hideAlert();

    if (appState.isPlaying) {
      if (!was) { wakeUpCat(); updateCatMoodUI(); startBongoAnimation(); }
    } else if (!S.none && S.state === 'buffering') {
      $('statusBadge').textContent = 'Đang tải...';
    } else {
      if (was) { appState.isMicroNapping = false; stopBongoAnimation(); }
      updateCatMoodUI();
    }
  }

  function togglePlayPause() {
    registerUserActivity();
    if (!appState.hasSource) { showAlert(HINT); return; }
    send(appState.isPlaying ? 'pause' : 'play');
  }
  function changeVolume(val) {
    registerUserActivity();
    appState.volume = Number(val); appState.isMuted = false;
    $('muteBtn').textContent = appState.volume === 0 ? '🔇' : '🔊';
    send('volume', { value: appState.volume });
  }
  function toggleMute() {
    registerUserActivity();
    appState.isMuted = !appState.isMuted;
    $('muteBtn').textContent = appState.isMuted ? '🔇' : '🔊';
    send('mute', { value: appState.isMuted });
  }
  function handleSeekInput(val) {
    registerUserActivity();
    appState.isDraggingSeek = true;
    $('timeLabel').textContent = formatSeconds((Number(val) / 100) * S.dur) + ' / ' + formatSeconds(S.dur);
  }
  function handleSeekCommit(val) {
    if (S.dur > 0) {
      const time = (Number(val) / 100) * S.dur;
      S.cur = time; S.t = performance.now();
      send('seek', { time });
    }
    appState.isDraggingSeek = false;
  }
  setInterval(() => {
    if (appState.isDraggingSeek) return;
    let cur = S.cur + (appState.isPlaying ? (performance.now() - S.t) / 1000 : 0);
    if (S.dur > 0) cur = Math.min(cur, S.dur);
    $('timeLabel').textContent = formatSeconds(cur) + ' / ' + formatSeconds(S.dur);
    if (S.dur > 0) $('seekSlider').value = (cur / S.dur) * 100;
  }, 300);


    function parseYouTubeVideoId(url) {
      const text = url.trim();
      if (!text) return null;
      if (/^[a-zA-Z0-9_-]{11}$/.test(text)) return text;

      const regexList = [
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/|music\.youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
        /[?&]v=([a-zA-Z0-9_-]{11})/
      ];

      for (const regex of regexList) {
        const match = text.match(regex);
        if (match && match[1]) return match[1];
      }
      return null;
    }

    function formatSeconds(sec) {
      if (!sec || isNaN(sec) || sec < 0) return '00:00';
      const mins = Math.floor(sec / 60);
      const secs = Math.floor(sec % 60);
      return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    /* ==========================================================================
       5. CHUYỂN ĐỘNG HỌC BÀI, XOA ĐẦU & NGỦ GẬT (IM LẶNG HOÀN TOÀN)
       ========================================================================== */
    function setPawState(side, isDown) {
      const upEl = $(side === 'left' ? 'leftPawUp' : 'rightPawUp');
      const downEl = $(side === 'left' ? 'leftPawDown' : 'rightPawDown');
      const slapEl = $(side === 'left' ? 'slapEffectLeft' : 'slapEffectRight');

      if (isDown) {
        upEl.classList.add('hidden');
        downEl.classList.remove('hidden');
        slapEl.classList.remove('hidden');
      } else {
        upEl.classList.remove('hidden');
        downEl.classList.add('hidden');
        slapEl.classList.add('hidden');
      }
    }

    function resetBothPawsResting() {
      $('leftPawUp').classList.add('hidden');
      $('leftPawDown').classList.remove('hidden');
      $('slapEffectLeft').classList.add('hidden');

      $('rightPawUp').classList.add('hidden');
      $('rightPawDown').classList.remove('hidden');
      $('slapEffectRight').classList.add('hidden');
    }

    function setEyesMode(mode) {
      // mode: 'open' | 'blink' | 'happy' | 'sleep'
      $('eyesOpen').classList.toggle('hidden', mode !== 'open');
      $('eyesBlink').classList.toggle('hidden', mode !== 'blink');
      $('eyesHappy').classList.toggle('hidden', mode !== 'happy');
      $('eyesSleep').classList.toggle('hidden', mode !== 'sleep');
    }

    function updateCatMoodUI() {
      const iconPlay = $('iconPlay');
      const iconPause = $('iconPause');
      const statusBadge = $('statusBadge');
      const catChar = $('catCharacter');
      const faceGroup = $('catFaceGroup');
      const mouthClosed = $('mouthClosed');
      const mouthHappy = $('mouthHappy');
      const cheekLeft = $('cheekLeft');
      const cheekRight = $('cheekRight');

      // Cập nhật nút Play/Pause
      iconPlay.classList.toggle('hidden', appState.isPlaying);
      iconPause.classList.toggle('hidden', !appState.isPlaying);

      // Xóa các class hoạt ảnh cũ trước khi áp trạng thái ưu tiên
      catChar.classList.remove('cat-idle', 'cat-sleeping', 'cat-pet-wiggle');
      faceGroup.classList.remove('cat-head-bobbing');

      // 1. Ưu tiên cao nhất: Đang được rê chuột xoa đầu
      if (appState.isPetting) {
        statusBadge.textContent = 'Đang được xoa đầu ♥';
        statusBadge.className = 'badge cFFD1DF';

        catChar.classList.add('cat-pet-wiggle');
        setEyesMode('happy');
        mouthClosed.classList.add('hidden');
        mouthHappy.classList.remove('hidden');
        cheekLeft.setAttribute('opacity', '1');
        cheekRight.setAttribute('opacity', '1');
        return;
      }

      cheekLeft.setAttribute('opacity', '0.65');
      cheekRight.setAttribute('opacity', '0.65');

      // 2. Trạng thái ngủ gật (treo máy khi dừng nhạc hoặc gật gù nhẹ khi nghe lâu)
      if (appState.isSleeping || appState.isMicroNapping) {
        statusBadge.textContent = appState.isMicroNapping ? 'Hơi buồn ngủ... zZ' : 'Đang ngủ gật zZ';
        statusBadge.className = 'badge cE8E2F0';

        catChar.classList.add('cat-sleeping');
        faceGroup.style.transform = '';
        setEyesMode('sleep');
        mouthClosed.classList.remove('hidden');
        mouthHappy.classList.add('hidden');
        if (!appState.isPlaying) {
          resetBothPawsResting();
        }
        return;
      }

      // 3. Trạng thái học bài / vỗ bàn theo nhịp nhạc
      if (appState.isPlaying) {
        statusBadge.textContent = 'Đang học bài 🎶';
        statusBadge.className = 'badge cFF94B2';

        faceGroup.style.transform = '';
        faceGroup.classList.add('cat-head-bobbing');
        setEyesMode('open');
        mouthClosed.classList.add('hidden');
        mouthHappy.classList.remove('hidden');
      } else {
        // 4. Trạng thái nghỉ ngơi tỉnh táo
        statusBadge.textContent = 'Đang nghỉ ngơi';
        statusBadge.className = 'badge cF3ECE2';

        catChar.classList.add('cat-idle');
        faceGroup.style.transform = '';
        setEyesMode('open');
        mouthClosed.classList.remove('hidden');
        mouthHappy.classList.add('hidden');
        resetBothPawsResting();
      }
    }

    function startBongoAnimation() {
      stopBongoAnimation();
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
          setPawState('left', true);
          setPawState('right', false);
        } else {
          setPawState('left', false);
          setPawState('right', true);
        }
        appState.beatStep++;
      }, 340);

      // Thả nốt nhạc ♪ ♫ bay lên nhẹ nhàng
      appState.noteInterval = setInterval(() => {
        if (!appState.isPlaying || appState.isMicroNapping) return;
        spawnFloatingSymbol(['♪', '♫'][Math.floor(Math.random() * 2)], 'music-note');
      }, 1150);
    }

    function stopBongoAnimation() {
      clearInterval(appState.beatInterval);
      clearInterval(appState.noteInterval);
      appState.beatInterval = null;
      appState.noteInterval = null;
    }
  
    function onBeat() {
      if (!appState.isPlaying || appState.isSleeping || appState.isMicroNapping) return;
      if ($('card').classList.contains('hidden')) return; // đang thu nhỏ thì khỏi animate tay
      appState.lastBeatAt = performance.now();
      const leftTurn = appState.beatStep % 2 === 0;
      setPawState('left', leftTurn);
      setPawState('right', !leftTurn);
      appState.beatStep++;
    }

    function spawnFloatingSymbol(text, className, customLeftPercent = null) {
      const layer = $('notesLayer');
      const el = document.createElement('span');
      el.className = className;
      el.textContent = text;
      el.style.left = `${customLeftPercent !== null ? customLeftPercent : 24 + Math.random() * 52}%`;
      el.style.top = '32%';
      layer.appendChild(el);
      setTimeout(() => el.remove(), 2100);
    }

    /* ==========================================================================
       6. TƯƠNG TÁC XOA ĐẦU BẰNG CHUỘT / CHẠM & NGỦ GẬT KHI TREO LÂU
       ========================================================================== */
    const headHitbox = $('catHeadHitbox');
    const faceGroupEl = $('catFaceGroup');
    const bongoSvgEl = $('bongoSvg');

    function handlePetMove(e) {
      registerUserActivity();
      wakeUpCat();

      if (!appState.isPetting) {
        appState.isPetting = true;
        updateCatMoodUI();
      }

      // Nghiêng nhẹ khuôn mặt theo vị trí con trỏ chuột trên đầu mèo
      const rect = bongoSvgEl.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 đến +0.5
      const tiltDeg = Math.max(-7, Math.min(7, relX * 16));
      const shiftX = Math.max(-4, Math.min(4, relX * 8));
      faceGroupEl.style.transform = `translateX(${shiftX}px) rotate(${tiltDeg}deg)`;

      // Thả tim ♥ bay lên theo nhịp rê chuột
      const now = Date.now();
      if (now - appState.lastHeartTime > 380) {
        appState.lastHeartTime = now;
        const heartLeft = Math.max(20, Math.min(78, ((e.clientX - rect.left) / rect.width) * 100));
        spawnFloatingSymbol('♥', 'pet-heart', heartLeft);
      }

      clearTimeout(appState.petLeaveTimer);
      appState.petLeaveTimer = setTimeout(() => {
        appState.isPetting = false;
        updateCatMoodUI();
      }, 450);
    }

    headHitbox.addEventListener('pointermove', handlePetMove);
    headHitbox.addEventListener('pointerdown', handlePetMove);
    headHitbox.addEventListener('pointerleave', () => {
      clearTimeout(appState.petLeaveTimer);
      appState.isPetting = false;
      updateCatMoodUI();
    });

    function startSleepZLoop() {
      if (appState.sleepZInterval) return;
      spawnFloatingSymbol('z', 'sleep-zzz', 56);
      appState.sleepZInterval = setInterval(() => {
        if (!appState.isSleeping && !appState.isMicroNapping) {
          stopSleepZLoop();
          return;
        }
        const zChars = ['z', 'Z', 'zZ'];
        spawnFloatingSymbol(zChars[Math.floor(Math.random() * zChars.length)], 'sleep-zzz', 54 + Math.random() * 12);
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
      if (!appState.isPlaying || appState.isMicroNapping || appState.isPetting) return;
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
    ['pointerdown', 'keydown'].forEach((evt) => {
      window.addEventListener(evt, registerUserActivity, { passive: true });
    });

    // Kiểm tra treo máy mỗi 2 giây:
    // - Nếu nhạc đang dừng & treo > 12 giây -> mèo ngủ gật say sưa
    // - Nếu nhạc đang phát & treo > 32 giây -> thi thoảng gật gù 5.5 giây rồi gõ tiếp
    setInterval(() => {
      const idleDuration = Date.now() - appState.lastActivityTime;
      if (!appState.isPlaying) {
        if (idleDuration >= 12000 && !appState.isSleeping && !appState.isPetting) {
          enterFullSleep();
        }
      } else {
        const sinceLastNap = Date.now() - appState.lastMicroNapTime;
        if (idleDuration >= 32000 && sinceLastNap >= 28000 && !appState.isMicroNapping && !appState.isPetting) {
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
        spawnFloatingSymbol(['♪', '♫'][Math.floor(Math.random() * 2)], 'music-note');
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
    $('bongoStage').addEventListener('pointerdown', (e) => {
      if (e.target && e.target.id === 'catHeadHitbox') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const isLeft = (e.clientX - rect.left) < rect.width / 2;
      triggerManualTap(isLeft ? 'left' : 'right');
    });

    // Chớp mắt tự nhiên khi mèo đang tỉnh táo và không được xoa đầu
    setInterval(() => {
      if (appState.isPetting || appState.isSleeping || appState.isMicroNapping) return;
      setEyesMode('blink');
      setTimeout(() => {
        if (!appState.isPetting && !appState.isSleeping && !appState.isMicroNapping) {
          setEyesMode('open');
        }
      }, 150);
    }, 3800);



    /* ==========================================================================
       8. THÔNG BÁO TRẠNG THÁI
       ========================================================================== */
    function showAlert(msg) {
      const box = $('alertBox');
      box.textContent = msg;
      box.classList.remove('hidden');
    }

    function hideAlert() {
      $('alertBox').classList.add('hidden');
    }

    // Đặt trạng thái nghỉ ban đầu cho hai bàn chân mèo
    resetBothPawsResting();

/* ==========================================================================
   9. LỚP WIDGET NỔI: kéo thả, thu nhỏ / mở rộng, icon bong bóng, lưu vị trí
   ========================================================================== */
(() => {
  const root = $('bongo'), dock = $('dock'), bubble = $('bubble'), card = $('card'), mini = $('miniPlay');
  const KEY = 'bongoCatUI'; // trong extension: đổi sang chrome.storage.local
  let ui = { x: 24, y: 120, open: false };
  const save = () => { try { chrome.storage.local.set({ [KEY]: ui }); } catch (e) {} };

  function clamp() {
    const w = root.offsetWidth, h = root.offsetHeight;
    ui.x = Math.min(Math.max(8, ui.x), Math.max(8, innerWidth - w - 8));
    ui.y = Math.min(Math.max(8, ui.y), Math.max(8, innerHeight - h - 12));
    root.style.left = ui.x + 'px';
    root.style.top = ui.y + 'px';
  }
  function apply() {
    card.classList.toggle('hidden', !ui.open);
    dock.classList.toggle('hidden', ui.open);
    clamp();
  }
  function setOpen(v) {
    ui.open = v; apply(); save();
    if (!v) bubble.focus();
  }
  function snapToEdge() {
    const w = root.offsetWidth;
    ui.x = (ui.x + w / 2 < innerWidth / 2) ? 12 : innerWidth - w - 12;
    root.classList.add('snap'); clamp();
    setTimeout(() => root.classList.remove('snap'), 260);
  }

  function makeDraggable(handle, onTap) {
    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.ibtn')) return;
      const sx = e.clientX, sy = e.clientY, ox = ui.x, oy = ui.y;
      let moved = false;
      handle.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 5) return; // dưới 5px vẫn tính là click
        moved = true; root.classList.add('dragging');
        ui.x = ox + dx; ui.y = oy + dy; clamp();
      };
      const up = () => {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', up);
        root.classList.remove('dragging');
        if (moved) { if (!ui.open) snapToEdge(); save(); }
        else if (onTap) onTap();
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', up);
    });
  }
  makeDraggable(bubble, () => setOpen(true));
  makeDraggable($('bar'));

  bubble.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(true); } });
  card.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  $('minBtn').addEventListener('click', () => setOpen(false));
  mini.addEventListener('click', () => { if (!appState.hasSource) setOpen(true); else togglePlayPause(); });

  // Nối điều khiển (thay cho onclick / oninput inline, hợp lệ với CSP của extension)
  $('playPauseBtn').addEventListener('click', togglePlayPause);
  $('trackTitle').addEventListener('click', () => send('focus'));
  $('muteBtn').addEventListener('click', toggleMute);
  $('seekSlider').addEventListener('input', (e) => handleSeekInput(e.target.value));
  $('seekSlider').addEventListener('change', (e) => handleSeekCommit(e.target.value));
  $('volumeSlider').addEventListener('input', (e) => changeVolume(e.target.value));

  addEventListener('resize', clamp);

  // Đồng bộ icon bong bóng + thanh tiến trình có màu
  setInterval(() => {
    const sleeping = (appState.isSleeping || appState.isMicroNapping) && !appState.isPetting;
    const st = sleeping ? 'sleep' : appState.isPlaying ? 'play' : 'rest';
    if (bubble.dataset.state !== st) bubble.dataset.state = st;
    mini.textContent = appState.isPlaying ? '❚❚' : '▶';
    bubble.title = appState.hasSource ? 'Bongo Cat · ' + $('trackTitle').textContent : 'Bongo Cat — nhấn để mở, kéo để di chuyển';
    ['seekSlider', 'volumeSlider'].forEach((id) => { const s = $(id); s.style.setProperty('--p', (s.value / s.max * 100) + '%'); });
  }, 250);

  apply();
  const applyHidden = (h) => { host.style.display = h ? 'none' : ''; };
  chrome.storage.local.get([KEY, 'hidden']).then((r) => {
    Object.assign(ui, r[KEY] || {}); apply(); applyHidden(r.hidden);
  }).catch(() => {});
  chrome.storage.onChanged.addListener((c) => {
    if (c.hidden) applyHidden(c.hidden.newValue);
    const n = c[KEY] && c[KEY].newValue;
    if (!n || root.classList.contains('dragging')) return;       // đang kéo thì đừng giật lại
    if (n.x === ui.x && n.y === ui.y && n.open === ui.open) return; // chính tab này vừa lưu
    Object.assign(ui, n);
    apply();
  });
})();

  connect();
})();

(() => {
  if (window.top !== window.self || !/(^|\.)youtube\.com$/.test(location.hostname)) return;
  let video = null, lastKey = '', lastSent = 0, hadVideo = false;
  const EVENTS = ['play', 'pause', 'ended', 'waiting', 'playing', 'volumechange', 'durationchange', 'loadedmetadata', 'emptied', 'seeked'];
  const send = (msg) => { try { chrome.runtime.sendMessage(msg).catch(() => {}); } catch (e) {} };

  function findVideo() {
    // Bỏ qua video xem trước khi rê chuột ở trang chủ
    const list = [...document.querySelectorAll('video')].filter((v) => !v.closest('ytd-video-preview'));
    return list.find((v) => !v.paused) || list.find((v) => v.closest('#movie_player, ytmusic-player, ytd-player')) || list[0] || null;
  }
  function title() {
    try { const m = navigator.mediaSession && navigator.mediaSession.metadata; if (m && m.title) return m.title; } catch (e) {}
    return document.title.replace(/^\(\d+\)\s*/, '').replace(/\s*-\s*YouTube( Music)?$/, '');
  }
  function report(force) {
    const v = video;
    if (!v) return;
    const state = v.ended ? 'ended' : v.paused ? 'paused' : (v.readyState < 3 ? 'buffering' : 'playing');
    const s = { state, title: title(), cur: v.currentTime || 0, dur: isFinite(v.duration) ? v.duration : 0, vol: Math.round(v.volume * 100), muted: v.muted };
    const key = [state, s.title, s.vol, s.muted, Math.round(s.dur)].join('|');
    const now = Date.now();
    if (!force && key === lastKey && now - lastSent < 900) return; // thay đổi báo ngay, còn lại tối đa 1 lần / giây
    lastKey = key; lastSent = now;
    send({ type: 'report', s });
  }
  const onEvt = () => report(true);
  const onTime = () => report(false);

  function scan() {
    const v = findVideo();
    if (v !== video) {
      if (video) { EVENTS.forEach((e) => video.removeEventListener(e, onEvt)); video.removeEventListener('timeupdate', onTime); }
      video = v;
      if (video) { EVENTS.forEach((e) => video.addEventListener(e, onEvt)); video.addEventListener('timeupdate', onTime); report(true); }
      else if (hadVideo) send({ type: 'report', s: { state: 'none' } });
      hadVideo = !!video;
    } else if (video) report(false);
  }
  setInterval(scan, 1000);
  scan();

  chrome.runtime.onMessage.addListener((m) => {
    if (m.type === 'resync') { report(true); return; }
    if (m.type !== 'ctl' || !video) return;
    const v = video;
    switch (m.cmd) {
      case 'play': v.play().catch(() => {}); break;
      case 'pause': v.pause(); break;
      case 'seek': v.currentTime = m.time; break;
      case 'volume': v.volume = Math.min(1, Math.max(0, m.value / 100)); v.muted = false; break;
      case 'mute': v.muted = !!m.value; break;
    }
  });

  /* ===== Bắt nhịp từ âm thanh của chính video ===== */
  let ac = null, an = null, bins = null, prevBins = null;
  let fluxAvg = 0, lastBeat = 0;
  const srcs = new WeakSet();

  function attachAudio(v) {
    if (v.mediaKeys) return; // nội dung DRM: đụng vào là mất tiếng
    if (!ac) {
      if (!(navigator.userActivation && navigator.userActivation.hasBeenActive)) return;
      ac = new AudioContext();
      an = ac.createAnalyser();
      an.fftSize = 1024;
      an.smoothingTimeConstant = 0;
      an.connect(ac.destination);
      bins = new Uint8Array(an.frequencyBinCount);
      prevBins = new Uint8Array(an.frequencyBinCount);
      ac.onstatechange = () => { if (ac.state === 'suspended') ac.resume().catch(() => {}); };
    }
    if (ac.state !== 'running') { ac.resume().catch(() => {}); return; } // chưa chạy thì chưa gắn, kẻo video bị câm
    if (srcs.has(v)) return;
    srcs.add(v);
    try { ac.createMediaElementSource(v).connect(an); } catch (e) {}
  }

  function analyse() {
    if (!an || !video || video.paused || ac.state !== 'running') return;
    an.getByteFrequencyData(bins);
    let flux = 0;
    for (let i = 1; i <= 12; i++) { // khoảng 45–550 Hz: trống, bass
      const d = bins[i] - prevBins[i];
      if (d > 0) flux += d;
      prevBins[i] = bins[i];
    }
    fluxAvg = fluxAvg * 0.94 + flux * 0.06;
    const now = performance.now();
    if (flux > fluxAvg * 1.6 + 12 && now - lastBeat > 220) {
      lastBeat = now;
      send({ type: 'beat' });
    }
  }
  setInterval(analyse, 30);
  setInterval(() => { if (video && !video.paused && !video.ended) attachAudio(video); }, 1000);
  
  window.addEventListener('pagehide', () => send(
    { type: 'report', s: { state: 'none' } }
  ));
})();
