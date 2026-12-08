// app.js - LOGIC VẬN HÀNH GAME SHOW ĐẠI CHIẾN VẬN MỆNH HN12A10 (MYTHIC RPG EDITION)

// ================= HỆ THỐNG THÔNG BÁO & XÁC NHẬN RPG (THAY THẾ ALERT / CONFIRM) =================
const UI = {
  _confirmCallback: null,

  toast(message, type = 'info', duration = 3200) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `rpg-toast toast-${type}`;
    el.textContent = message;
    container.appendChild(el);

    setTimeout(() => {
      el.classList.add('hiding');
      setTimeout(() => el.remove(), 220);
    }, duration);
  },

  confirm(title, message, onConfirm) {
    this._confirmCallback = onConfirm;
    const modal = document.getElementById('modal-confirm');
    const titleEl = document.getElementById('confirm-modal-title');
    const msgEl = document.getElementById('confirm-modal-message');
    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    if (modal) modal.classList.add('active');
  },

  resolveConfirm(accepted) {
    const modal = document.getElementById('modal-confirm');
    if (modal) modal.classList.remove('active');
    const cb = this._confirmCallback;
    this._confirmCallback = null;
    if (accepted && typeof cb === 'function') {
      cb();
    }
  }
};

// ================= HỆ THỐNG HIỆU ỨNG THẦN THOẠI (CANVAS FX & SHAKE) =================
const FX = {
  ambientCanvas: null,
  ambientCtx: null,
  particles: [],
  ambientAnimId: null,
  enabled: true,

  confettiCanvas: null,
  confettiCtx: null,
  confettiPieces: [],
  confettiAnimId: null,

  initAmbient() {
    this.ambientCanvas = document.getElementById('ambient-magic-canvas');
    if (!this.ambientCanvas) return;
    this.ambientCtx = this.ambientCanvas.getContext('2d');

    const savedPref = localStorage.getItem('HN12A10_AMBIENT_FX');
    this.enabled = savedPref !== 'false';

    const toggleEl = document.getElementById('toggle-ambient-fx');
    if (toggleEl) toggleEl.checked = this.enabled;

    const resize = () => {
      this.ambientCanvas.width = window.innerWidth;
      this.ambientCanvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    // 30 hạt đom đóm nhẹ GPU (không dùng shadowBlur mỗi frame)
    this.particles = [];
    const colors = ['#86efac', '#fde047', '#67e8f9', '#d8b4fe', '#fdba74'];
    for (let i = 0; i < 30; i++) {
      this.particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: Math.random() * 2.2 + 1.1,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 0.4,
        vy: -Math.random() * 0.4 - 0.12,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: Math.random() * 0.025 + 0.01,
        alpha: Math.random() * 0.55 + 0.2,
        pulseSpeed: Math.random() * 0.015 + 0.008,
        pulseDir: 1
      });
    }

    if (this.enabled) {
      this._startAmbientLoop();
    } else {
      this.ambientCanvas.style.display = 'none';
    }
  },

  setEnabled(isOn) {
    this.enabled = Boolean(isOn);
    localStorage.setItem('HN12A10_AMBIENT_FX', String(this.enabled));
    if (!this.ambientCanvas) return;

    if (this.enabled) {
      this.ambientCanvas.style.display = 'block';
      this._startAmbientLoop();
    } else {
      if (this.ambientAnimId) {
        cancelAnimationFrame(this.ambientAnimId);
        this.ambientAnimId = null;
      }
      if (this.ambientCtx) {
        this.ambientCtx.clearRect(0, 0, this.ambientCanvas.width, this.ambientCanvas.height);
      }
      this.ambientCanvas.style.display = 'none';
    }
  },

  _startAmbientLoop() {
    if (this.ambientAnimId || !this.enabled || !this.ambientCtx) return;

    const loop = () => {
      if (!this.enabled || !this.ambientCtx) {
        this.ambientAnimId = null;
        return;
      }

      const w = this.ambientCanvas.width;
      const h = this.ambientCanvas.height;
      this.ambientCtx.clearRect(0, 0, w, h);

      for (const p of this.particles) {
        p.angle += p.angleSpeed;
        p.x += p.vx + Math.sin(p.angle) * 0.35;
        p.y += p.vy;
        p.alpha += p.pulseSpeed * p.pulseDir;
        if (p.alpha >= 0.8) { p.alpha = 0.8; p.pulseDir = -1; }
        else if (p.alpha <= 0.15) { p.alpha = 0.15; p.pulseDir = 1; }

        if (p.y < -15) { p.y = h + 15; p.x = Math.random() * w; }
        if (p.x < -15) p.x = w + 15;
        else if (p.x > w + 15) p.x = -15;

        // Vẽ quầng sáng ngoài nhẹ GPU + nhân sáng ở giữa
        this.ambientCtx.globalAlpha = p.alpha * 0.28;
        this.ambientCtx.fillStyle = p.color;
        this.ambientCtx.beginPath();
        this.ambientCtx.arc(p.x, p.y, p.radius * 2.6, 0, Math.PI * 2);
        this.ambientCtx.fill();

        this.ambientCtx.globalAlpha = p.alpha;
        this.ambientCtx.beginPath();
        this.ambientCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        this.ambientCtx.fill();
      }
      this.ambientCtx.globalAlpha = 1;
      this.ambientAnimId = requestAnimationFrame(loop);
    };
    this.ambientAnimId = requestAnimationFrame(loop);
  },

  screenShake(duration = 450) {
    document.body.classList.remove('shake-impact');
    void document.body.offsetWidth;
    document.body.classList.add('shake-impact');
    setTimeout(() => {
      document.body.classList.remove('shake-impact');
    }, duration);
  },

  confetti(count = 85) {
    this.confettiCanvas = document.getElementById('confetti-canvas');
    if (!this.confettiCanvas) return;
    this.confettiCtx = this.confettiCanvas.getContext('2d');
    this.confettiCanvas.width = window.innerWidth;
    this.confettiCanvas.height = window.innerHeight;

    const colors = ['#f5c451', '#ffe494', '#ef4444', '#10b981', '#38bdf8', '#a855f7', '#ffffff'];
    for (let i = 0; i < count; i++) {
      this.confettiPieces.push({
        x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 260,
        y: window.innerHeight * 0.35 + (Math.random() - 0.5) * 120,
        w: Math.random() * 11 + 6,
        h: Math.random() * 7 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 18,
        vy: -Math.random() * 15 - 5,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        gravity: 0.36,
        drag: 0.985,
        alpha: 1,
        decay: Math.random() * 0.008 + 0.006
      });
    }

    if (!this.confettiAnimId) {
      this._confettiLoop();
    }
  },

  confettiMega() {
    this.confetti(150);
    setTimeout(() => this.confetti(110), 360);
    setTimeout(() => this.confetti(90), 720);
  },

  _confettiLoop() {
    if (!this.confettiCtx) return;
    this.confettiCtx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);

    for (let i = this.confettiPieces.length - 1; i >= 0; i--) {
      const p = this.confettiPieces[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > this.confettiCanvas.height + 20) {
        this.confettiPieces.splice(i, 1);
        continue;
      }

      this.confettiCtx.save();
      this.confettiCtx.translate(p.x, p.y);
      this.confettiCtx.rotate((p.rotation * Math.PI) / 180);
      this.confettiCtx.globalAlpha = p.alpha;
      this.confettiCtx.fillStyle = p.color;
      this.confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      this.confettiCtx.restore();
    }

    if (this.confettiPieces.length > 0) {
      this.confettiAnimId = requestAnimationFrame(() => this._confettiLoop());
    } else {
      this.confettiAnimId = null;
    }
  }
};

// ================= BỘ ĐIỀU KHIỂN GAME CHÍNH =================
const Game = {
  currentScreen: 'diagram',
  screenOrder: ['diagram', 0, 1, 2, 3, 4, 5],
  data: null,
  teams: [],

  // Timer State
  timerInterval: null,
  timerSeconds: 0,
  timerIsRunning: false,
  isMinuteFormat: false,

  // Vòng 1 State
  currentMatch: '1vs2',
  r1QuestionIndex: 0,
  r1CurrentTeamA: null,
  r1CurrentTeamB: null,
  r1ActiveHeroA: null,
  r1ActiveHeroB: null,
  winnerMatchA: null,
  winnerMatchB: null,
  targetPunishTeam: null,

  // Vòng 2 State
  r2QuestionIndex: 0,
  r2ScoreA: 0,
  r2ScoreB: 0,
  r2TeamA: null,
  r2TeamB: null,
  r2ActiveHeroA: null,
  r2ActiveHeroB: null,
  r2SelectedTF: null,
  championTeam: null,

  // Vòng Anh Hùng State
  r3QuestionIndex: 0,
  heroRoster: [],
  currentSpeakerHero: null,
  grandChampionHero: null,

  // Modal Picker State
  pickerCurrentSide: 'A',
  pickerCurrentRound: 1,

  // Video Clips Mặc Định trong assets/video/
  defaultVideoUrls: {
    INTRO: 'assets/video/INTRO.mp4',
    PRE_BOSS: 'assets/video/FINALBOSS.mp4',
    WIN: 'assets/video/TRUEENDING.mp4',
    LOSE: 'assets/video/BADENDING.mp4'
  },
  videoUrls: {
    INTRO: 'assets/video/INTRO.mp4',
    PRE_BOSS: 'assets/video/FINALBOSS.mp4',
    WIN: 'assets/video/TRUEENDING.mp4',
    LOSE: 'assets/video/BADENDING.mp4'
  },
  customVideoNames: {},

  // Faction Metadata
  factionMeta: {
    1: { theme: 'theme-fire', crest: 'assets/icons/crest-dragon.svg', crestClass: 'crest-fire', element: 'Rồng Lửa' },
    2: { theme: 'theme-ice', crest: 'assets/icons/crest-ice.svg', crestClass: 'crest-ice', element: 'Băng Phong' },
    3: { theme: 'theme-thunder', crest: 'assets/icons/crest-thunder.svg', crestClass: 'crest-thunder', element: 'Lôi Thần' },
    4: { theme: 'theme-earth', crest: 'assets/icons/crest-nature.svg', crestClass: 'crest-nature', element: 'Đất Mẹ' }
  },

  applyFactionTheme(el, teamId) {
    if (!el) return;
    el.classList.remove('theme-fire', 'theme-ice', 'theme-thunder', 'theme-earth');
    const meta = this.factionMeta[teamId];
    if (meta?.theme) el.classList.add(meta.theme);
  },

  init() {
    this.loadData();
    this.initDisplaySize();
    this.renderKingdomsSetup();
    this.renderKingdomsBar();
    this.updateMediaStatuses();
    this.bindKeyboardShortcuts();
    this.bindSettingsPopoverEvents();
    FX.initAmbient();

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button, .btn-ctrl, .nav-btn, .big-action-btn, .step-item');
      if (btn) {
        Sound.playRpgClick();
      }
    });
  },

  // ================= CỠ HIỂN THỊ & SETTINGS POPOVER =================
  initDisplaySize() {
    const saved = localStorage.getItem('HN12A10_DISPLAY_SIZE') || 'normal';
    this.setDisplaySize(saved, false);
  },

  setDisplaySize(mode, save = true) {
    const valid = ['compact', 'normal', 'projector'].includes(mode) ? mode : 'normal';
    document.documentElement.dataset.scale = valid;
    if (save) localStorage.setItem('HN12A10_DISPLAY_SIZE', valid);

    document.querySelectorAll('.seg-btn[data-scale-mode]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.scaleMode === valid);
    });
  },

  toggleSettingsPopover(event) {
    if (event) event.stopPropagation();
    const pop = document.getElementById('settings-popover');
    if (pop) pop.classList.toggle('open');
  },

  closeSettingsPopover() {
    const pop = document.getElementById('settings-popover');
    if (pop) pop.classList.remove('open');
  },

  bindSettingsPopoverEvents() {
    document.addEventListener('click', (e) => {
      const pop = document.getElementById('settings-popover');
      const btn = document.getElementById('btn-settings-toggle');
      if (!pop || !pop.classList.contains('open')) return;
      if (!pop.contains(e.target) && (!btn || !btn.contains(e.target))) {
        pop.classList.remove('open');
      }
    });
  },

  // ================= DỮ LIỆU & CHUYỂN MÀN HÌNH =================
  loadData() {
    const DATA_VERSION = '2026-12-08-html-form-v2';
    const savedVersion = localStorage.getItem('HN12A10_QUIZ_DATA_VERSION');
    const saved = localStorage.getItem('HN12A10_QUIZ_DATA');

    if (saved && savedVersion === DATA_VERSION) {
      try {
        this.data = JSON.parse(saved);
      } catch (e) {
        this.data = JSON.parse(JSON.stringify(DEFAULT_GAME_DATA));
      }
    } else {
      this.data = JSON.parse(JSON.stringify(DEFAULT_GAME_DATA));
      localStorage.setItem('HN12A10_QUIZ_DATA_VERSION', DATA_VERSION);
      localStorage.setItem('HN12A10_QUIZ_DATA', JSON.stringify(this.data));
    }

    const canonicalNames = [
      'Tổ 1 - Vương Quốc Rồng Lửa',
      'Tổ 2 - Vương Quốc Băng Phong',
      'Tổ 3 - Vương Quốc Lôi Thần',
      'Tổ 4 - Vương Quốc Đất Mẹ'
    ];

    this.teams = this.data.teams.map((t, idx) => ({
      id: t.id,
      name: t.name || canonicalNames[idx],
      members: [...t.members],
      king: t.king || null,
      score: t.score || 0,
      isEliminated: t.isEliminated || false,
      heroesUsed: t.heroesUsed || [],
      casualties: t.casualties || [],
      pillars: t.pillars || {
        territory: true,
        wealth: true,
        food: true,
        health: true,
        weapon: true
      }
    }));
  },

  saveData() {
    localStorage.setItem('HN12A10_QUIZ_DATA', JSON.stringify(this.data));
  },

  shortTeamName(team) {
    if (!team || !team.name) return 'Đội';
    return team.name.split('-')[0].trim();
  },

  switchScreen(screenIndex) {
    this.currentScreen = screenIndex;
    this.pauseTimer();
    this.closeSettingsPopover();

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(`screen-${screenIndex}`);
    if (target) target.classList.add('active');

    const targetOrder = this.screenOrder.indexOf(screenIndex);
    document.querySelectorAll('.step-item').forEach((step) => {
      const raw = step.dataset.screen;
      const stepKey = raw === 'diagram' ? 'diagram' : Number(raw);
      const stepOrder = this.screenOrder.indexOf(stepKey);
      step.classList.toggle('active', stepKey === screenIndex);
      step.classList.toggle('completed', stepOrder !== -1 && targetOrder !== -1 && stepOrder < targetOrder);
    });

    if (screenIndex === 1) {
      this.renderKingdomsSetup();
    } else if (screenIndex === 2) {
      this.setupRound1Arena();
    } else if (screenIndex === 3) {
      this.setupRound2Arena(true);
    } else if (screenIndex === 4) {
      this.setupHeroRoundArena();
    } else if (screenIndex === 5) {
      this.setupBossArena();
    }
  },

  // ================= BƯỚC 1: PHONG VUA & 4 VƯƠNG QUỐC =================
  renderKingdomsSetup() {
    const container = document.getElementById('kingdoms-setup-grid');
    if (!container) return;
    container.innerHTML = '';

    this.teams.forEach(team => {
      const meta = this.factionMeta[team.id] || { theme: 'theme-fire', crest: 'assets/icons/crest-dragon.svg', crestClass: 'crest-fire', element: 'Vương Quốc' };
      const card = document.createElement('div');
      card.className = `kingdom-card ${meta.theme}`;

      const chipsHtml = team.members.map((m, mIdx) => `
        <button type="button" class="member-chip clickable ${m === team.king ? 'is-king' : ''}" onclick="Game.selectKingManual(${team.id}, ${mIdx})" title="Click để phong ${m} làm Vua">
          <span class="chip-name">${m}</span>
          ${m === team.king ? '<span class="chip-king-badge"><img src="assets/icons/crown.svg" class="mini-crown-icon" alt=""> Vua</span>' : ''}
        </button>
      `).join('');

      card.innerHTML = `
        <div class="card-top">
          <span class="kingdom-pill-badge">VƯƠNG QUỐC ${team.id}</span>
          <button type="button" class="btn-crown-king" onclick="Game.crownKing(${team.id})">
            <img src="assets/icons/crown.svg" class="mini-crown-icon" alt=""> Random Vua
          </button>
        </div>

        <div class="kingdom-name">${team.name}</div>

        <div class="kingdom-crest-hero">
          <img src="${meta.crest}" class="kingdom-crest-3d ${meta.crestClass}" alt="${meta.element}">
        </div>

        <div class="king-display-box ${team.king ? 'is-crowned' : ''}">
          <div class="king-name-title ${team.king ? '' : 'unselected'}" id="king-display-${team.id}">
            ${team.king ? team.king : 'Chưa có Vua'}
          </div>
          <div class="king-subtitle">Miễn đấu • Cộng điểm sẵn</div>
        </div>

        <div class="pillars-sub-header">
          3 TRỤ SINH TỬ (!) • 2 TRỤ SUY YẾU
        </div>
        <div class="pillars-container" id="setup-pillars-${team.id}">
          ${this.renderPillarsHTML(team)}
        </div>

        <div class="roster-sub-header">
          <span>DÂN CƯ (${team.members.length} người)</span>
          <span>Click tên để phong Vua</span>
        </div>
        <div class="roster-chips-grid">
          ${chipsHtml}
        </div>
      `;
      container.appendChild(card);
    });
  },

  selectKingManual(teamId, memberIdx) {
    Sound.init();
    const team = this.teams.find(t => t.id === teamId);
    if (!team || !team.members[memberIdx]) return;

    team.king = team.members[memberIdx];
    Sound.playFanfare();
    FX.confetti(45);
    this.renderKingdomsSetup();
    this.renderKingdomsBar();
    UI.toast(`Đã phong ${team.king} làm Vua của ${this.shortTeamName(team)}!`, 'success');
  },

  crownKing(teamId) {
    Sound.init();
    const team = this.teams.find(t => t.id === teamId);
    if (!team || team.members.length === 0) return;

    let ticks = 0;
    const interval = setInterval(() => {
      const randomName = team.members[Math.floor(Math.random() * team.members.length)];
      const display = document.getElementById(`king-display-${team.id}`);
      if (display) display.textContent = randomName;
      Sound.playSpinTick();
      ticks++;

      if (ticks > 14) {
        clearInterval(interval);
        const finalKing = team.members[Math.floor(Math.random() * team.members.length)];
        team.king = finalKing;
        Sound.playFanfare();
        Sound.playVictoryChime();
        FX.confetti(70);
        this.renderKingdomsSetup();
        this.renderKingdomsBar();
        UI.toast(`${finalKing} trở thành Vua của ${this.shortTeamName(team)}!`, 'success');
      }
    }, 70);
  },

  crownAllKings() {
    Sound.init();
    let count = 0;
    this.teams.forEach(t => {
      if (!t.king && t.members.length > 0) {
        t.king = t.members[Math.floor(Math.random() * t.members.length)];
        count++;
      }
    });

    if (count > 0) {
      Sound.playFanfare();
      FX.confetti(90);
      this.renderKingdomsSetup();
      this.renderKingdomsBar();
      UI.toast(`Đã phong Vua nhanh cho ${count} vương quốc!`, 'success');
    } else {
      UI.toast('Cả 4 vương quốc đều đã có Vua. Click vào tên thành viên nếu muốn đổi.', 'info');
    }
  },

  renderPillarsHTML(team) {
    const p = team.pillars;
    return `
      <div class="pillar-item ${!p.territory ? 'lost' : ''} fatal" title="Lãnh thổ (Sinh tử): Mất là thua ngay lập tức!">
        <span class="p-icon"><img src="assets/icons/castle.svg" class="pillar-game-svg" alt="Lãnh Thổ"></span>
        <span class="pillar-label">Lãnh Thổ</span>
      </div>
      <div class="pillar-item ${!p.wealth ? 'lost' : ''} fatal" title="Của cải (Sinh tử): Mất là bạo loạn đầu hàng (Thua ngay)!">
        <span class="p-icon"><img src="assets/icons/gold-chest.svg" class="pillar-game-svg" alt="Của Cải"></span>
        <span class="pillar-label">Của Cải</span>
      </div>
      <div class="pillar-item ${!p.weapon ? 'lost' : ''} fatal" title="Vũ khí (Sinh tử): Mất khí giới là THUA NGAY LẬP TỨC!">
        <span class="p-icon"><img src="assets/icons/swords.svg" class="pillar-game-svg" alt="Vũ Khí"></span>
        <span class="pillar-label">Vũ Khí</span>
      </div>
      <div class="pillar-item ${!p.food ? 'lost' : ''} non-fatal" title="Lương thực (Suy yếu): Đói giảm 30% quân số">
        <span class="p-icon"><img src="assets/icons/wheat.svg" class="pillar-game-svg" alt="Lương Thực"></span>
        <span class="pillar-label">Lương Thực</span>
      </div>
      <div class="pillar-item ${!p.health ? 'lost' : ''} non-fatal" title="Sức khỏe (Suy yếu): Dịch bệnh giảm 50% quân số">
        <span class="p-icon"><img src="assets/icons/potion-red.png" class="pillar-pixel-img" alt="Sức Khỏe"></span>
        <span class="pillar-label">Sức Khỏe</span>
      </div>
    `;
  },

  startRound1WithMatchup() {
    this.teams.forEach(t => {
      if (!t.king && t.members.length > 0) {
        t.king = t.members[Math.floor(Math.random() * t.members.length)];
      }
    });

    this.switchScreen(2);
    this.triggerMatchupAnimation('1vs2');
  },

  // ================= THANH CỤC DIỆN 4 VƯƠNG QUỐC (NẰM NGANG) =================
  renderKingdomsBar() {
    const bar = document.getElementById('all-kingdoms-bar');
    if (!bar) return;

    bar.innerHTML = this.teams.map(team => {
      const meta = this.factionMeta[team.id] || { theme: 'theme-fire', crest: 'assets/icons/swords.svg' };
      const matchKey = (team.id === 1 || team.id === 2) ? '1vs2' : '3vs4';
      const isActive = this.currentMatch === matchKey;

      let statusTag = '';
      if (team.isEliminated) {
        statusTag = '<span class="status-tag status-tag-cooked"><img src="assets/icons/skull.svg" class="mini-status-icon" alt=""> BỊ LOẠI</span>';
      } else if (isActive) {
        statusTag = '<span class="status-tag status-tag-fighting"><img src="assets/icons/swords.svg" class="mini-status-icon" alt=""> ĐANG ĐẤU</span>';
      } else {
        statusTag = '<span class="status-tag status-tag-waiting">ĐANG CHỜ</span>';
      }

      const p = team.pillars;
      return `
        <div class="kingdom-bar-pill ${meta.theme || ''} ${isActive ? 'is-active' : ''} ${team.isEliminated ? 'is-cooked' : ''}"
             onclick="Game.setMatch('${matchKey}', false)"
             title="Click để chuyển sang nhánh đấu của ${this.shortTeamName(team)}">
          <div class="bar-pill-info">
            <div class="bar-pill-name">
              <img src="${meta.crest}" class="mini-crest-svg" alt="">
              <span>${this.shortTeamName(team)}</span>
            </div>
            <div class="bar-pill-king">
              <img src="assets/icons/crown.svg" class="mini-status-icon" alt="">
              <span>${team.king || 'Chưa có Vua'}</span>
            </div>
          </div>
          <div class="bar-pill-right">
            ${statusTag}
            <div class="bar-pill-pillars">
              <span class="mini-p-dot ${!p.territory ? 'lost' : ''}" title="Lãnh thổ"><img src="assets/icons/castle.svg" class="mini-dot-svg" alt=""></span>
              <span class="mini-p-dot ${!p.wealth ? 'lost' : ''}" title="Của cải"><img src="assets/icons/gold-chest.svg" class="mini-dot-svg" alt=""></span>
              <span class="mini-p-dot ${!p.weapon ? 'lost' : ''}" title="Vũ khí"><img src="assets/icons/swords.svg" class="mini-dot-svg" alt=""></span>
              <span class="mini-p-dot ${!p.food ? 'lost' : ''}" title="Lương thực"><img src="assets/icons/wheat.svg" class="mini-dot-svg" alt=""></span>
              <span class="mini-p-dot ${!p.health ? 'lost' : ''}" title="Sức khỏe"><img src="assets/icons/potion-red.png" class="mini-dot-img" alt=""></span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  // ================= HIỆU ỨNG GHÉP TRẬN (VS) FANTASY =================
  triggerMatchupAnimation(matchKey, autoRoll = true) {
    Sound.init();
    const key = matchKey || (this.currentScreen === 3 ? 'FINAL' : this.currentMatch);
    this.activeMatchupKey = key;
    let tA, tB;
    if (key === '1vs2') {
      tA = this.teams.find(t => t.id === 1);
      tB = this.teams.find(t => t.id === 2);
    } else if (key === '3vs4') {
      tA = this.teams.find(t => t.id === 3);
      tB = this.teams.find(t => t.id === 4);
    } else if (key === 'FINAL') {
      tA = this.r2TeamA || this.teams[0];
      tB = this.r2TeamB || this.teams[2];
    }

    if (!tA || !tB) return;

    this.matchupTeamA = tA;
    this.matchupTeamB = tB;

    const metaA = this.factionMeta[tA.id] || { theme: 'theme-fire', crest: 'assets/icons/crest-dragon.svg', crestClass: 'crest-fire', element: 'Rồng Lửa' };
    const metaB = this.factionMeta[tB.id] || { theme: 'theme-ice', crest: 'assets/icons/crest-ice.svg', crestClass: 'crest-ice', element: 'Băng Phong' };

    const sideA = document.getElementById('matchup-side-A');
    const sideB = document.getElementById('matchup-side-B');
    if (sideA) sideA.className = `matchup-side left ${metaA.theme}`;
    if (sideB) sideB.className = `matchup-side right ${metaB.theme}`;

    document.getElementById('matchup-crest-A').innerHTML = `<img src="${metaA.crest}" class="matchup-crest-asset ${metaA.crestClass}" alt="${metaA.element}">`;
    document.getElementById('matchup-name-A').textContent = tA.name;
    document.getElementById('matchup-king-A').innerHTML = `<span class="king-crest-pip">⊚</span> Vua: ${tA.king || 'Chưa chọn'}`;

    document.getElementById('matchup-crest-B').innerHTML = `<img src="${metaB.crest}" class="matchup-crest-asset ${metaB.crestClass}" alt="${metaB.element}">`;
    document.getElementById('matchup-name-B').textContent = tB.name;
    document.getElementById('matchup-king-B').innerHTML = `<span class="king-crest-pip">⊚</span> Vua: ${tB.king || 'Chưa chọn'}`;

    const curHeroA = this.currentScreen === 3 ? this.r2ActiveHeroA : this.r1ActiveHeroA;
    const curHeroB = this.currentScreen === 3 ? this.r2ActiveHeroB : this.r1ActiveHeroB;

    const trackA = document.getElementById('matchup-reel-track-A');
    const trackB = document.getElementById('matchup-reel-track-B');
    if (trackA) {
      trackA.style.transition = 'none';
      trackA.style.transform = 'translateY(0)';
      trackA.innerHTML = `<div class="matchup-reel-item selected">${curHeroA || 'Chưa chọn'}</div>`;
    }
    if (trackB) {
      trackB.style.transition = 'none';
      trackB.style.transform = 'translateY(0)';
      trackB.innerHTML = `<div class="matchup-reel-item selected">${curHeroB || 'Chưa chọn'}</div>`;
    }

    const modal = document.getElementById('matchup-modal');
    modal.classList.add('active');
    FX.screenShake(320);
    Sound.playSlam();

    clearTimeout(this.matchupTimeout);

    if (autoRoll) {
      this.rollMatchupReels();
    } else {
      Sound.playFanfare();
    }
  },

  rollMatchupReels() {
    Sound.init();
    const tA = this.matchupTeamA;
    const tB = this.matchupTeamB;
    if (!tA || !tB) return;

    if (!tA.casualties) tA.casualties = [];
    if (!tB.casualties) tB.casualties = [];

    let cA = tA.members.filter(m => m !== tA.king && !tA.casualties.some(c => c.name === m));
    if (cA.length === 0) cA = tA.members;

    let cB = tB.members.filter(m => m !== tB.king && !tB.casualties.some(c => c.name === m));
    if (cB.length === 0) cB = tB.members;

    const finalA = cA[Math.floor(Math.random() * cA.length)];
    const finalB = cB[Math.floor(Math.random() * cB.length)];

    const total = 24;
    const seqA = [];
    const seqB = [];
    for (let i = 0; i < total - 1; i++) {
      seqA.push(cA[Math.floor(Math.random() * cA.length)]);
      seqB.push(cB[Math.floor(Math.random() * cB.length)]);
    }
    seqA.push(finalA);
    seqB.push(finalB);

    const trackA = document.getElementById('matchup-reel-track-A');
    const trackB = document.getElementById('matchup-reel-track-B');
    const boxA = document.getElementById('matchup-box-A');
    const boxB = document.getElementById('matchup-box-B');

    if (!trackA || !trackB) return;

    trackA.style.transition = 'none';
    trackA.style.transform = 'translateY(0)';
    trackA.innerHTML = seqA.map((name, i) => `<div class="matchup-reel-item ${i === total - 1 ? 'selected' : ''}">${name}</div>`).join('');

    trackB.style.transition = 'none';
    trackB.style.transform = 'translateY(0)';
    trackB.innerHTML = seqB.map((name, i) => `<div class="matchup-reel-item ${i === total - 1 ? 'selected' : ''}">${name}</div>`).join('');

    void trackA.offsetHeight;
    void trackB.offsetHeight;

    const itemHeight = (trackA.firstElementChild && trackA.firstElementChild.offsetHeight) ? trackA.firstElementChild.offsetHeight : 46;

    if (boxA) boxA.classList.add('spinning');
    if (boxB) boxB.classList.add('spinning');

    trackA.style.transition = 'transform 2.2s cubic-bezier(0.12, 0.88, 0.24, 1)';
    trackA.style.transform = `translateY(-${(total - 1) * itemHeight}px)`;

    trackB.style.transition = 'transform 2.2s cubic-bezier(0.12, 0.88, 0.24, 1)';
    trackB.style.transform = `translateY(-${(total - 1) * itemHeight}px)`;

    let tickCount = 0;
    const tickInterval = setInterval(() => {
      Sound.playSpinTick();
      tickCount++;
      if (tickCount > 18) clearInterval(tickInterval);
    }, 110);

    setTimeout(() => {
      clearInterval(tickInterval);
      if (boxA) boxA.classList.remove('spinning');
      if (boxB) boxB.classList.remove('spinning');

      Sound.playFanfare();

      trackA.style.transition = 'none';
      trackA.style.transform = 'translateY(0)';
      trackA.innerHTML = `<div class="matchup-reel-item selected" id="matchup-hero-A">${finalA}</div>`;

      trackB.style.transition = 'none';
      trackB.style.transform = 'translateY(0)';
      trackB.innerHTML = `<div class="matchup-reel-item selected" id="matchup-hero-B">${finalB}</div>`;

      if (this.currentScreen === 3) {
        this.r2ActiveHeroA = finalA;
        this.r2ActiveHeroB = finalB;
        if (!tA.heroesUsed.includes(finalA)) tA.heroesUsed.push(finalA);
        if (!tB.heroesUsed.includes(finalB)) tB.heroesUsed.push(finalB);
        this.updateRound2TeamDisplays();
      } else {
        this.r1ActiveHeroA = finalA;
        this.r1ActiveHeroB = finalB;
        if (!tA.heroesUsed.includes(finalA)) tA.heroesUsed.push(finalA);
        if (!tB.heroesUsed.includes(finalB)) tB.heroesUsed.push(finalB);
        this.updateRound1TeamDisplays();
      }
    }, 2250);
  },

  closeMatchupAnimation() {
    clearTimeout(this.matchupTimeout);
    const modal = document.getElementById('matchup-modal');
    if (modal) modal.classList.remove('active');
  },

  summonBothHeroes() {
    this.triggerMatchupAnimation(this.currentMatch, true);
  },

  // ================= BƯỚC 2: VÒNG 1 (TỨ KẾT ĐẤU LOẠI) =================
  setMatch(matchKey, showOverlay = true) {
    this.currentMatch = matchKey;
    this.r1QuestionIndex = 0;
    this.r1ActiveHeroA = null;
    this.r1ActiveHeroB = null;

    this.setupRound1Arena();
    if (showOverlay) {
      this.triggerMatchupAnimation(matchKey);
    }
  },

  setupRound1Arena() {
    if (this.currentMatch === '1vs2') {
      this.r1CurrentTeamA = this.teams.find(t => t.id === 1);
      this.r1CurrentTeamB = this.teams.find(t => t.id === 2);
    } else {
      this.r1CurrentTeamA = this.teams.find(t => t.id === 3);
      this.r1CurrentTeamB = this.teams.find(t => t.id === 4);
    }

    const tabA = document.getElementById('tab-match-a');
    const tabB = document.getElementById('tab-match-b');
    if (tabA) tabA.classList.toggle('btn-ctrl-primary', this.currentMatch === '1vs2');
    if (tabB) tabB.classList.toggle('btn-ctrl-primary', this.currentMatch === '3vs4');

    this.updateRound1TeamDisplays();
    this.renderKingdomsBar();
    this.loadQuestionR1();
  },

  renderTeamRoster(team, currentHero, listElId, countElId) {
    const listEl = document.getElementById(listElId);
    const countEl = document.getElementById(countElId);
    if (!listEl || !team) return;

    if (!team.casualties) team.casualties = [];

    const nonKingMembers = team.members.filter(m => m !== team.king);
    const livingCount = nonKingMembers.filter(m => !team.casualties.some(c => c.name === m)).length;
    if (countEl) {
      countEl.textContent = `${livingCount}/${nonKingMembers.length}`;
    }

    listEl.innerHTML = team.members.map(m => {
      const isKing = m === team.king;
      const casualty = team.casualties.find(c => c.name === m);
      const isFighter = m === currentHero;

      if (isKing) {
        return `
          <div class="roster-member-row is-king" title="${m} — Vua (Miễn đấu)">
            <span class="roster-m-name"><img src="assets/icons/crown.svg" class="mini-crown-icon" alt=""> ${m}</span>
          </div>
        `;
      }
      if (casualty) {
        return `
          <div class="roster-member-row is-casualty" title="${m} — Bị loại: ${casualty.reason}">
            <span class="roster-m-name"><img src="assets/icons/skull.svg" class="mini-status-icon" alt=""> ${m}</span>
          </div>
        `;
      }
      if (isFighter) {
        return `
          <div class="roster-member-row is-active-fighter" title="${m} — Đang ra trận">
            <span class="roster-m-name"><img src="assets/icons/swords.svg" class="mini-status-icon" alt=""> ${m}</span>
          </div>
        `;
      }
      return `
        <div class="roster-member-row" title="${m} — Sẵn sàng">
          <span class="roster-m-name"><span class="roster-dot-ready" aria-hidden="true"></span> ${m}</span>
        </div>
      `;
    }).join('');
  },

  updateRound1TeamDisplays() {
    const tA = this.r1CurrentTeamA;
    const tB = this.r1CurrentTeamB;
    if (!tA || !tB) return;

    const metaA = this.factionMeta[tA.id] || { crest: 'assets/icons/crest-dragon.svg', element: 'Vương Quốc' };
    const metaB = this.factionMeta[tB.id] || { crest: 'assets/icons/crest-ice.svg', element: 'Vương Quốc' };

    const panelA = document.getElementById('r1-panel-teamA');
    this.applyFactionTheme(panelA, tA.id);
    const crestA = document.getElementById('r1-teamA-crest');
    if (crestA) { crestA.src = metaA.crest; crestA.alt = metaA.element; }

    document.getElementById('r1-teamA-badge').textContent = `TỔ ${tA.id}`;
    document.getElementById('r1-teamA-name').textContent = tA.name;
    document.getElementById('r1-teamA-king').innerHTML = `<img src="assets/icons/crown.svg" class="mini-crown-icon" alt=""> Vua: ${tA.king || 'Chưa chọn'}`;
    const heroElA = document.getElementById('r1-teamA-hero');
    if (heroElA) heroElA.textContent = this.r1ActiveHeroA || 'Chưa triệu hồi';
    document.getElementById('r1-teamA-pillars').innerHTML = this.renderPillarsHTML(tA);
    if (panelA) panelA.classList.toggle('is-defeated', tA.isEliminated);
    this.renderTeamRoster(tA, this.r1ActiveHeroA, 'r1-teamA-roster-list', 'r1-teamA-roster-count');

    const panelB = document.getElementById('r1-panel-teamB');
    this.applyFactionTheme(panelB, tB.id);
    const crestB = document.getElementById('r1-teamB-crest');
    if (crestB) { crestB.src = metaB.crest; crestB.alt = metaB.element; }

    document.getElementById('r1-teamB-badge').textContent = `TỔ ${tB.id}`;
    document.getElementById('r1-teamB-name').textContent = tB.name;
    document.getElementById('r1-teamB-king').innerHTML = `<img src="assets/icons/crown.svg" class="mini-crown-icon" alt=""> Vua: ${tB.king || 'Chưa chọn'}`;
    const heroElB = document.getElementById('r1-teamB-hero');
    if (heroElB) heroElB.textContent = this.r1ActiveHeroB || 'Chưa triệu hồi';
    document.getElementById('r1-teamB-pillars').innerHTML = this.renderPillarsHTML(tB);
    if (panelB) panelB.classList.toggle('is-defeated', tB.isEliminated);
    this.renderTeamRoster(tB, this.r1ActiveHeroB, 'r1-teamB-roster-list', 'r1-teamB-roster-count');

    // Cập nhật tên đội thật lên nút phán quyết
    const shortA = this.shortTeamName(tA);
    const shortB = this.shortTeamName(tB);
    const btnWinA = document.getElementById('r1-btn-win-a');
    const btnWinB = document.getElementById('r1-btn-win-b');
    if (btnWinA) btnWinA.innerHTML = `<img src="assets/icons/check.svg" class="mini-game-icon" alt=""> ${shortA} Đúng (Phạt ${shortB})`;
    if (btnWinB) btnWinB.innerHTML = `<img src="assets/icons/check.svg" class="mini-game-icon" alt=""> ${shortB} Đúng (Phạt ${shortA})`;

    // Hiển thị banner nếu 1 trong 2 đội đã bị loại
    const banner = document.getElementById('r1-branch-banner');
    if (banner) {
      if (tA.isEliminated || tB.isEliminated) {
        const winner = tA.isEliminated ? tB : tA;
        const loser = tA.isEliminated ? tA : tB;
        const nextAction = this.currentMatch === '1vs2'
          ? `<button type="button" class="btn-ctrl btn-ctrl-primary btn-sm" onclick="Game.setMatch('3vs4')">Chuyển Nhánh 2 (Tổ 3 vs Tổ 4) ➔</button>`
          : `<button type="button" class="btn-ctrl btn-ctrl-primary btn-sm" onclick="Game.proceedToRound2()">Bước vào Vòng 2 Chung Kết ➔</button>`;

        banner.style.display = 'flex';
        banner.innerHTML = `
          <span><strong class="text-green">${winner.name}</strong> giành chiến thắng nhánh đấu! (${this.shortTeamName(loser)} đã bị loại)</span>
          ${nextAction}
        `;
      } else {
        banner.style.display = 'none';
        banner.innerHTML = '';
      }
    }
  },

  spinReel(side, round = 1, onComplete = null) {
    Sound.init();
    const team = round === 1
      ? (side === 'A' ? this.r1CurrentTeamA : this.r1CurrentTeamB)
      : (side === 'A' ? this.r2TeamA : this.r2TeamB);
    if (!team) return;

    if (!team.casualties) team.casualties = [];
    let candidates = team.members.filter(m => m !== team.king && !team.casualties.some(c => c.name === m));
    if (candidates.length === 0) {
      candidates = team.members.filter(m => !team.casualties.some(c => c.name === m));
      if (candidates.length === 0) candidates = team.members;
    }

    const finalHero = candidates[Math.floor(Math.random() * candidates.length)];
    const prefix = round === 1 ? 'r1' : 'r2';
    const track = document.getElementById(`${prefix}-reel-track-${side}`);
    const box = document.getElementById(`${prefix}-team${side}-box`);
    if (!track) return;

    const totalItems = 24;
    const namesSeq = [];
    for (let i = 0; i < totalItems - 1; i++) {
      namesSeq.push(candidates[Math.floor(Math.random() * candidates.length)]);
    }
    namesSeq.push(finalHero);

    track.style.transition = 'none';
    track.style.transform = 'translateY(0)';
    track.innerHTML = namesSeq.map((name, idx) => `
      <div class="hero-reel-item ${idx === totalItems - 1 ? 'selected' : ''}" id="${idx === totalItems - 1 ? `${prefix}-team${side}-hero` : ''}">${name}</div>
    `).join('');

    void track.offsetHeight;
    const itemHeight = (track.firstElementChild && track.firstElementChild.offsetHeight) ? track.firstElementChild.offsetHeight : 42;

    if (box) box.classList.add('spinning');
    track.style.transition = 'transform 2.2s cubic-bezier(0.12, 0.88, 0.24, 1)';
    track.style.transform = `translateY(-${(totalItems - 1) * itemHeight}px)`;

    let tickCount = 0;
    const tickInterval = setInterval(() => {
      Sound.playSpinTick();
      tickCount++;
      if (tickCount > 16) clearInterval(tickInterval);
    }, 110);

    setTimeout(() => {
      clearInterval(tickInterval);
      if (box) box.classList.remove('spinning');

      track.style.transition = 'none';
      track.style.transform = 'translateY(0)';
      track.innerHTML = `<div class="hero-reel-item selected" id="${prefix}-team${side}-hero">${finalHero}</div>`;

      if (round === 1) {
        if (side === 'A') this.r1ActiveHeroA = finalHero;
        else this.r1ActiveHeroB = finalHero;
      } else {
        if (side === 'A') this.r2ActiveHeroA = finalHero;
        else this.r2ActiveHeroB = finalHero;
      }

      if (!team.heroesUsed.includes(finalHero)) team.heroesUsed.push(finalHero);
      Sound.playFanfare();

      if (round === 1) this.updateRound1TeamDisplays();
      else this.updateRound2TeamDisplays();

      if (onComplete) onComplete(finalHero);
    }, 2250);
  },

  summonHero(side) {
    this.spinReel(side, 1);
  },

  summonHeroR2(side) {
    this.spinReel(side, 2);
  },

  // ================= CHỌN ANH HÙNG THỦ CÔNG =================
  openManualHeroPicker(side) {
    this._openHeroPickerForTeam(side, 1, side === 'A' ? this.r1CurrentTeamA : this.r1CurrentTeamB);
  },

  openManualHeroPickerR2(side) {
    this._openHeroPickerForTeam(side, 2, side === 'A' ? this.r2TeamA : this.r2TeamB);
  },

  _openHeroPickerForTeam(side, round, team) {
    this.pickerCurrentSide = side;
    this.pickerCurrentRound = round;
    if (!team) return;

    document.getElementById('picker-team-name').textContent = team.name;
    const list = document.getElementById('picker-members-list');
    list.innerHTML = '';

    if (!team.casualties) team.casualties = [];

    team.members.forEach(m => {
      const isKing = m === team.king;
      const casualty = team.casualties.find(c => c.name === m);

      const btn = document.createElement('button');
      btn.type = 'button';
      if (isKing) {
        btn.className = 'picker-member-btn is-king';
        btn.innerHTML = `<span class="picker-name"><img src="assets/icons/crown.svg" class="mini-crown-icon" alt=""> ${m}</span><span class="picker-meta">Vua (Miễn đấu)</span>`;
        btn.disabled = true;
      } else if (casualty) {
        btn.className = 'picker-member-btn is-casualty';
        btn.innerHTML = `<span class="picker-name"><img src="assets/icons/skull.svg" class="mini-status-icon" alt=""> ${m}</span><span class="picker-meta">${casualty.reason}</span>`;
        btn.disabled = true;
      } else {
        btn.className = 'picker-member-btn';
        btn.innerHTML = `<span class="picker-name"><img src="assets/icons/swords.svg" class="mini-status-icon" alt=""> ${m}</span><span class="picker-meta picker-select-cta">Chọn ➔</span>`;
        btn.onclick = () => this.selectManualHero(m);
      }
      list.appendChild(btn);
    });

    document.getElementById('modal-hero-picker').classList.add('active');
  },

  selectManualHero(heroName) {
    Sound.init();
    const prefix = this.pickerCurrentRound === 1 ? 'r1' : 'r2';
    const side = this.pickerCurrentSide;
    const track = document.getElementById(`${prefix}-reel-track-${side}`);
    if (track) {
      track.style.transition = 'none';
      track.style.transform = 'translateY(0)';
      track.innerHTML = `<div class="hero-reel-item selected" id="${prefix}-team${side}-hero">${heroName}</div>`;
    }

    if (this.pickerCurrentRound === 1) {
      if (side === 'A') {
        this.r1ActiveHeroA = heroName;
        if (!this.r1CurrentTeamA.heroesUsed.includes(heroName)) this.r1CurrentTeamA.heroesUsed.push(heroName);
      } else {
        this.r1ActiveHeroB = heroName;
        if (!this.r1CurrentTeamB.heroesUsed.includes(heroName)) this.r1CurrentTeamB.heroesUsed.push(heroName);
      }
      this.updateRound1TeamDisplays();
    } else if (this.pickerCurrentRound === 2) {
      if (side === 'A') {
        this.r2ActiveHeroA = heroName;
        if (!this.r2TeamA.heroesUsed.includes(heroName)) this.r2TeamA.heroesUsed.push(heroName);
      } else {
        this.r2ActiveHeroB = heroName;
        if (!this.r2TeamB.heroesUsed.includes(heroName)) this.r2TeamB.heroesUsed.push(heroName);
      }
      this.updateRound2TeamDisplays();
    }

    Sound.playFanfare();
    this.closeManualHeroPicker();
  },

  closeManualHeroPicker() {
    document.getElementById('modal-hero-picker').classList.remove('active');
  },

  loadQuestionR1() {
    const list = this.data.round1.filter(q => q.match === this.currentMatch);
    const q = list[this.r1QuestionIndex] || list[0];
    if (!q) return;

    document.getElementById('r1-progress').textContent = `Câu ${this.r1QuestionIndex + 1} / ${list.length}`;
    document.getElementById('r1-question-text').textContent = q.question;

    const expBox = document.getElementById('r1-explain-box');
    if (expBox) {
      expBox.style.display = 'none';
      expBox.innerHTML = '';
    }

    const optGrid = document.getElementById('r1-options-grid');
    optGrid.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.id = `r1-opt-${idx}`;
      // Loại bỏ tiền tố "A. " lặp lại nếu đã có badge A/B/C/D
      const cleanOpt = opt.replace(/^[A-D]\.\s*/i, '');
      const badgeSpan = document.createElement('span');
      badgeSpan.className = 'opt-badge';
      badgeSpan.textContent = letters[idx] || (idx + 1);

      const textSpan = document.createElement('span');
      textSpan.className = 'opt-text';
      textSpan.textContent = cleanOpt;

      btn.appendChild(badgeSpan);
      btn.appendChild(textSpan);
      btn.onclick = () => {
        Sound.playRpgClick();
        document.querySelectorAll('#r1-options-grid .option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      };
      optGrid.appendChild(btn);
    });

    this.resetTimer(60);
  },

  revealAnswerR1() {
    Sound.init();
    const list = this.data.round1.filter(q => q.match === this.currentMatch);
    const q = list[this.r1QuestionIndex];
    if (!q) return;

    document.querySelectorAll('#r1-options-grid .option-btn').forEach((btn, idx) => {
      btn.classList.remove('correct', 'wrong');
      if (idx === q.correctAnswer) {
        btn.classList.add('correct');
      } else {
        btn.classList.add('wrong');
      }
    });

    const expBox = document.getElementById('r1-explain-box');
    if (expBox && q.explain) {
      expBox.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = 'GIẢI THÍCH: ';
      const expText = document.createElement('span');
      expText.textContent = q.explain;
      expBox.appendChild(strong);
      expBox.appendChild(expText);
      expBox.style.display = 'block';
    }

    Sound.playCorrect();
    FX.confetti(45);
  },

  judgeR1(result) {
    Sound.init();
    if (result === 'A_WIN') {
      this.openPunishmentModal(this.r1CurrentTeamB);
    } else if (result === 'B_WIN') {
      this.openPunishmentModal(this.r1CurrentTeamA);
    }
  },

  prevQuestionR1() {
    if (this.r1QuestionIndex > 0) {
      this.r1QuestionIndex--;
      this.loadQuestionR1();
    } else {
      UI.toast('Đang ở câu hỏi đầu tiên của nhánh đấu.', 'info');
    }
  },

  nextQuestionR1() {
    const list = this.data.round1.filter(q => q.match === this.currentMatch);
    if (this.r1QuestionIndex < list.length - 1) {
      this.r1QuestionIndex++;
      this.loadQuestionR1();
    } else {
      UI.toast(`Đã hết câu hỏi ${this.currentMatch === '1vs2' ? 'Nhánh 1' : 'Nhánh 2'}! Kiểm tra đội thắng hoặc chuyển vòng.`, 'info', 4200);
    }
  },

  // ================= VÒNG QUAY TRỪNG PHẠT 5 YẾU TỐ =================
  openPunishmentModal(team) {
    if (!team) return;
    this.targetPunishTeam = team;
    document.getElementById('punish-team-target').textContent = team.name;
    document.getElementById('roulette-icon').innerHTML = '<img src="assets/icons/dice.svg" class="roulette-game-svg" alt="Roulette">';
    document.getElementById('roulette-name').textContent = 'Bấm nút để quay số mệnh...';
    document.getElementById('roulette-effect').textContent = '1 trong các Trụ Cột Sinh Tồn còn lại sẽ bị tước đoạt!';
    document.getElementById('btn-spin-punish').style.display = 'inline-flex';
    document.getElementById('btn-close-punish').style.display = 'none';

    document.getElementById('modal-punishment').classList.add('active');
  },

  executeSpinPunishment() {
    Sound.init();
    const team = this.targetPunishTeam;
    if (!team) return;

    document.getElementById('btn-spin-punish').style.display = 'none';

    // 5 Trụ cột duy nhất kèm trọng số tỉ lệ (giảm tỉ lệ loại ngay từ đầu, tăng tỉ lệ mất lương thực/sức khỏe)
    const fullPool = [
      { key: 'territory', icon: 'assets/icons/castle.svg', name: 'LÃNH THỔ', effect: 'MẤT LÃNH THỔ = TỔ BỊ XÓA SỔ (THUA NGAY)!', fatal: true, weight: 10 },
      { key: 'wealth', icon: 'assets/icons/gold-chest.svg', name: 'CỦA CẢI', effect: 'MẤT CỦA CẢI = DÂN BẠO LOẠN, ĐẦU HÀNG (THUA NGAY)!', fatal: true, weight: 10 },
      { key: 'weapon', icon: 'assets/icons/swords.svg', name: 'VŨ KHÍ', effect: 'MẤT VŨ KHÍ = BỊ TƯỚC KHÍ GIỚI (THUA NGAY)!', fatal: true, weight: 10 },
      { key: 'food', icon: 'assets/icons/wheat.svg', name: 'LƯƠNG THỰC', effect: 'ĐÓI KHÁT: GIẢM 30% QUÂN SỐ!', fatal: false, weight: 35 },
      { key: 'health', icon: 'assets/icons/potion-red.png', isPixelImg: true, name: 'SỨC KHỎE', effect: 'DỊCH BỆNH: GIẢM 50% QUÂN SỐ!', fatal: false, weight: 35 }
    ];

    // Chỉ quay trong các trụ cột còn tồn tại
    let pool = fullPool.filter(item => team.pillars[item.key] !== false);
    if (pool.length === 0) pool = fullPool;

    let ticks = 0;
    const interval = setInterval(() => {
      const item = pool[Math.floor(Math.random() * pool.length)];
      document.getElementById('roulette-icon').innerHTML = `<img src="${item.icon}" class="${item.isPixelImg ? 'roulette-pixel-img' : 'roulette-game-svg'}" alt="">`;
      document.getElementById('roulette-name').textContent = item.name;
      document.getElementById('roulette-effect').textContent = item.effect;
      Sound.playSpinTick();
      ticks++;

      if (ticks > 16) {
        clearInterval(interval);
        const totalWeight = pool.reduce((sum, p) => sum + (p.weight || 1), 0);
        let r = Math.random() * totalWeight;
        let finalItem = pool[pool.length - 1];
        for (const p of pool) {
          r -= (p.weight || 1);
          if (r <= 0) {
            finalItem = p;
            break;
          }
        }
        document.getElementById('roulette-icon').innerHTML = `<img src="${finalItem.icon}" class="${finalItem.isPixelImg ? 'roulette-pixel-img' : 'roulette-game-svg'}" alt="">`;
        document.getElementById('roulette-name').textContent = finalItem.name;
        document.getElementById('roulette-effect').textContent = finalItem.effect;

        team.pillars[finalItem.key] = false;
        Sound.playDestruction();
        FX.screenShake(finalItem.fatal ? 550 : 400);

        if (finalItem.fatal) {
          team.isEliminated = true;
          document.getElementById('roulette-effect').innerHTML = `
            <div class="punish-fatal-banner">
              <img src="assets/icons/skull.svg" class="punish-skull-icon" alt="">
              <span>${team.name} ĐÃ BỊ LOẠI!</span>
            </div>
          `;
        } else if (finalItem.key === 'health' || finalItem.key === 'food') {
          const ratio = finalItem.key === 'health' ? 0.5 : 0.3;
          const label = finalItem.key === 'health' ? 'DỊCH BỆNH (-50%)' : 'ĐÓI KHÁT (-30%)';
          const reasonTag = finalItem.key === 'health' ? 'Dịch bệnh (-50%)' : 'Đói khát (-30%)';

          if (!team.casualties) team.casualties = [];
          const eligible = team.members.filter(m => m !== team.king && !team.casualties.some(c => c.name === m));
          const count = eligible.length > 0 ? Math.max(1, Math.round(eligible.length * ratio)) : 0;
          const shuffled = [...eligible].sort(() => 0.5 - Math.random());
          const victims = shuffled.slice(0, count);
          victims.forEach(v => team.casualties.push({ name: v, reason: reasonTag }));

          document.getElementById('roulette-effect').innerHTML = `
            <div class="punish-casualty-title">${label} QUÂN SỐ!</div>
            <div class="punish-casualty-desc">
              ${victims.length > 0
                ? `Đã loại <strong>${victims.length}</strong> thành viên:<br><span class="punish-victims-list">${victims.join(', ')}</span>`
                : 'Không còn dân cư đủ điều kiện bị loại.'}
            </div>
          `;
        }

        this.updateRound1TeamDisplays();
        this.renderKingdomsBar();
        document.getElementById('btn-close-punish').style.display = 'inline-flex';
      }
    }, 75);
  },

  closePunishmentModal() {
    document.getElementById('modal-punishment').classList.remove('active');
  },

  proceedToRound2() {
    this.winnerMatchA = this.teams[0].isEliminated ? this.teams[1] : this.teams[0];
    this.winnerMatchB = this.teams[2].isEliminated ? this.teams[3] : this.teams[2];

    this.r2TeamA = this.winnerMatchA;
    this.r2TeamB = this.winnerMatchB;
    this.switchScreen(3);
    this.triggerMatchupAnimation('FINAL');
  },

  // ================= BƯỚC 3: VÒNG 2 (CHUNG KẾT ĐÚNG / SAI) =================
  setupRound2Arena(reloadQuestion = false) {
    if (!this.r2TeamA) this.r2TeamA = this.teams[0];
    if (!this.r2TeamB) this.r2TeamB = this.teams[2];

    this.updateRound2TeamDisplays();
    if (reloadQuestion) {
      this.loadQuestionR2();
    }
  },

  updateRound2TeamDisplays() {
    if (!this.r2TeamA || !this.r2TeamB) return;

    const metaA = this.factionMeta[this.r2TeamA.id] || { crest: 'assets/icons/crest-dragon.svg', element: 'Vương Quốc' };
    const metaB = this.factionMeta[this.r2TeamB.id] || { crest: 'assets/icons/crest-thunder.svg', element: 'Vương Quốc' };

    this.applyFactionTheme(document.getElementById('r2-panel-teamA'), this.r2TeamA.id);
    this.applyFactionTheme(document.getElementById('r2-panel-teamB'), this.r2TeamB.id);
    const crestA = document.getElementById('r2-teamA-crest');
    if (crestA) { crestA.src = metaA.crest; crestA.alt = metaA.element; }
    const crestB = document.getElementById('r2-teamB-crest');
    if (crestB) { crestB.src = metaB.crest; crestB.alt = metaB.element; }

    document.getElementById('r2-teamA-name').textContent = this.r2TeamA.name;
    document.getElementById('r2-teamA-king').innerHTML = `<img src="assets/icons/crown.svg" class="mini-crown-icon" alt=""> Vua: ${this.r2TeamA.king || '...'}`;
    const heroElA = document.getElementById('r2-teamA-hero');
    if (heroElA) heroElA.textContent = this.r2ActiveHeroA || 'Chưa chọn';
    document.getElementById('r2-score-teamA').textContent = `${this.r2ScoreA} Điểm`;

    document.getElementById('r2-teamB-name').textContent = this.r2TeamB.name;
    document.getElementById('r2-teamB-king').innerHTML = `<img src="assets/icons/crown.svg" class="mini-crown-icon" alt=""> Vua: ${this.r2TeamB.king || '...'}`;
    const heroElB = document.getElementById('r2-teamB-hero');
    if (heroElB) heroElB.textContent = this.r2ActiveHeroB || 'Chưa chọn';
    document.getElementById('r2-score-teamB').textContent = `${this.r2ScoreB} Điểm`;

    const btnPlusA = document.getElementById('r2-btn-plus-a');
    const btnPlusB = document.getElementById('r2-btn-plus-b');
    if (btnPlusA) btnPlusA.textContent = `+1 ${this.shortTeamName(this.r2TeamA)}`;
    if (btnPlusB) btnPlusB.textContent = `+1 ${this.shortTeamName(this.r2TeamB)}`;

    this.renderTeamRoster(this.r2TeamA, this.r2ActiveHeroA, 'r2-teamA-roster-list', 'r2-teamA-roster-count');
    this.renderTeamRoster(this.r2TeamB, this.r2ActiveHeroB, 'r2-teamB-roster-list', 'r2-teamB-roster-count');
  },

  loadQuestionR2() {
    const q = this.data.round2[this.r2QuestionIndex];
    if (!q) return;

    this.r2SelectedTF = null;
    this.r2SelectedStatements = {};
    document.getElementById('r2-progress').textContent = `CÂU HỎI ${this.r2QuestionIndex + 1} / ${this.data.round2.length} (ĐÚNG HOẶC SAI)`;
    document.getElementById('r2-question-text').textContent = q.question;

    const codeBlock = document.getElementById('r2-code-block');
    if (codeBlock) {
      if (q.code) {
        codeBlock.textContent = q.code;
        codeBlock.style.display = 'block';
      } else {
        codeBlock.textContent = '';
        codeBlock.style.display = 'none';
      }
    }

    const expBox = document.getElementById('r2-explain-box');
    expBox.style.display = 'none';
    expBox.innerHTML = '';

    const tfGrid = document.querySelector('#screen-3 .tf-options-grid');
    const stmtList = document.getElementById('r2-statements-list');

    if (Array.isArray(q.statements) && q.statements.length > 0 && stmtList) {
      if (tfGrid) tfGrid.style.display = 'none';
      stmtList.style.display = 'flex';
      stmtList.innerHTML = '';

      q.statements.forEach((st, idx) => {
        const row = document.createElement('div');
        row.className = 'r2-statement-row';
        row.dataset.index = String(idx);

        const labelSpan = document.createElement('span');
        labelSpan.className = 'r2-statement-label';
        labelSpan.textContent = `${st.label})`;

        const textSpan = document.createElement('span');
        textSpan.className = 'r2-statement-text';
        textSpan.textContent = st.text;

        const actions = document.createElement('div');
        actions.className = 'r2-statement-actions';

        const btnT = document.createElement('button');
        btnT.type = 'button';
        btnT.className = 'r2-stmt-btn r2-stmt-true';
        btnT.textContent = 'ĐÚNG';
        btnT.onclick = () => this.selectStatementTF(idx, true);

        const btnF = document.createElement('button');
        btnF.type = 'button';
        btnF.className = 'r2-stmt-btn r2-stmt-false';
        btnF.textContent = 'SAI';
        btnF.onclick = () => this.selectStatementTF(idx, false);

        actions.appendChild(btnT);
        actions.appendChild(btnF);
        row.appendChild(labelSpan);
        row.appendChild(textSpan);
        row.appendChild(actions);
        stmtList.appendChild(row);
      });
    } else {
      if (stmtList) {
        stmtList.innerHTML = '';
        stmtList.style.display = 'none';
      }
      if (tfGrid) tfGrid.style.display = 'grid';

      const btnTrue = document.getElementById('r2-btn-true');
      const btnFalse = document.getElementById('r2-btn-false');
      [btnTrue, btnFalse].forEach(b => {
        if (!b) return;
        b.classList.remove('selected', 'correct', 'wrong');
        b.style.boxShadow = '';
        b.style.opacity = '';
      });
    }

    this.resetTimer(120);
  },

  selectStatementTF(idx, val) {
    Sound.init();
    if (!this.r2SelectedStatements) this.r2SelectedStatements = {};
    this.r2SelectedStatements[idx] = val;
    const row = document.querySelector(`#r2-statements-list .r2-statement-row[data-index="${idx}"]`);
    if (row) {
      const btnT = row.querySelector('.r2-stmt-true');
      const btnF = row.querySelector('.r2-stmt-false');
      if (btnT) btnT.classList.toggle('selected', val === true);
      if (btnF) btnF.classList.toggle('selected', val === false);
    }
    Sound.playRpgClick();
  },

  selectTF(val) {
    Sound.init();
    this.r2SelectedTF = val;
    const btnTrue = document.getElementById('r2-btn-true');
    const btnFalse = document.getElementById('r2-btn-false');
    if (btnTrue) btnTrue.classList.toggle('selected', val === true);
    if (btnFalse) btnFalse.classList.toggle('selected', val === false);
    Sound.playRpgClick();
  },

  revealAnswerR2() {
    Sound.init();
    const q = this.data.round2[this.r2QuestionIndex];
    if (!q) return;

    const expBox = document.getElementById('r2-explain-box');

    if (Array.isArray(q.statements) && q.statements.length > 0) {
      expBox.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = 'KẾT QUẢ: ';
      const expText = document.createElement('span');
      expText.textContent = q.explain || '';
      expBox.appendChild(strong);
      expBox.appendChild(expText);
      expBox.style.display = 'block';

      q.statements.forEach((st, idx) => {
        const row = document.querySelector(`#r2-statements-list .r2-statement-row[data-index="${idx}"]`);
        if (!row) return;
        const btnT = row.querySelector('.r2-stmt-true');
        const btnF = row.querySelector('.r2-stmt-false');
        [btnT, btnF].forEach(b => b && b.classList.remove('selected', 'correct', 'wrong'));
        if (st.isTrue) {
          if (btnT) btnT.classList.add('correct');
          if (btnF) btnF.classList.add('wrong');
        } else {
          if (btnF) btnF.classList.add('correct');
          if (btnT) btnT.classList.add('wrong');
        }
      });
      Sound.playCorrect();
      FX.confetti(40);
      return;
    }

    expBox.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = 'KẾT QUẢ: ';
    const resultSpan = document.createElement('span');
    resultSpan.className = q.isTrue ? 'text-green' : 'text-crimson';
    resultSpan.textContent = q.isTrue ? 'ĐÚNG' : 'SAI';
    const expText = document.createElement('span');
    expText.textContent = ` — ${q.explain || ''}`;
    expBox.appendChild(strong);
    expBox.appendChild(resultSpan);
    expBox.appendChild(expText);
    expBox.style.display = 'block';

    const btnTrue = document.getElementById('r2-btn-true');
    const btnFalse = document.getElementById('r2-btn-false');
    [btnTrue, btnFalse].forEach(b => b && b.classList.remove('selected', 'correct', 'wrong'));

    if (q.isTrue) {
      if (btnTrue) btnTrue.classList.add('correct');
      if (btnFalse) btnFalse.classList.add('wrong');
      Sound.playCorrect();
      FX.confetti(40);
    } else {
      if (btnFalse) btnFalse.classList.add('correct');
      if (btnTrue) btnTrue.classList.add('wrong');
      Sound.playCorrect();
      FX.confetti(40);
    }
  },

  addScoreR2(side, delta = 1) {
    Sound.init();
    if (side === 'A') {
      this.r2ScoreA = Math.max(0, this.r2ScoreA + delta);
      document.getElementById('r2-score-teamA').textContent = `${this.r2ScoreA} Điểm`;
    } else {
      this.r2ScoreB = Math.max(0, this.r2ScoreB + delta);
      document.getElementById('r2-score-teamB').textContent = `${this.r2ScoreB} Điểm`;
    }
    if (delta > 0) {
      Sound.playCorrect();
      FX.confetti(35);
    } else {
      Sound.playRpgClick();
    }
  },

  prevQuestionR2() {
    if (this.r2QuestionIndex > 0) {
      this.r2QuestionIndex--;
      this.loadQuestionR2();
    } else {
      UI.toast('Đang ở câu hỏi đầu tiên của Vòng 2.', 'info');
    }
  },

  nextQuestionR2() {
    if (this.r2QuestionIndex < this.data.round2.length - 1) {
      this.r2QuestionIndex++;
      this.loadQuestionR2();
    } else {
      UI.toast('Đã hoàn thành 4 câu Vòng 2! Hãy chuyển sang Vòng Anh Hùng.', 'info', 4200);
    }
  },

  proceedToHeroRound() {
    if (this.r2ScoreA >= this.r2ScoreB) {
      this.championTeam = this.r2TeamA;
    } else {
      this.championTeam = this.r2TeamB;
    }
    Sound.playFanfare();
    Sound.playVictoryChime();
    FX.confetti(110);
    this.switchScreen(4);
  },

  // ================= BƯỚC 4: VÒNG ANH HÙNG =================
  setupHeroRoundArena() {
    if (!this.championTeam) this.championTeam = this.teams[0];
    document.getElementById('hero-team-label').textContent = this.championTeam.name;

    let participants = [...this.championTeam.heroesUsed];
    if (participants.length < 4) {
      const remaining = this.championTeam.members.filter(m => m !== this.championTeam.king && !participants.includes(m));
      participants = [...participants, ...remaining];
    }

    this.heroRoster = participants.map(name => ({ name, score: 0 }));
    this.currentSpeakerHero = null;
    const speakerEl = document.getElementById('r3-current-speaker');
    if (speakerEl) speakerEl.textContent = 'Chưa chỉ định';

    this.renderHeroHorizontalLeaderboard();
    this.loadQuestionR3();
  },

  renderHeroHorizontalLeaderboard() {
    const grid = document.getElementById('hero-roster-cards');
    if (!grid) return;

    const sorted = [...this.heroRoster].sort((a, b) => b.score - a.score);

    grid.innerHTML = sorted.map((h, idx) => {
      const isSpeaker = h.name === this.currentSpeakerHero;
      const rankBadge = idx === 0
        ? '<img src="assets/icons/trophy.svg" class="mini-status-icon" alt=""> #1'
        : idx === 1
          ? '<img src="assets/icons/medal.svg" class="mini-status-icon" alt=""> #2'
          : idx === 2
            ? '<img src="assets/icons/medal.svg" class="mini-status-icon" alt=""> #3'
            : `#${idx + 1}`;
      const origIdx = this.heroRoster.findIndex(item => item.name === h.name);

      return `
        <div class="hero-chip-card ${idx === 0 ? 'rank-1' : ''} ${isSpeaker ? 'active-speaker' : ''}"
             onclick="Game.selectSpeakerHeroByIdx(${origIdx})"
             title="Click để chọn anh hùng này trả lời!">
          <div class="hero-chip-rank">${rankBadge}</div>
          <div class="hero-chip-name">${h.name}</div>
          <div class="hero-chip-score">${h.score}đ</div>
          ${isSpeaker ? '<div class="hero-speaker-tag"><img src="assets/icons/torch.svg" class="mini-status-icon" alt=""> ĐANG TRẢ LỜI</div>' : ''}
        </div>
      `;
    }).join('');
  },

  selectSpeakerHeroByIdx(idx) {
    const hero = this.heroRoster[idx];
    if (hero) this.selectSpeakerHero(hero.name);
  },

  selectSpeakerHero(heroName) {
    Sound.init();
    this.currentSpeakerHero = heroName;
    document.getElementById('r3-current-speaker').textContent = heroName;
    this.renderHeroHorizontalLeaderboard();
    Sound.playSpinTick();
  },

  randomTurnHero() {
    Sound.init();
    if (this.heroRoster.length === 0) return;

    let count = 0;
    const interval = setInterval(() => {
      const r = this.heroRoster[Math.floor(Math.random() * this.heroRoster.length)];
      document.getElementById('r3-current-speaker').textContent = r.name;
      Sound.playSpinTick();
      count++;

      if (count > 10) {
        clearInterval(interval);
        const chosen = this.heroRoster[Math.floor(Math.random() * this.heroRoster.length)];
        this.selectSpeakerHero(chosen.name);
        Sound.playFanfare();
      }
    }, 70);
  },

  loadQuestionR3() {
    const q = this.data.heroRound[this.r3QuestionIndex];
    if (!q) return;

    document.getElementById('r3-progress').textContent = `CÂU HỎI ${this.r3QuestionIndex + 1} / ${this.data.heroRound.length} (CHỚP NHOÁNG)`;
    document.getElementById('r3-question-text').textContent = q.question;

    const optList = document.getElementById('r3-options-list');
    if (optList) {
      if (Array.isArray(q.options) && q.options.length > 0) {
        optList.innerHTML = '';
        q.options.forEach((optText, idx) => {
          const item = document.createElement('div');
          item.className = 'r3-option-item';
          item.dataset.raw = optText;

          const match = optText.match(/^([A-D])\.\s*(.*)$/i);
          const badge = document.createElement('span');
          badge.className = 'r3-opt-badge';
          badge.textContent = match ? match[1].toUpperCase() : String.fromCharCode(65 + idx);

          const text = document.createElement('span');
          text.className = 'r3-opt-text';
          text.textContent = match ? match[2] : optText;

          item.appendChild(badge);
          item.appendChild(text);
          optList.appendChild(item);
        });
        optList.style.display = 'grid';
      } else {
        optList.innerHTML = '';
        optList.style.display = 'none';
      }
    }

    const hintEl = document.getElementById('r3-answer-hint');
    hintEl.textContent = q.answer;
    hintEl.style.display = 'none';

    const btnAns = document.getElementById('btn-show-r3-ans');
    if (btnAns) {
      btnAns.innerHTML = '<img src="assets/icons/eye.svg" class="mini-game-icon" alt=""> Mở Đáp Án';
    }

    this.resetTimer(30);
  },

  revealAnswerR3() {
    const hintEl = document.getElementById('r3-answer-hint');
    const btnAns = document.getElementById('btn-show-r3-ans');
    if (!hintEl) return;

    const isHidden = hintEl.style.display === 'none';
    hintEl.style.display = isHidden ? 'block' : 'none';
    if (btnAns) {
      btnAns.innerHTML = isHidden
        ? '<img src="assets/icons/eye.svg" class="mini-game-icon" alt=""> Ẩn Đáp Án'
        : '<img src="assets/icons/eye.svg" class="mini-game-icon" alt=""> Mở Đáp Án';
    }

    const q = this.data.heroRound[this.r3QuestionIndex];
    const items = document.querySelectorAll('#r3-options-list .r3-option-item');
    if (items.length && q) {
      const ansRaw = (q.answer || '').trim();
      const ansLetterMatch = ansRaw.match(/^([A-D])\./i);
      const ansLetter = ansLetterMatch ? ansLetterMatch[1].toUpperCase() : null;

      items.forEach(item => {
        item.classList.remove('is-correct', 'is-dimmed');
        if (!isHidden) return;
        const raw = (item.dataset.raw || '').trim();
        const itemLetterMatch = raw.match(/^([A-D])\./i);
        const itemLetter = itemLetterMatch ? itemLetterMatch[1].toUpperCase() : null;
        const isMatch = raw === ansRaw || (ansLetter && itemLetter && ansLetter === itemLetter);
        item.classList.add(isMatch ? 'is-correct' : 'is-dimmed');
      });
    }
  },

  awardHeroPoint(pts) {
    Sound.init();
    if (!this.currentSpeakerHero) {
      UI.toast('Vui lòng chọn hoặc click vào thẻ anh hùng đang trả lời!', 'warning');
      return;
    }

    const hero = this.heroRoster.find(h => h.name === this.currentSpeakerHero);
    if (hero) {
      hero.score = Math.max(0, hero.score + pts);
      if (pts > 0) {
        Sound.playCorrect();
        FX.confetti(40);
      } else if (pts === 0) {
        Sound.playWrong();
      } else {
        Sound.playRpgClick();
      }
    }
    this.renderHeroHorizontalLeaderboard();
  },

  prevQuestionR3() {
    if (this.r3QuestionIndex > 0) {
      this.r3QuestionIndex--;
      this.loadQuestionR3();
    } else {
      UI.toast('Đang ở câu hỏi đầu tiên của Vòng Anh Hùng.', 'info');
    }
  },

  nextQuestionR3() {
    if (this.r3QuestionIndex < this.data.heroRound.length - 1) {
      this.r3QuestionIndex++;
      this.loadQuestionR3();
    } else {
      UI.toast('Đã hoàn thành 10 câu chớp nhoáng! Hãy xướng tên Đại Anh Hùng để diện kiến Nữ Thần.', 'info', 4200);
    }
  },

  proceedToBossWithCutscene() {
    const sorted = [...this.heroRoster].sort((a, b) => b.score - a.score);
    this.grandChampionHero = sorted[0] ? sorted[0].name : 'Đại Anh Hùng HN12A10';

    this.playCinematic('PRE_BOSS', () => {
      this.switchScreen(5);
    });
  },

  // ================= BƯỚC 5: ĐẤU BOSS NỮ THẦN =================
  setupBossArena() {
    document.getElementById('boss-champion-name').textContent = this.grandChampionHero || 'Đại Anh Hùng';
    document.getElementById('boss-question-text').textContent = this.data.bossRound.question;
    document.getElementById('boss-instructions').textContent = this.data.bossRound.instructions;

    const imgWrap = document.getElementById('boss-image-wrap');
    const imgEl = document.getElementById('boss-question-image');
    if (imgWrap && imgEl) {
      if (this.data.bossRound.image) {
        imgEl.src = this.data.bossRound.image;
        imgWrap.style.display = 'flex';
      } else {
        imgEl.removeAttribute('src');
        imgWrap.style.display = 'none';
      }
    }

    this.resetTimer(300, true);
  },

  openImageZoom(imgSrc, altText = 'Phóng to hình ảnh') {
    const modal = document.getElementById('modal-image-zoom');
    const target = document.getElementById('zoom-image-target');
    if (!imgSrc || !modal || !target) return;
    target.src = imgSrc;
    target.alt = altText;
    modal.classList.add('active');
  },

  openBossImageZoom() {
    this.openImageZoom(this.data?.bossRound?.image, 'Phóng to câu hỏi tự luận');
  },

  openDiagramZoom() {
    this.openImageZoom('assets/images/TITLE.jfif', 'Sơ đồ Bài 12: Tạo biểu mẫu (HTML)');
  },

  closeBossImageZoom() {
    const modal = document.getElementById('modal-image-zoom');
    if (modal) modal.classList.remove('active');
  },

  // ================= HỆ THỐNG CINEMATIC VIDEO & CUTSCENES =================
  updateMediaStatuses() {
    const statusMap = {
      INTRO: 'status-video-intro',
      PRE_BOSS: 'status-video-preboss',
      WIN: 'status-video-win',
      LOSE: 'status-video-lose'
    };
    const defaultNames = {
      INTRO: 'INTRO.mp4',
      PRE_BOSS: 'FINALBOSS.mp4',
      WIN: 'TRUEENDING.mp4',
      LOSE: 'BADENDING.mp4'
    };

    Object.keys(statusMap).forEach(type => {
      const el = document.getElementById(statusMap[type]);
      if (!el) return;
      if (this.customVideoNames[type]) {
        el.innerHTML = `<span class="text-green">Đã chọn file: ${this.customVideoNames[type]}</span>`;
      } else if (this.videoUrls[type]) {
        el.textContent = `Mặc định: ${defaultNames[type]}`;
      } else {
        el.textContent = 'Hoạt cảnh Cinematic mặc định';
      }
    });
  },

  handleVideoUpload(event, type) {
    const file = event.target.files[0];
    if (!file) return;

    this.videoUrls[type] = URL.createObjectURL(file);
    this.customVideoNames[type] = file.name;
    this.updateMediaStatuses();
    UI.toast(`Đã nạp video "${file.name}" cho phân đoạn ${type}!`, 'success');
  },

  resetVideoToDefault(type) {
    this.videoUrls[type] = this.defaultVideoUrls[type];
    delete this.customVideoNames[type];
    this.updateMediaStatuses();
    UI.toast(`Đã khôi phục video mặc định cho phân đoạn ${type}.`, 'info');
  },

  renderFallbackCinematic(type, titleEl, containerEl) {
    if (type === 'INTRO') {
      titleEl.innerHTML = '<img src="assets/icons/scroll.svg" class="mini-game-icon" alt=""> CỐT TRUYỆN MỞ ĐẦU: ĐẠI CHIẾN VẬN MỆNH';
      titleEl.style.color = '';
      Sound.playFanfare();
      containerEl.innerHTML = `
        <div class="cinematic-animated-stage">
          <div class="cinematic-hero-icon"><img src="assets/icons/temple.svg" class="cinematic-asset-icon" alt=""></div>
          <h2 class="cinematic-title text-gold">HÀNH TRÌNH TÁI SINH HN12A10</h2>
          <p class="cinematic-desc">
            Một thiên anh hùng ca mở ra giữa 4 Vương Quốc vĩ đại. Trí tuệ và lòng dũng cảm của các anh hùng
            sẽ quyết định sự tồn vong hay diệt vong của toàn cõi nhân loại!
          </p>
        </div>
      `;
    } else if (type === 'PRE_BOSS') {
      titleEl.innerHTML = '<img src="assets/icons/lightning.svg" class="mini-game-icon" alt=""> DIỆN KIẾN NỮ THẦN: BƯỚC VÀO ĐỀN THỜ CỔ';
      titleEl.style.color = '';
      Sound.playDestruction();
      containerEl.innerHTML = `
        <div class="cinematic-animated-stage">
          <div class="cinematic-hero-icon"><img src="assets/icons/temple.svg" class="cinematic-asset-icon" alt=""></div>
          <h2 class="cinematic-title text-thunder">CƠN THỊNH NỘ CỦA NỮ THẦN</h2>
          <p class="cinematic-desc">
            Đại Anh Hùng <strong>${this.grandChampionHero || 'Đại Anh Hùng'}</strong> chính thức bước lên bậc thang vàng đền thờ cổ!
            Nữ thần giáng thế với uy quyền vũ trụ để thử thách lời giải cứu nhân loại cuối cùng!
          </p>
        </div>
      `;
    } else if (type === 'WIN') {
      titleEl.innerHTML = '<img src="assets/icons/trophy.svg" class="mini-game-icon" alt=""> KẾT CỤC HOÀN MỸ: THẾ GIỚI ĐƯỢC CỨU!';
      titleEl.style.color = 'var(--green-bright)';
      Sound.playFanfare();
      Sound.playVictoryChime();
      FX.confettiMega();
      containerEl.innerHTML = `
        <div class="cinematic-animated-stage">
          <div class="cinematic-hero-icon"><img src="assets/icons/trophy.svg" class="cinematic-asset-icon" alt=""></div>
          <h2 class="cinematic-title text-green">NỮ THẦN BAN PHƯỚC LÀNH BẤT TỬ!</h2>
          <p class="cinematic-desc">
            Đại Anh Hùng <strong>${this.grandChampionHero || 'HN12A10'}</strong> và Vương Quốc đã hoàn toàn thuyết phục Nữ Thần bằng trí tuệ và lòng dũng cảm.
            Nguồn năng lượng thần thánh được phục hồi, hòa bình vĩnh cửu bao trùm hành tinh HN12A10!
          </p>
        </div>
      `;
    } else if (type === 'LOSE') {
      titleEl.innerHTML = '<img src="assets/icons/skull.svg" class="mini-game-icon" alt=""> KẾT CỤC TẬN THẾ: HÀNH TINH BỊ HUỶ DIỆT!';
      titleEl.style.color = 'var(--crimson-bright)';
      Sound.playDestruction();
      FX.screenShake(650);
      containerEl.innerHTML = `
        <div class="cinematic-animated-stage">
          <div class="cinematic-hero-icon"><img src="assets/icons/skull.svg" class="cinematic-asset-icon" alt=""></div>
          <h2 class="cinematic-title text-crimson">CƠN THỊNH NỘ NUỐT CHỬNG THẾ GIỚI!</h2>
          <p class="cinematic-desc">
            Lời thuyết trình không đủ sức xoay chuyển định mệnh. Cơn bão sấm chớp vũ trụ nuốt chửng toàn bộ 4 vương quốc.
            Hành tinh HN12A10 chìm vào hư vô và bóng tối vĩnh hằng...
          </p>
        </div>
      `;
    }
  },

  playCinematic(type, onCompleteCallback = null) {
    Sound.init();
    this.cinematicCallback = onCompleteCallback;
    const modal = document.getElementById('modal-cinematic');
    const title = document.getElementById('cinematic-modal-title');
    const container = document.getElementById('cinematic-container');

    const titleMap = {
      INTRO: 'CỐT TRUYỆN MỞ ĐẦU (INTRO)',
      PRE_BOSS: 'DIỆN KIẾN NỮ THẦN (FINAL BOSS)',
      WIN: 'KẾT CỤC THẮNG (TRUE ENDING)',
      LOSE: 'KẾT CỤC THUA (BAD ENDING)'
    };

    const videoSrc = this.videoUrls[type];
    if (videoSrc) {
      title.style.color = '';
      title.innerHTML = `<img src="assets/icons/scroll.svg" class="mini-game-icon" alt=""> ${titleMap[type] || type}`;
      container.innerHTML = '';

      const videoEl = document.createElement('video');
      videoEl.controls = true;
      videoEl.autoplay = true;
      videoEl.style.width = '100%';
      videoEl.style.height = '100%';
      videoEl.style.objectFit = 'contain';
      videoEl.src = videoSrc;

      videoEl.onerror = () => {
        this.renderFallbackCinematic(type, title, container);
      };

      container.appendChild(videoEl);
      if (type === 'WIN') FX.confettiMega();
    } else {
      this.renderFallbackCinematic(type, title, container);
    }

    modal.classList.add('active');
  },

  closeCinematicModal() {
    const modal = document.getElementById('modal-cinematic');
    const container = document.getElementById('cinematic-container');
    const videoEl = container.querySelector('video');
    if (videoEl) {
      videoEl.pause();
      videoEl.removeAttribute('src');
    }
    container.innerHTML = '';
    modal.classList.remove('active');

    if (this.cinematicCallback) {
      const cb = this.cinematicCallback;
      this.cinematicCallback = null;
      cb();
    }
  },

  openMediaModal() {
    this.updateMediaStatuses();
    document.getElementById('modal-media-manager').classList.add('active');
  },

  closeMediaModal() {
    document.getElementById('modal-media-manager').classList.remove('active');
  },

  // ================= HỆ THỐNG ĐỒNG HỒ ĐẾM NGƯỢC (TIMER) =================
  startTimer(sec, minuteFormat = false) {
    Sound.init();
    if (this.timerIsRunning) return;

    this.timerIsRunning = true;
    this.isMinuteFormat = minuteFormat;
    if (this.timerSeconds <= 0) this.timerSeconds = sec;

    this.updateTimerDisplay();

    this.timerInterval = setInterval(() => {
      this.timerSeconds--;
      this.updateTimerDisplay();

      if (this.timerSeconds <= 5 && this.timerSeconds > 0) {
        Sound.playWarningTick();
      } else {
        Sound.playTick();
      }

      if (this.timerSeconds <= 0) {
        this.pauseTimer();
        Sound.playTimeOut();
        UI.toast('Hết thời gian!', 'warning');
      }
    }, 1000);
  },

  pauseTimer() {
    this.timerIsRunning = false;
    clearInterval(this.timerInterval);
  },

  resetTimer(sec, minuteFormat = false) {
    this.pauseTimer();
    this.timerSeconds = sec;
    this.isMinuteFormat = minuteFormat;
    this.updateTimerDisplay();
  },

  updateTimerDisplay() {
    let text = `${this.timerSeconds}`;
    if (this.isMinuteFormat) {
      const m = Math.floor(this.timerSeconds / 60);
      const s = this.timerSeconds % 60;
      text = `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    }

    const r1 = document.getElementById('r1-timer');
    const r2 = document.getElementById('r2-timer');
    const r3 = document.getElementById('r3-timer');
    const boss = document.getElementById('boss-timer');

    const updateManaBar = (barId, totalSec) => {
      const bar = document.getElementById(barId);
      if (!bar) return;
      const pct = Math.max(0, Math.min(100, (this.timerSeconds / totalSec) * 100));
      bar.style.width = `${pct}%`;
      bar.className = 'rpg-mana-fill';
      if (pct > 40) bar.classList.add('mana-high');
      else if (pct > 15) bar.classList.add('mana-med');
      else bar.classList.add('mana-low');
    };

    if (this.currentScreen === 2 && r1) {
      r1.textContent = text;
      r1.classList.toggle('urgent', this.timerSeconds <= 10);
      updateManaBar('r1-mana-bar', 60);
    } else if (this.currentScreen === 3 && r2) {
      r2.textContent = text;
      r2.classList.toggle('urgent', this.timerSeconds <= 15);
      updateManaBar('r2-mana-bar', 120);
    } else if (this.currentScreen === 4 && r3) {
      r3.textContent = text;
      r3.classList.toggle('urgent', this.timerSeconds <= 5);
      updateManaBar('r3-mana-bar', 30);
    } else if (this.currentScreen === 5 && boss) {
      boss.textContent = text;
      boss.classList.toggle('urgent', this.timerSeconds <= 30);
      updateManaBar('boss-mana-bar', 300);
    }
  },

  // ================= TIỆN ÍCH, PHÍM TẮT & EDITOR =================
  toggleAudio() {
    Sound.init();
    const isMuted = Sound.toggleMute();
    const icon = document.getElementById('audio-icon');
    const text = document.getElementById('audio-text');
    if (icon) icon.src = isMuted ? 'assets/icons/speaker-off.svg' : 'assets/icons/speaker.svg';
    if (text) text.textContent = isMuted ? 'Tắt tiếng' : 'Âm thanh';
  },

  toggleFullScreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  },

  hasOpenOverlay() {
    return Boolean(document.querySelector('.modal-overlay.active, .matchup-overlay.active'));
  },

  closeTopmostOverlay() {
    this.closeSettingsPopover();
    if (document.getElementById('modal-confirm')?.classList.contains('active')) {
      UI.resolveConfirm(false);
      return true;
    }
    if (document.getElementById('modal-image-zoom')?.classList.contains('active')) {
      this.closeBossImageZoom();
      return true;
    }
    if (document.getElementById('modal-cinematic')?.classList.contains('active')) {
      this.closeCinematicModal();
      return true;
    }
    if (document.getElementById('modal-hero-picker')?.classList.contains('active')) {
      this.closeManualHeroPicker();
      return true;
    }
    if (document.getElementById('modal-media-manager')?.classList.contains('active')) {
      this.closeMediaModal();
      return true;
    }
    if (document.getElementById('modal-editor')?.classList.contains('active')) {
      this.closeEditor();
      return true;
    }
    if (document.getElementById('matchup-modal')?.classList.contains('active')) {
      this.closeMatchupAnimation();
      return true;
    }
    if (document.getElementById('modal-punishment')?.classList.contains('active')) {
      this.closePunishmentModal();
      return true;
    }
    return false;
  },

  bindKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;

      if (e.code === 'Escape') {
        if (this.closeTopmostOverlay()) e.preventDefault();
        return;
      }

      if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        this.toggleFullScreen();
        return;
      }

      if (this.hasOpenOverlay()) return;

      if (e.code === 'Space') {
        if ([2, 3, 4, 5].includes(this.currentScreen)) {
          e.preventDefault();
          if (this.timerIsRunning) {
            this.pauseTimer();
          } else {
            let s = 60;
            if (this.currentScreen === 3) s = 120;
            if (this.currentScreen === 4) s = 30;
            if (this.currentScreen === 5) s = 300;
            this.startTimer(s, this.currentScreen === 5);
          }
        }
      } else if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey) {
        if (this.currentScreen === 2) { e.preventDefault(); this.revealAnswerR1(); }
        else if (this.currentScreen === 3) { e.preventDefault(); this.revealAnswerR2(); }
        else if (this.currentScreen === 4) { e.preventDefault(); this.revealAnswerR3(); }
      } else if (e.code === 'ArrowRight') {
        if (this.currentScreen === 2) { e.preventDefault(); this.nextQuestionR1(); }
        else if (this.currentScreen === 3) { e.preventDefault(); this.nextQuestionR2(); }
        else if (this.currentScreen === 4) { e.preventDefault(); this.nextQuestionR3(); }
      } else if (e.code === 'ArrowLeft') {
        if (this.currentScreen === 2) { e.preventDefault(); this.prevQuestionR1(); }
        else if (this.currentScreen === 3) { e.preventDefault(); this.prevQuestionR2(); }
        else if (this.currentScreen === 4) { e.preventDefault(); this.prevQuestionR3(); }
      }
    });
  },

  openEditor() {
    document.getElementById('edit-t1-name').value = this.teams[0].name;
    document.getElementById('edit-t1-members').value = this.teams[0].members.join(', ');

    document.getElementById('edit-t2-name').value = this.teams[1].name;
    document.getElementById('edit-t2-members').value = this.teams[1].members.join(', ');

    document.getElementById('edit-t3-name').value = this.teams[2].name;
    document.getElementById('edit-t3-members').value = this.teams[2].members.join(', ');

    document.getElementById('edit-t4-name').value = this.teams[3].name;
    document.getElementById('edit-t4-members').value = this.teams[3].members.join(', ');

    document.getElementById('edit-boss-q').value = this.data.bossRound.question;

    document.getElementById('modal-editor').classList.add('active');
  },

  closeEditor() {
    document.getElementById('modal-editor').classList.remove('active');
  },

  saveEditorData() {
    const parseMembers = (str) => str.split(',').map(s => s.trim()).filter(s => s.length > 0);

    this.teams[0].name = document.getElementById('edit-t1-name').value.trim() || this.teams[0].name;
    this.teams[0].members = parseMembers(document.getElementById('edit-t1-members').value);

    this.teams[1].name = document.getElementById('edit-t2-name').value.trim() || this.teams[1].name;
    this.teams[1].members = parseMembers(document.getElementById('edit-t2-members').value);

    this.teams[2].name = document.getElementById('edit-t3-name').value.trim() || this.teams[2].name;
    this.teams[2].members = parseMembers(document.getElementById('edit-t3-members').value);

    this.teams[3].name = document.getElementById('edit-t4-name').value.trim() || this.teams[3].name;
    this.teams[3].members = parseMembers(document.getElementById('edit-t4-members').value);

    this.data.bossRound.question = document.getElementById('edit-boss-q').value.trim() || this.data.bossRound.question;

    this.data.teams = this.teams.map(t => ({
      id: t.id,
      name: t.name,
      members: t.members
    }));

    this.saveData();
    this.closeEditor();
    this.renderKingdomsSetup();
    this.renderKingdomsBar();
    if (this.currentScreen === 2) this.updateRound1TeamDisplays();
    if (this.currentScreen === 3) this.updateRound2TeamDisplays();
    UI.toast('Đã lưu dữ liệu tổ & câu hỏi thành công!', 'success');
  },

  resetAllData() {
    UI.confirm(
      'Cài Lại Trò Chơi',
      'Toàn bộ tiến trình, điểm số, trạng thái Vua và dữ liệu đã chỉnh sửa sẽ bị xóa về mặc định. Bạn chắc chắn chứ?',
      () => {
        localStorage.removeItem('HN12A10_QUIZ_DATA');
        window.location.reload();
      }
    );
  }
};

// Khởi chạy ứng dụng
window.addEventListener('DOMContentLoaded', () => {
  Game.init();
});
