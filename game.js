(() => {
  'use strict';

  const STORAGE_KEY = 'balloon_pop_deluxe_v1';

  const DIFFICULTIES = {
    easy:   { spawnMs: 850, minSpeed: 85,  maxSpeed: 145, duration: 35, stars: [15, 30, 50] },
    normal: { spawnMs: 620, minSpeed: 130, maxSpeed: 215, duration: 30, stars: [20, 40, 65] },
    fast:   { spawnMs: 440, minSpeed: 185, maxSpeed: 290, duration: 30, stars: [25, 50, 80] }
  };

  const THEMES = [
    { id: 'sky',   name: 'Sunny Sky',   icon: '☁️', cost: 0,  decor: ['☁️', '🌤️'] },
    { id: 'ocean', name: 'Ocean World', icon: '🐠', cost: 0,  decor: ['🫧', '🫧', '🐟'] },
    { id: 'space', name: 'Outer Space', icon: '🚀', cost: 5,  decor: ['✨', '⭐', '🪐'] },
    { id: 'candy', name: 'Candy Land',  icon: '🍭', cost: 10, decor: ['🍬', '🍩', '🍭'] }
  ];

  const BADGES = [
    { id: 'first_pop', name: 'First Pop',     icon: '🎈', desc: 'Pop your first balloon' },
    { id: 'gold_5',    name: 'Gold Hunter',   icon: '⭐', desc: 'Pop 5 Golden balloons' },
    { id: 'combo_5',   name: 'Combo Kid',     icon: '🔥', desc: 'Reach a 5x combo' },
    { id: 'score_50',  name: '50 Club',       icon: '💯', desc: 'Score 50+ in one round' },
    { id: 'rainbow_1', name: 'Rainbow Boom',  icon: '🌈', desc: 'Pop a Rainbow balloon' },
    { id: 'freeze_1',  name: 'Ice Master',    icon: '❄️', desc: 'Pop a Freeze balloon' }
  ];

  const COLOR_OPTIONS = [
    { name: 'Red', hex: '#FF595E' },
    { name: 'Blue', hex: '#1982C4' },
    { name: 'Yellow', hex: '#FFCA3A' },
    { name: 'Green', hex: '#8AC926' },
    { name: 'Purple', hex: '#8B5CF6' },
    { name: 'Orange', hex: '#FF924C' }
  ];
  const COLORS = COLOR_OPTIONS.map(({ hex }) => hex);
  const DAILY_MISSION_POOL = [
    { id: 'pop_balloons', title: 'Pop 25 balloons', target: 25 },
    { id: 'pop_pinata', title: 'Pop 1 Giant Piñata', target: 1 },
    { id: 'play_colors', title: 'Play 1 Color round', target: 1 },
    { id: 'play_math', title: 'Play 1 Math round', target: 1 },
    { id: 'combo_5', title: 'Reach a 5x combo', target: 1 },
    { id: 'golden_2', title: 'Pop 2 Golden balloons', target: 2 }
  ];
  const BALLOON_SKINS = [
    { id: 'classic', name: 'Classic Balloons', cost: 0, emojis: ['🎈'] },
    { id: 'fruits', name: 'Yummy Fruits', cost: 8, emojis: ['🍓', '🍉', '🍍', '🍇'] },
    { id: 'dinos', name: 'Dino Crew', cost: 15, emojis: ['🦖', '🦕', '🥚'] },
    { id: 'space', name: 'Space Fleet', cost: 22, emojis: ['🚀', '🛸', '🪐'] }
  ];
  const PROFILE_AVATARS = ['🐶', '🐱', '🦖', '🦄', '🚀', '🤖'];
  const MAX_PROFILES = 3;
  const MASCOT_ACCESSORIES = [
    { id: 'classic', name: 'Classic', icon: '✨', cost: 0 },
    { id: 'party-hat', name: 'Party Hat', icon: '🎉', cost: 6 },
    { id: 'cool-shades', name: 'Cool Shades', icon: '🕶️', cost: 12 },
    { id: 'bow-tie', name: 'Bow Tie', icon: '🎀', cost: 18 },
    { id: 'royal-crown', name: 'Royal Crown', icon: '👑', cost: 25 }
  ];

  // Load saved player profiles
  let siblingProfiles = [];
  let activeProfileId = 'profile-1';
  let profileNeedsMigration = false;
  let profile = loadProfile();
  ensureDailyMissions();
  if (!BALLOON_SKINS.some((skin) => skin.id === profile.balloonSkin && profile.totalStars >= skin.cost)) {
    profile.balloonSkin = 'classic';
    saveProfile();
  }
  if (!MASCOT_ACCESSORIES.some((item) => item.id === profile.mascotAccessory && profile.totalStars >= item.cost)) {
    profile.mascotAccessory = 'classic';
    saveProfile();
  }
  if (profileNeedsMigration) {
    saveProfile();
    profileNeedsMigration = false;
  }

  // DOM Elements
  const bgDecor = document.getElementById('bg-decor');
  const gameArea = document.getElementById('game-area');
  const scoreEl = document.getElementById('score');
  const totalStarsEl = document.getElementById('total-stars');
  const timeEl = document.getElementById('time');
  const timeBadge = document.getElementById('time-badge');
  const comboBanner = document.getElementById('combo-banner');
  const targetBanner = document.getElementById('target-banner');
  const welcomeBalloonsEl = document.getElementById('welcome-balloons');
  const dailyMissionsPanel = document.getElementById('daily-missions');
  const dailyMissionList = document.getElementById('daily-mission-list');
  const kidSafeFooter = document.getElementById('kid-safe-footer');
  const mascotBuddy = document.getElementById('mascot-buddy');
  const mascotAvatar = document.getElementById('mascot-avatar');
  const mascotAccessory = document.getElementById('mascot-accessory');
  const mascotSpeech = document.getElementById('mascot-speech');

  const overlay = document.getElementById('overlay');
  const iosInstallHint = document.getElementById('ios-install-hint');
  const dismissIosInstallHint = document.getElementById('dismiss-ios-install-hint');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayMsg = document.getElementById('overlay-message');
  const starRatingEl = document.getElementById('star-rating');
  const legendEl = document.getElementById('legend');
  const difficultyModal = document.getElementById('difficulty-modal');
  const diffBackBtn = document.getElementById('diff-back-btn');
  const primaryBtn = document.getElementById('primary-btn');
  const restartBtn = document.getElementById('restart-btn');
  const menuBtn = document.getElementById('menu-btn');
  const installAppBtn = document.getElementById('install-app-btn');
  const activePlayerPill = document.getElementById('active-player-pill');
  const activePlayerAvatar = document.getElementById('active-player-avatar');
  const activePlayerAccessory = document.getElementById('active-player-accessory');
  const activePlayerName = document.getElementById('active-player-name');

  const hsForm = document.getElementById('highscore-form');
  const avatarPicker = document.getElementById('avatar-picker');
  const playerNameInput = document.getElementById('player-name');
  const saveScoreBtn = document.getElementById('save-score-btn');

  const pauseBtn = document.getElementById('pause-btn');
  const settingsBtn = document.getElementById('settings-btn');
  const leaderboardBtn = document.getElementById('leaderboard-btn');
  const trophiesBtn = document.getElementById('trophies-btn');
  const fullscreenBtn = document.getElementById('fullscreen-btn');

  const settingsModal = document.getElementById('settings-modal');
  const leaderboardModal = document.getElementById('leaderboard-modal');
  const trophiesModal = document.getElementById('trophies-modal');
  const profileSwitcherModal = document.getElementById('profile-switcher-modal');
  const profileList = document.getElementById('profile-list');
  const addProfileBtn = document.getElementById('add-profile-btn');
  const profileEditor = document.getElementById('profile-editor');
  const profileEditorTitle = document.getElementById('profile-editor-title');
  const profileNameInput = document.getElementById('profile-name-input');
  const profileAvatarPicker = document.getElementById('profile-avatar-picker');
  const saveProfileBtn = document.getElementById('save-profile-btn');
  const cancelProfileEditBtn = document.getElementById('cancel-profile-edit-btn');
  const closeProfileSwitcherBtn = document.getElementById('close-profile-switcher-btn');
  const parentGateModal = document.getElementById('parent-gate-modal');
  const parentGateForm = document.getElementById('parent-gate-form');
  const parentGateQuestion = document.getElementById('parent-gate-question');
  const parentGateAnswer = document.getElementById('parent-gate-answer');
  const parentGateError = document.getElementById('parent-gate-error');
  const parentGateCancelBtn = document.getElementById('parent-gate-cancel-btn');
  const resetProgressBtn = document.getElementById('reset-progress-btn');

  const sfxSlider = document.getElementById('sfx-volume');
  const sfxVal = document.getElementById('sfx-val');
  const bgmToggle = document.getElementById('bgm-toggle');
  const endlessToggle = document.getElementById('endless-toggle');
  const voiceCheersToggle = document.getElementById('voice-cheers-toggle');
  const modePicker = document.getElementById('mode-picker');

  const lbTabs = document.getElementById('lb-tabs');
  const lbList = document.getElementById('leaderboard-list');
  const themeGrid = document.getElementById('theme-grid');
  const badgeGrid = document.getElementById('badge-grid');
  const balloonSkinGrid = document.getElementById('balloon-skin-grid');
  const mascotAccessoryGrid = document.getElementById('mascot-accessory-grid');
  const modalStars = document.getElementById('modal-stars');

  // Game State
  let difficulty = 'easy';
  let status = 'idle'; // 'idle' | 'playing' | 'paused' | 'gameover'
  let score = 0;
  let timeLeft = 35;
  let balloons = [];
  let lastFrameTime = 0;
  let spawnAccumulator = 0;
  let animFrameId = null;

  let comboCount = 0;
  let lastPopTime = 0;
  let comboHideTimer = null;
  let comboResetTimer = null;
  let freezeTimer = 0;
  let selectedAvatar = profile.avatar;
  let pendingScoreSaved = false;
  let gameMode = 'classic';
  let abcIndex = 0;
  let mathAnswer = 0;
  let mathCorrectSpawnCount = 0;
  let pinataAccumulator = 0;
  let mascotSpeechTimer = null;
  let colorTarget = null;
  let targetVoicePrompt = '';
  let welcomeRespawnTimers = [];
  const temporaryEffectTimers = new Map();
  let parentGateSuccess = null;
  let parentGateNumbers = null;
  let deferredInstallPrompt = null;
  let editingProfileId = null;
  let editingProfileAvatar = PROFILE_AVATARS[0];

  // Web Audio API
  let audioCtx = null;
  let bgmInterval = null;
  let bgmStep = 0;
  const BGM_NOTES = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 392.00];

  function createDefaultProfile(id = 'profile-1', name = 'Player 1') {
    return {
      id,
      name,
      avatar: PROFILE_AVATARS[0],
      totalStars: 0,
      goldPopped: 0,
      badges: [],
      theme: 'sky',
      balloonSkin: 'classic',
      mascotAccessory: 'classic',
      sfxVolume: 0.8,
      bgmEnabled: true,
      voiceCheers: true,
      endlessMode: false,
      dailyMissions: { date: '', goals: [] },
      leaderboard: { easy: [], normal: [], fast: [] }
    };
  }

  function normalizeProfile(saved = {}, id = 'profile-1', name = 'Player 1') {
    const defaults = createDefaultProfile(id, name);
    const profileData = { ...defaults, ...saved, id };
    const savedName = typeof saved.name === 'string' ? saved.name.trim().slice(0, 16) : '';
    profileData.name = savedName || name;
    profileData.avatar = PROFILE_AVATARS.includes(saved.avatar) ? saved.avatar : defaults.avatar;
    profileData.totalStars = Number.isFinite(Number(saved.totalStars)) ? Math.max(0, Number(saved.totalStars)) : 0;
    profileData.goldPopped = Number.isFinite(Number(saved.goldPopped)) ? Math.max(0, Number(saved.goldPopped)) : 0;
    profileData.badges = Array.isArray(saved.badges) ? saved.badges.filter((badge) => typeof badge === 'string') : [];
    profileData.theme = THEMES.some((theme) => theme.id === saved.theme) ? saved.theme : defaults.theme;
    profileData.balloonSkin = BALLOON_SKINS.some((skin) => skin.id === saved.balloonSkin) ? saved.balloonSkin : defaults.balloonSkin;
    profileData.mascotAccessory = MASCOT_ACCESSORIES.some((item) => item.id === saved.mascotAccessory)
      ? saved.mascotAccessory
      : defaults.mascotAccessory;

    profileData.leaderboard = { ...defaults.leaderboard };
    Object.keys(defaults.leaderboard).forEach((difficultyName) => {
      const entries = saved.leaderboard?.[difficultyName];
      profileData.leaderboard[difficultyName] = Array.isArray(entries) ? entries : [];
    });
    return profileData;
  }

  function loadProfile() {
    let saved = null;
    try {
      const savedValue = localStorage.getItem(STORAGE_KEY);
      saved = savedValue ? JSON.parse(savedValue) : null;
    } catch {
      saved = null;
    }

    if (saved?.version === 2 && Array.isArray(saved.profiles)) {
      siblingProfiles = saved.profiles
        .filter((entry) => entry && typeof entry === 'object' && !Array.isArray(entry))
        .slice(0, MAX_PROFILES)
        .map((entry, index) => normalizeProfile(entry, entry.id || `profile-${index + 1}`, `Player ${index + 1}`));
      activeProfileId = siblingProfiles.some((entry) => entry.id === saved.activeProfileId)
        ? saved.activeProfileId
        : siblingProfiles[0]?.id || 'profile-1';
      if (siblingProfiles.length === 0) profileNeedsMigration = true;
    } else {
      const legacyProfile = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
      siblingProfiles = [normalizeProfile(legacyProfile, 'profile-1', 'Player 1')];
      activeProfileId = 'profile-1';
      profileNeedsMigration = Boolean(saved);
    }

    if (siblingProfiles.length === 0) {
      siblingProfiles = [createDefaultProfile()];
      activeProfileId = siblingProfiles[0].id;
    }
    return siblingProfiles.find((entry) => entry.id === activeProfileId) || siblingProfiles[0];
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 2,
        activeProfileId,
        profiles: siblingProfiles
      }));
    } catch (error) {
      console.error('Unable to save player profiles.', error);
    }
  }

  function generateParentGateQuestion() {
    let first = 11 + Math.floor(Math.random() * 15);
    let second = 11 + Math.floor(Math.random() * 15);
    if (parentGateNumbers && first === parentGateNumbers.first && second === parentGateNumbers.second) {
      second = second === 25 ? 11 : second + 1;
    }
    parentGateNumbers = { first, second };
    parentGateQuestion.textContent = `${first} + ${second} = ?`;
  }

  function openParentGate(onSuccess) {
    parentGateSuccess = onSuccess;
    generateParentGateQuestion();
    parentGateAnswer.value = '';
    parentGateError.textContent = '';
    parentGateError.classList.add('hidden');
    parentGateModal.classList.remove('hidden');
    parentGateAnswer.focus();
  }

  function ensureDailyMissions() {
    const today = new Date().toDateString();
    const saved = profile.dailyMissions;
    const valid = saved?.date === today
      && Array.isArray(saved.goals)
      && saved.goals.length === 3
      && saved.goals.every((goal) => goal
        && DAILY_MISSION_POOL.some((mission) => mission.id === goal.id)
        && Number.isFinite(goal.progress)
        && goal.progress >= 0);
    const hasDistinctGoals = valid && new Set(saved.goals.map((goal) => goal.id)).size === 3;

    if (hasDistinctGoals) {
      profile.dailyMissions = {
        date: today,
        goals: saved.goals.map((goal) => {
          const definition = DAILY_MISSION_POOL.find((mission) => mission.id === goal.id);
          const progress = Math.min(definition.target, goal.progress);
          const completed = Boolean(goal.completed) || progress >= definition.target;
          return { ...definition, progress: completed ? definition.target : progress, completed };
        })
      };
      return;
    }

    const available = [...DAILY_MISSION_POOL];
    const goals = [];
    while (goals.length < 3) {
      const index = Math.floor(Math.random() * available.length);
      const [mission] = available.splice(index, 1);
      goals.push({ ...mission, progress: 0, completed: false });
    }
    profile.dailyMissions = { date: today, goals };
    saveProfile();
  }

  function renderDailyMissions() {
    dailyMissionList.replaceChildren();
    profile.dailyMissions.goals.forEach((mission) => {
      const item = document.createElement('li');
      item.className = `daily-mission-item ${mission.completed ? 'completed' : ''}`;

      const title = document.createElement('span');
      title.textContent = mission.title;
      item.appendChild(title);

      const progress = document.createElement('span');
      progress.className = 'daily-mission-progress';
      progress.textContent = `${mission.completed ? '✅ ' : ''}${mission.progress}/${mission.target}`;
      item.appendChild(progress);
      dailyMissionList.appendChild(item);
    });
  }

  function advanceMissions(progressUpdates) {
    ensureDailyMissions();
    const completedMissions = [];
    let changed = false;

    profile.dailyMissions.goals.forEach((mission) => {
      const increment = progressUpdates[mission.id] || 0;
      if (mission.completed || increment <= 0) return;

      mission.progress = Math.min(mission.target, mission.progress + increment);
      changed = true;
      if (mission.progress >= mission.target) {
        mission.completed = true;
        profile.totalStars += 3;
        completedMissions.push(mission);
      }
    });

    if (!changed) return;
    saveProfile();
    renderDailyMissions();
    updateHUD();

    completedMissions.forEach((mission, index) => {
      createPopText(window.innerWidth / 2, 130 + index * 30, `✨ ${mission.title}! +3 ⭐`, '#F59E0B');
      launchConfetti();
    });
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSound(type, pitchBoost = 0) {
    if (profile.sfxVolume <= 0) return;
    const ctx = ensureAudio();
    if (!ctx) return;

    const vol = profile.sfxVolume * 0.3;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'pop') {
      osc.type = 'sine';
      const startFreq = Math.min(800, 400 + pitchBoost * 45);
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.08);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.09);
    } else if (type === 'bonus') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.07);
      osc.frequency.setValueAtTime(783.99, now + 0.14);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.29);
    } else if (type === 'freeze') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.35);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.36);
    } else if (type === 'rainbow') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(1100, now + 0.25);
      gain.gain.setValueAtTime(vol * 0.7, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.31);
    } else if (type === 'gameover') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.12);
      osc.frequency.setValueAtTime(783.99, now + 0.24);
      osc.frequency.setValueAtTime(1046.5, now + 0.36);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.66);
    }
  }

  function startBGM() {
    stopBGM();
    if (!profile.bgmEnabled || profile.sfxVolume <= 0) return;
    bgmInterval = setInterval(() => {
      if (status !== 'playing' || !profile.bgmEnabled || profile.sfxVolume <= 0) return;
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(BGM_NOTES[bgmStep % BGM_NOTES.length], now);
      gain.gain.setValueAtTime(profile.sfxVolume * 0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.26);
      bgmStep++;
    }, document.body.classList.contains('fever-mode') ? 310 : 360);
  }

  function stopBGM() {
    if (bgmInterval) {
      clearInterval(bgmInterval);
      bgmInterval = null;
    }
  }

  function speak(text, force = false) {
    if ((!force && (!profile.voiceCheers || profile.sfxVolume <= 0)) || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = Math.max(0, Math.min(1, profile.sfxVolume));
    utterance.rate = 1;
    utterance.pitch = 1.15;
    window.speechSynthesis.speak(utterance);
  }

  let mobileAudioUnlocked = false;
  function unlockMobileAudio() {
    if (mobileAudioUnlocked) return;
    mobileAudioUnlocked = true;
    ensureAudio();
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(' ');
      utterance.volume = 0;
      window.speechSynthesis.speak(utterance);
    }
  }

  document.addEventListener('touchstart', unlockMobileAudio, { once: true, passive: true });
  document.addEventListener('pointerdown', unlockMobileAudio, { once: true, passive: true });

  function setFeverMode(active) {
    const wasActive = document.body.classList.contains('fever-mode');
    if (wasActive === active) return;
    document.body.classList.toggle('fever-mode', active);
    if (status === 'playing') startBGM();
  }

  function setTargetPrompt(prompt, spokenPrompt, swatchColor = null) {
    targetVoicePrompt = spokenPrompt;
    const elements = [];
    if (swatchColor) {
      const swatch = document.createElement('span');
      swatch.className = 'target-color-swatch';
      swatch.style.backgroundColor = swatchColor;
      swatch.setAttribute('aria-hidden', 'true');
      elements.push(swatch);
    }

    const text = document.createElement('span');
    text.className = 'target-prompt-text';
    text.textContent = prompt;
    elements.push(text);

    const speaker = document.createElement('button');
    speaker.type = 'button';
    speaker.className = 'target-speaker';
    speaker.textContent = '🔊';
    speaker.setAttribute('aria-label', 'Repeat spoken instruction');
    speaker.addEventListener('click', (event) => {
      event.stopPropagation();
      speak(targetVoicePrompt, true);
    });
    elements.push(speaker);
    targetBanner.replaceChildren(...elements);
  }

  function cheerMascot(text = 'Yay!') {
    mascotAvatar.textContent = selectedAvatar;
    mascotSpeech.textContent = text;
    mascotSpeech.classList.remove('hidden');
    mascotBuddy.classList.remove('cheer');
    void mascotBuddy.offsetWidth;
    mascotBuddy.classList.add('cheer');
    clearTimeout(mascotSpeechTimer);
    mascotSpeechTimer = setTimeout(() => mascotSpeech.classList.add('hidden'), 1400);
  }

  function setABCTarget() {
    const letter = String.fromCharCode(65 + (abcIndex % 26));
    setTargetPrompt(`Pop: ${letter}`, `Pop the letter ${letter}!`);
  }

  function generateMathQuestion() {
    const first = 1 + Math.floor(Math.random() * 9);
    const second = 1 + Math.floor(Math.random() * 9);
    mathAnswer = first + second;
    setTargetPrompt(`${first} + ${second} = ?`, `What is ${first} plus ${second}?`);
  }

  function setColorTarget(announce = false) {
    const availableColors = colorTarget
      ? COLOR_OPTIONS.filter(({ hex }) => hex !== colorTarget.hex)
      : COLOR_OPTIONS;
    colorTarget = availableColors[Math.floor(Math.random() * availableColors.length)];

    setTargetPrompt(
      `Pop: ${colorTarget.name.toUpperCase()}`,
      `Pop the ${colorTarget.name.toLowerCase()} balloon!`,
      colorTarget.hex
    );

    if (announce) speak(targetVoicePrompt);
  }

  function showTargetForMode(announce = false) {
    if (status !== 'playing') {
      targetBanner.classList.add('hidden');
      return;
    }
    if (gameMode === 'abc') {
      setABCTarget();
      targetBanner.classList.remove('hidden');
    } else if (gameMode === 'math') {
      generateMathQuestion();
      targetBanner.classList.remove('hidden');
    } else if (gameMode === 'colors') {
      if (!colorTarget) setColorTarget(announce);
      targetBanner.classList.remove('hidden');
    } else {
      targetBanner.classList.add('hidden');
    }
  }

  // Theme & Background Decor
  function applyTheme(themeId) {
    profile.theme = themeId;
    const feverActive = document.body.classList.contains('fever-mode');
    document.body.className = `theme-${themeId}`;
    if (freezeTimer > 0) document.body.classList.add('frozen');
    if (feverActive) document.body.classList.add('fever-mode');
    saveProfile();

    const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
    bgDecor.innerHTML = '';
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('div');
      el.className = 'decor-item';
      el.textContent = theme.decor[i % theme.decor.length];
      el.style.left = `${Math.random() * 95}%`;
      el.style.fontSize = `${22 + Math.random() * 24}px`;
      el.style.animationDuration = `${12 + Math.random() * 18}s`;
      el.style.animationDelay = `${-Math.random() * 20}s`;
      bgDecor.appendChild(el);
    }
  }

  function getActiveBalloonSkin() {
    return BALLOON_SKINS.find((skin) => skin.id === profile.balloonSkin) || BALLOON_SKINS[0];
  }

  function randomSkinEmoji() {
    const emojis = getActiveBalloonSkin().emojis;
    return emojis[Math.floor(Math.random() * emojis.length)];
  }

  function getMascotAccessory(accessoryId = profile.mascotAccessory) {
    return MASCOT_ACCESSORIES.find((item) => item.id === accessoryId) || MASCOT_ACCESSORIES[0];
  }

  function updatePlayerAppearance() {
    const accessory = getMascotAccessory();
    selectedAvatar = profile.avatar;
    mascotAvatar.textContent = profile.avatar;
    mascotAccessory.textContent = accessory.icon;
    mascotAccessory.classList.toggle('hidden', accessory.id === 'classic');
    activePlayerAvatar.textContent = profile.avatar;
    activePlayerAccessory.textContent = accessory.icon;
    activePlayerAccessory.classList.toggle('hidden', accessory.id === 'classic');
    activePlayerName.textContent = profile.name;
    activePlayerPill.setAttribute('aria-label', `${profile.name}, ${profile.avatar}. Switch kid profile.`);
    activePlayerPill.classList.toggle('hidden', status !== 'idle');
  }

  function syncSettingsControls() {
    sfxSlider.value = Math.round(profile.sfxVolume * 100);
    sfxVal.textContent = `${sfxSlider.value}%`;
    bgmToggle.checked = profile.bgmEnabled;
    endlessToggle.checked = profile.endlessMode;
    voiceCheersToggle.checked = profile.voiceCheers;
  }

  function createPlayerAvatarBadge(avatar, accessoryId, className) {
    const badge = document.createElement('span');
    badge.className = `player-avatar-badge ${className}`;

    const avatarElement = document.createElement('span');
    avatarElement.className = 'player-avatar-emoji';
    avatarElement.textContent = avatar;
    badge.appendChild(avatarElement);

    const accessory = getMascotAccessory(accessoryId);
    if (accessory.id !== 'classic') {
      const accessoryElement = document.createElement('span');
      accessoryElement.className = 'player-avatar-accessory';
      accessoryElement.textContent = accessory.icon;
      accessoryElement.setAttribute('aria-hidden', 'true');
      badge.appendChild(accessoryElement);
    }
    return badge;
  }

  function unlockBadge(id) {
    if (!profile.badges.includes(id)) {
      profile.badges.push(id);
      saveProfile();
      const b = BADGES.find((x) => x.id === id);
      if (b) {
        createPopText(window.innerWidth / 2, 110, `🏅 ${b.name}!`, '#FBBF24');
        launchConfetti();
      }
    }
  }

  function updateHUD() {
    scoreEl.textContent = score;
    totalStarsEl.textContent = profile.totalStars;
    if (profile.endlessMode) {
      timeEl.textContent = '∞';
      timeBadge.classList.remove('low-time');
    } else {
      const displayTime = Math.ceil(timeLeft);
      timeEl.textContent = displayTime;
      timeBadge.classList.toggle('low-time', displayTime <= 5 && status === 'playing');
    }
  }

  function createBurst(x, y, color, count = 8, container = gameArea) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 35 + Math.random() * 40;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.background = color;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      container.appendChild(p);
      scheduleTemporaryRemoval(p, 460);
    }
  }

  function scheduleTemporaryRemoval(element, delay) {
    const timer = setTimeout(() => {
      temporaryEffectTimers.delete(element);
      element.remove();
    }, delay);
    temporaryEffectTimers.set(element, timer);
  }

  function clearTemporaryEffects(container = null) {
    for (const [element, timer] of temporaryEffectTimers) {
      if (container && !container.contains(element)) continue;
      clearTimeout(timer);
      element.remove();
      temporaryEffectTimers.delete(element);
    }
  }

  function launchConfetti() {
    for (let i = 0; i < 40; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = COLORS[i % COLORS.length];
      piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 160}px`);
      piece.style.setProperty('--fall-duration', `${1.8 + Math.random() * 0.45}s`);
      piece.style.setProperty('--fall-delay', `${Math.random() * 0.2}s`);
      document.body.appendChild(piece);
      scheduleTemporaryRemoval(piece, 2500);
    }
  }

  function canShowWelcomeBalloons() {
    return status === 'idle'
      && !overlay.classList.contains('hidden')
      && difficultyModal.classList.contains('hidden')
      && settingsModal.classList.contains('hidden')
      && leaderboardModal.classList.contains('hidden')
      && trophiesModal.classList.contains('hidden');
  }

  function clearWelcomeBalloons() {
    welcomeRespawnTimers.forEach(clearTimeout);
    welcomeRespawnTimers = [];
    clearTemporaryEffects(welcomeBalloonsEl);
    welcomeBalloonsEl.replaceChildren();
  }

  function spawnWelcomeBalloon() {
    if (!canShowWelcomeBalloons()) return;

    const balloon = document.createElement('div');
    balloon.className = 'welcome-balloon';
    balloon.textContent = randomSkinEmoji();
    balloon.style.setProperty('--balloon-color', COLORS[Math.floor(Math.random() * COLORS.length)]);
    balloon.style.setProperty('--float-duration', `${2.8 + Math.random() * 2.2}s`);
    balloon.style.setProperty('--float-delay', `${-Math.random() * 3}s`);
    balloon.style.left = `${5 + Math.random() * 90}%`;
    balloon.style.top = Math.random() < 0.5
      ? `${4 + Math.random() * 14}%`
      : `${80 + Math.random() * 12}%`;
    welcomeBalloonsEl.appendChild(balloon);
  }

  function startWelcomeBalloons() {
    clearWelcomeBalloons();
    ensureDailyMissions();
    renderDailyMissions();
    if (!canShowWelcomeBalloons()) return;
    for (let i = 0; i < 8; i++) spawnWelcomeBalloon();
  }

  welcomeBalloonsEl.addEventListener('pointerdown', (event) => {
    const balloon = event.target.closest('.welcome-balloon');
    if (!balloon) return;
    event.preventDefault();
    event.stopPropagation();
    const rect = balloon.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const color = balloon.style.getPropertyValue('--balloon-color').trim();
    playSound('pop');
    vibrate(15);
    createBurst(x, y, color, 12, welcomeBalloonsEl);
    balloon.remove();
    const respawnTimer = setTimeout(() => {
      welcomeRespawnTimers = welcomeRespawnTimers.filter((timer) => timer !== respawnTimer);
      spawnWelcomeBalloon();
    }, 500);
    welcomeRespawnTimers.push(respawnTimer);
  });

  function vibrate(pattern) {
    navigator.vibrate?.(pattern);
  }

  function createPopText(x, y, text, color) {
    const el = document.createElement('div');
    el.className = 'pop-text';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = color;
    gameArea.appendChild(el);
    scheduleTemporaryRemoval(el, 660);
  }

  function addBalloonPolish(el) {
    const hitArea = document.createElement('span');
    hitArea.className = 'balloon-hit-area';
    el.appendChild(hitArea);

    const shine = document.createElement('span');
    shine.className = 'balloon-shine';
    el.appendChild(shine);
  }

  function spawnBalloon() {
    const cfg = DIFFICULTIES[difficulty];
    const roll = Math.random();
    let kind = 'normal';
    if (gameMode !== 'colors') {
      if (roll < 0.08) kind = 'golden';
      else if (roll < 0.13 && !profile.endlessMode) kind = 'time';
      else if (roll < 0.16) kind = 'rainbow';
      else if (roll < 0.20) kind = 'freeze';
    }

    const el = document.createElement('div');
    el.className = `balloon ${kind !== 'normal' ? kind : ''}`.trim();

    const color =
      kind === 'golden'  ? '#FFB703' :
      kind === 'time'    ? '#00B4D8' :
      kind === 'rainbow' ? '#FF595E' :
      kind === 'freeze'  ? '#7DD3FC' :
      gameMode === 'colors'
        ? (Math.random() < 0.7
          ? colorTarget.hex
          : COLOR_OPTIONS.filter(({ hex }) => hex !== colorTarget.hex)[Math.floor(Math.random() * (COLOR_OPTIONS.length - 1))].hex)
        : COLORS[Math.floor(Math.random() * COLORS.length)];

    if (kind === 'normal') el.style.background = color;
    if (kind === 'golden') el.textContent = '⭐';
    if (kind === 'time') el.textContent = '⏱️';
    if (kind === 'rainbow') el.textContent = '🌈';
    if (kind === 'freeze') el.textContent = '❄️';

    let modeLabel = null;
    if (kind === 'normal' && gameMode === 'abc') {
      const target = String.fromCharCode(65 + (abcIndex % 26));
      const wrongLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter((letter) => letter !== target);
      modeLabel = Math.random() < 0.45
        ? target
        : wrongLetters[Math.floor(Math.random() * wrongLetters.length)];
      el.textContent = modeLabel;
    } else if (kind === 'normal' && gameMode === 'math') {
      if (mathCorrectSpawnCount % 2 === 0) {
        modeLabel = String(mathAnswer);
      } else {
        let wrongAnswer = Math.floor(Math.random() * 19);
        while (wrongAnswer === mathAnswer) wrongAnswer = Math.floor(Math.random() * 19);
        modeLabel = String(wrongAnswer);
      }
      mathCorrectSpawnCount++;
      el.textContent = modeLabel;
    } else if (kind === 'normal' && gameMode === 'animals') {
      const animals = ['🐶', '🐱', '🐮', '🐸', '🦆', '🦁', '🐷'];
      modeLabel = animals[Math.floor(Math.random() * animals.length)];
      el.textContent = modeLabel;
    } else if (kind === 'normal' && gameMode === 'classic') {
      el.textContent = randomSkinEmoji();
    }
    addBalloonPolish(el);

    const width = 68;
    const padding = 16;
    const x = padding + Math.random() * Math.max(20, window.innerWidth - width - padding * 2);
    const y = window.innerHeight + 20;
    const speedMult = kind === 'golden' ? 1.3 : 1;
    const speed = (cfg.minSpeed + Math.random() * (cfg.maxSpeed - cfg.minSpeed)) * speedMult;

    const b = {
      el, kind, color, baseX: x, y, speed,
      modeLabel,
      wobbleAmp: 12 + Math.random() * 16,
      wobbleFreq: 1.5 + Math.random() * 1.5,
      age: Math.random() * 6,
      popped: false
    };

    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (status !== 'playing' || b.popped) return;
      popBalloon(b);
    });

    gameArea.appendChild(el);
    balloons.push(b);
  }

  function spawnPinata() {
    if (status !== 'playing') return;
    const el = document.createElement('div');
    el.className = 'balloon pinata';
    el.textContent = '🪅';

    const width = 122;
    const padding = 16;
    const x = padding + Math.random() * Math.max(20, window.innerWidth - width - padding * 2);
    const y = window.innerHeight + 30;
    const counter = document.createElement('span');
    counter.className = 'pinata-counter';
    counter.textContent = '5';
    el.appendChild(counter);
    addBalloonPolish(el);

    const b = {
      el, kind: 'pinata', color: '#FFCA3A', baseX: x, y, speed: 55,
      wobbleAmp: 18, wobbleFreq: 1.8, age: Math.random() * 6,
      popped: false, tapCount: 0, modeLabel: null
    };

    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (status !== 'playing' || b.popped) return;
      popBalloon(b);
    });

    gameArea.appendChild(el);
    balloons.push(b);
  }

  function popBalloon(b, fromChain = false) {
    if (b.kind === 'pinata') {
      if (b.popped) return;
      const rect = b.el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      b.tapCount++;
      const counter = b.el.querySelector('.pinata-counter');
      if (counter) counter.textContent = String(Math.max(0, 5 - b.tapCount));
      b.el.animate([
        { transform: `translate3d(${b.baseX}px, ${b.y}px, 0) scale(1)`, offset: 0 },
        { transform: `translate3d(${b.baseX}px, ${b.y}px, 0) scale(${1.05 + b.tapCount * 0.03}) rotate(${b.tapCount % 2 ? -4 : 4}deg)`, offset: 0.5 },
        { transform: `translate3d(${b.baseX}px, ${b.y}px, 0) scale(1)`, offset: 1 }
      ], { duration: 180 });
      playSound('pop', b.tapCount);

      if (b.tapCount >= 5) {
        b.popped = true;
        score += 10;
        playSound('bonus');
        vibrate([30, 40, 30]);
        for (let i = 0; i < 24; i++) {
          const color = COLORS[i % COLORS.length];
          createBurst(cx, cy, color, 3);
        }
        launchConfetti();
        createPopText(cx, cy, '+10 🪅', '#F59E0B');
        advanceMissions({ pop_balloons: 1, pop_pinata: 1 });
        b.el.remove();
        speak('Piñata Pop!');
        cheerMascot('Wow!');
        updateHUD();
      }
      return;
    }

    if (b.popped) return;
    const rect = b.el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (gameMode === 'colors' && b.kind === 'normal' && b.color !== colorTarget.hex) {
      b.el.classList.remove('wrong-pop');
      void b.el.offsetWidth;
      b.el.classList.add('wrong-pop');
      createPopText(cx, cy, 'Try again!', '#64748B');
      return;
    }

    b.popped = true;
    unlockBadge('first_pop');

    // Combo logic
    if (!fromChain) {
      const now = performance.now();
      comboCount = now - lastPopTime < 1100 ? comboCount + 1 : 1;
      lastPopTime = now;
      if (comboCount >= 3) {
        comboBanner.textContent = `🔥 ${comboCount}x COMBO!`;
        comboBanner.classList.remove('hidden');
        clearTimeout(comboHideTimer);
        comboHideTimer = setTimeout(() => comboBanner.classList.add('hidden'), 1200);
        if (comboCount === 3) cheerMascot('Go!');
      }
      setFeverMode(comboCount >= 5);
      clearTimeout(comboResetTimer);
      comboResetTimer = setTimeout(() => {
        comboCount = 0;
        lastPopTime = 0;
        comboBanner.classList.add('hidden');
        setFeverMode(false);
      }, 1100);
      if (comboCount === 5) {
        unlockBadge('combo_5');
        speak('Super Combo!');
        cheerMascot('Super!');
      }
    }

    const bonusMult = comboCount >= 5 ? 2 : 1;
    let removeImmediately = true;

    if (!fromChain) {
      if (b.kind === 'rainbow') vibrate([30, 40, 30]);
      else vibrate(15);
    }

    if (b.kind === 'golden') {
      const pts = 5 * bonusMult;
      score += pts;
      profile.goldPopped++;
      saveProfile();
      if (profile.goldPopped >= 5) unlockBadge('gold_5');
      playSound('bonus');
      createPopText(cx, cy, `+${pts} ⭐`, '#F59E0B');
      cheerMascot('Wow!');
    } else if (b.kind === 'time') {
      score += 1;
      timeLeft += 3;
      playSound('bonus');
      createPopText(cx, cy, '+3s ⏱️', '#0284C7');
    } else if (b.kind === 'freeze') {
      score += 2;
      freezeTimer = 4.0;
      document.body.classList.add('frozen');
      unlockBadge('freeze_1');
      playSound('freeze');
      createPopText(cx, cy, '❄️ SLOW-MO!', '#38BDF8');
    } else if (b.kind === 'rainbow') {
      score += 3;
      unlockBadge('rainbow_1');
      playSound('rainbow');
      createPopText(cx, cy, '🌈 BOOM!', '#EC4899');
      cheerMascot('Yay!');
      // Chain pop all other balloons on screen
      [...balloons].forEach((other) => {
        if (!other.popped && other !== b) popBalloon(other, true);
      });
    } else {
      if (gameMode === 'colors') {
        score += 3;
        setColorTarget(true);
        playSound('bonus');
        createPopText(cx, cy, '+3', '#FFFFFF');
        cheerMascot('Color pop!');
      } else if (gameMode === 'abc' && b.modeLabel) {
        const target = String.fromCharCode(65 + (abcIndex % 26));
        if (b.modeLabel === target) {
          score += 3;
          abcIndex++;
          setABCTarget();
          speak(target);
          playSound('bonus');
          createPopText(cx, cy, '+3', '#FFFFFF');
        } else {
          removeImmediately = false;
          b.el.classList.add('wrong-pop');
          b.el.addEventListener('animationend', () => b.el.remove(), { once: true });
          b.removeAt = performance.now() + 320;
          createPopText(cx, cy, 'Try again!', '#64748B');
        }
      } else if (gameMode === 'math' && b.modeLabel) {
        if (Number(b.modeLabel) === mathAnswer) {
          score += 4;
          const poppedAnswer = mathAnswer;
          generateMathQuestion();
          speak(String(poppedAnswer));
          playSound('bonus');
          createPopText(cx, cy, '+4', '#FFFFFF');
        } else {
          removeImmediately = false;
          b.el.classList.add('wrong-pop');
          b.el.addEventListener('animationend', () => b.el.remove(), { once: true });
          b.removeAt = performance.now() + 320;
          createPopText(cx, cy, 'Try again!', '#64748B');
        }
      } else if (gameMode === 'animals' && b.modeLabel) {
        const animalSounds = {
          '🐶': 'Woof!', '🐱': 'Meow!', '🐮': 'Moo!', '🐸': 'Ribbit!',
          '🦆': 'Quack!', '🦁': 'Roar!', '🐷': 'Oink!'
        };
        const phrase = animalSounds[b.modeLabel] || 'Yay!';
        score += 1;
        speak(phrase);
        playSound('pop', Math.min(comboCount, 8));
        createPopText(cx, cy, `${phrase} +1`, '#FFFFFF');
        cheerMascot(phrase);
      } else {
        const pts = 1 * bonusMult;
        score += pts;
        playSound('pop', Math.min(comboCount, 8));
        createPopText(cx, cy, `+${pts}`, '#FFFFFF');
      }
    }

    if (score >= 50) unlockBadge('score_50');
    if (removeImmediately) {
      const missionProgress = { pop_balloons: 1 };
      if (b.kind === 'golden') missionProgress.golden_2 = 1;
      if (!fromChain && comboCount >= 5) missionProgress.combo_5 = 1;
      advanceMissions(missionProgress);
    }

    createBurst(cx, cy, b.color, gameMode === 'colors' ? 18 : 8);
    if (removeImmediately) {
      const currentTransform = b.el.style.transform;
      b.removeAt = performance.now() + 220;
      b.el.animate([
        { transform: `${currentTransform} scale(1)` },
        { transform: `${currentTransform} scale(1.18, 0.82)` },
        { transform: `${currentTransform} scale(0.82, 1.18)` },
        { transform: `${currentTransform} scale(0)` }
      ], { duration: 220, easing: 'ease-out' });
    }
    updateHUD();
  }

  function clearBalloons() {
    balloons.forEach((b) => b.el.remove());
    balloons = [];
  }

  function clearPoppedBalloons() {
    for (let i = balloons.length - 1; i >= 0; i--) {
      if (!balloons[i].popped) continue;
      balloons[i].el.remove();
      balloons.splice(i, 1);
    }
  }

  function gameLoop(timestamp) {
    if (status !== 'playing') return;

    const dt = Math.min((timestamp - lastFrameTime) / 1000, 0.05);
    lastFrameTime = timestamp;

    // Freeze timer
    if (freezeTimer > 0) {
      freezeTimer -= dt;
      if (freezeTimer <= 0) {
        freezeTimer = 0;
        document.body.classList.remove('frozen');
      }
    }

    // Countdown timer
    if (!profile.endlessMode) {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        updateHUD();
        endGame();
        return;
      }
    }

    // Spawn balloons
    spawnAccumulator += dt * 1000;
    const spawnInterval = DIFFICULTIES[difficulty].spawnMs
      / (document.body.classList.contains('fever-mode') ? 1.3 : 1);
    if (spawnAccumulator >= spawnInterval) {
      spawnAccumulator = 0;
      spawnBalloon();
    }

    pinataAccumulator += dt * 1000;
    if (pinataAccumulator >= 15000) {
      pinataAccumulator = 0;
      spawnPinata();
    }

    const speedFactor = freezeTimer > 0 ? 0.35 : 1;

    for (let i = balloons.length - 1; i >= 0; i--) {
      const b = balloons[i];
      if (b.popped) {
        if (b.removeAt) {
          if (timestamp >= b.removeAt) {
            b.el.remove();
            balloons.splice(i, 1);
          }
        } else {
          balloons.splice(i, 1);
        }
        continue;
      }
      b.age += dt * speedFactor;
      b.y -= b.speed * speedFactor * dt;
      const currentX = b.baseX + Math.sin(b.age * b.wobbleFreq) * b.wobbleAmp;
      b.el.style.transform = `translate3d(${currentX}px, ${b.y}px, 0)`;

      if (b.y < -140) {
        b.el.remove();
        balloons.splice(i, 1);
      }
    }

    updateHUD();
    animFrameId = requestAnimationFrame(gameLoop);
  }

  function startGame() {
    if (animFrameId !== null) cancelAnimationFrame(animFrameId);
    animFrameId = null;
    ensureAudio();
    ensureDailyMissions();
    clearWelcomeBalloons();
    clearTemporaryEffects();
    clearTimeout(comboHideTimer);
    clearTimeout(comboResetTimer);
    clearTimeout(mascotSpeechTimer);
    mascotSpeech.classList.add('hidden');
    clearBalloons();
    score = 0;
    comboCount = 0;
    lastPopTime = 0;
    document.body.classList.remove('fever-mode');
    freezeTimer = 0;
    document.body.classList.remove('frozen');
    comboBanner.classList.add('hidden');
    timeLeft = DIFFICULTIES[difficulty].duration;
    spawnAccumulator = 0;
    pendingScoreSaved = false;
    abcIndex = 0;
    colorTarget = null;
    mathCorrectSpawnCount = 0;
    pinataAccumulator = 0;
    status = 'playing';
    updatePlayerAppearance();

    overlay.classList.add('hidden');
    hsForm.classList.add('hidden');
    starRatingEl.classList.add('hidden');
    pauseBtn.disabled = false;
    pauseBtn.textContent = '⏸️';
    updateHUD();
    showTargetForMode(true);
    dailyMissionsPanel.classList.add('hidden');
    advanceMissions(gameMode === 'colors'
      ? { play_colors: 1 }
      : gameMode === 'math' ? { play_math: 1 } : {});
    mascotAvatar.textContent = selectedAvatar;
    mascotSpeech.classList.add('hidden');
    mascotBuddy.classList.remove('hidden');
    startBGM();

    lastFrameTime = performance.now();
    animFrameId = requestAnimationFrame(gameLoop);
  }

  function pauseGame() {
    if (status !== 'playing') return;
    status = 'paused';
    updatePlayerAppearance();
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
    stopBGM();
    clearTimeout(comboHideTimer);
    clearTimeout(comboResetTimer);
    clearTimeout(mascotSpeechTimer);
    comboCount = 0;
    lastPopTime = 0;
    document.body.classList.remove('fever-mode');
    comboBanner.classList.add('hidden');
    clearTemporaryEffects();
    clearPoppedBalloons();
    mascotSpeech.classList.add('hidden');
    dailyMissionsPanel.classList.add('hidden');

    overlayTitle.textContent = '⏸️ Paused';
    overlayMsg.textContent = `Current Score: ${score}`;
    starRatingEl.classList.add('hidden');
    hsForm.classList.add('hidden');
    legendEl.classList.add('hidden');
    targetBanner.classList.add('hidden');
    kidSafeFooter.classList.add('hidden');
    primaryBtn.textContent = 'Resume';
    restartBtn.classList.remove('hidden');
    menuBtn.classList.remove('hidden');
    overlay.classList.remove('hidden');
    pauseBtn.textContent = '▶️';
    mascotBuddy.classList.add('hidden');
  }

  function resumeGame() {
    if (status !== 'paused') return;
    status = 'playing';
    updatePlayerAppearance();
    overlay.classList.add('hidden');
    pauseBtn.textContent = '⏸️';
    mascotAvatar.textContent = selectedAvatar;
    mascotBuddy.classList.remove('hidden');
    showTargetForMode();
    startBGM();
    lastFrameTime = performance.now();
    animFrameId = requestAnimationFrame(gameLoop);
  }

  function showMainMenu() {
    status = 'idle';
    updatePlayerAppearance();
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
    stopBGM();
    clearTimeout(comboHideTimer);
    clearTimeout(comboResetTimer);
    clearTimeout(mascotSpeechTimer);
    comboCount = 0;
    lastPopTime = 0;
    document.body.classList.remove('fever-mode');
    comboBanner.classList.add('hidden');
    clearTemporaryEffects();
    mascotSpeech.classList.add('hidden');
    clearBalloons();
    clearWelcomeBalloons();
    freezeTimer = 0;
    document.body.classList.remove('frozen');
    pauseBtn.disabled = true;
    targetBanner.classList.add('hidden');
    difficultyModal.classList.add('hidden');
    profileSwitcherModal.classList.add('hidden');
    mascotBuddy.classList.add('hidden');

    overlayTitle.textContent = '🎈 Balloon Pop!';
    overlayMsg.textContent = 'Pop balloons, build combos, and unlock worlds!';
    starRatingEl.classList.add('hidden');
    hsForm.classList.add('hidden');
    legendEl.classList.remove('hidden');
    kidSafeFooter.classList.remove('hidden');
    primaryBtn.textContent = 'Play Now';
    restartBtn.classList.add('hidden');
    menuBtn.classList.add('hidden');
    overlay.classList.remove('hidden');
    dailyMissionsPanel.classList.remove('hidden');
    renderDailyMissions();
    updateHUD();
    startWelcomeBalloons();
  }

  function resetScoresAndProgress() {
    score = 0;
    difficulty = 'easy';
    gameMode = 'classic';
    selectedAvatar = '🐶';
    timeLeft = DIFFICULTIES.easy.duration;
    colorTarget = null;
    abcIndex = 0;
    mathCorrectSpawnCount = 0;
    pinataAccumulator = 0;
    pendingScoreSaved = false;
    playerNameInput.value = '';
    modePicker.querySelectorAll('.mode-btn').forEach((button) => {
      button.classList.toggle('active', button.dataset.mode === 'classic');
    });
    avatarPicker.querySelectorAll('.avatar-btn').forEach((button) => {
      button.classList.toggle('active', button.dataset.avatar === selectedAvatar);
    });
    profileEditor.classList.add('hidden');

    settingsModal.classList.add('hidden');
    leaderboardModal.classList.add('hidden');
    trophiesModal.classList.add('hidden');
    profileSwitcherModal.classList.add('hidden');
    parentGateModal.classList.add('hidden');
    siblingProfiles = [createDefaultProfile()];
    activeProfileId = siblingProfiles[0].id;
    profile = siblingProfiles[0];
    selectedAvatar = profile.avatar;
    profileNeedsMigration = false;
    ensureDailyMissions();
    syncSettingsControls();
    applyTheme('sky');
    updatePlayerAppearance();
    showMainMenu();

    let confirmationText = 'Progress Reset!';
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Unable to clear saved progress from local storage.', error);
      confirmationText = 'Progress Reset for This Session!';
    }

    const confirmation = document.createElement('div');
    confirmation.className = 'reset-confirmation';
    confirmation.textContent = confirmationText;
    document.body.appendChild(confirmation);
    scheduleTemporaryRemoval(confirmation, 1800);
  }

  function endGame() {
    status = 'gameover';
    updatePlayerAppearance();
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
    stopBGM();
    clearTimeout(comboHideTimer);
    clearTimeout(comboResetTimer);
    clearTimeout(mascotSpeechTimer);
    document.body.classList.remove('fever-mode');
    comboCount = 0;
    lastPopTime = 0;
    comboBanner.classList.add('hidden');
    clearTemporaryEffects();
    mascotSpeech.classList.add('hidden');
    clearBalloons();
    freezeTimer = 0;
    document.body.classList.remove('frozen');
    pauseBtn.disabled = true;
    targetBanner.classList.add('hidden');
    mascotBuddy.classList.add('hidden');
    dailyMissionsPanel.classList.add('hidden');

    // Calculate 3-star rating
    const thresholds = DIFFICULTIES[difficulty].stars;
    let earnedStars = 0;
    if (score >= thresholds[2]) earnedStars = 3;
    else if (score >= thresholds[1]) earnedStars = 2;
    else if (score >= thresholds[0]) earnedStars = 1;
    if (earnedStars < 1) earnedStars = 1;

    if (earnedStars > 0) {
      profile.totalStars += earnedStars;
      saveProfile();
    }

    starRatingEl.textContent = '⭐'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars);
    starRatingEl.classList.remove('hidden');

    // Check if qualifies for Top 5 Leaderboard
    const list = profile.leaderboard[difficulty] || [];
    const qualifies = score > 0 && (list.length < 5 || score > list[list.length - 1].score);
    if (qualifies) {
      hsForm.classList.remove('hidden');
      playerNameInput.value = profile.name;
      avatarPicker.querySelectorAll('.avatar-btn').forEach((button) => {
        button.classList.toggle('active', button.dataset.avatar === profile.avatar);
      });
    } else {
      hsForm.classList.add('hidden');
    }

    playSound('gameover');
    speak('Great job!');
    launchConfetti();
    createBurst(window.innerWidth / 2, window.innerHeight / 3, '#FFCA3A', 16);

    overlayTitle.textContent = earnedStars === 3 ? '🏆 Superstar!' : "🌟 Time's Up! You Did Amazing!";
    overlayMsg.textContent = `You scored ${score} points (+${earnedStars} ⭐)!`;
    legendEl.classList.add('hidden');
    kidSafeFooter.classList.add('hidden');
    primaryBtn.textContent = 'Play Again';
    restartBtn.classList.add('hidden');
    menuBtn.classList.remove('hidden');
    overlay.classList.remove('hidden');
    updateHUD();
  }

  function renderProfileSwitcher() {
    profileList.replaceChildren();
    siblingProfiles.forEach((sibling) => {
      const card = document.createElement('article');
      card.className = `profile-card ${sibling.id === activeProfileId ? 'active' : ''}`;

      const selectButton = document.createElement('button');
      selectButton.type = 'button';
      selectButton.className = 'profile-select-btn';
      selectButton.dataset.selectProfile = sibling.id;
      selectButton.appendChild(createPlayerAvatarBadge(sibling.avatar, sibling.mascotAccessory, 'profile-avatar-badge'));

      const details = document.createElement('span');
      details.className = 'profile-card-details';
      const name = document.createElement('strong');
      name.textContent = sibling.name;
      const state = document.createElement('small');
      state.textContent = sibling.id === activeProfileId ? 'Playing now' : 'Tap to switch';
      details.append(name, state);
      selectButton.appendChild(details);
      card.appendChild(selectButton);

      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'profile-edit-btn';
      editButton.dataset.editProfile = sibling.id;
      editButton.setAttribute('aria-label', `Edit ${sibling.name}`);
      editButton.textContent = '✏️ Edit';
      card.appendChild(editButton);
      profileList.appendChild(card);
    });

    addProfileBtn.classList.toggle('hidden', siblingProfiles.length >= MAX_PROFILES);
  }

  function openProfileEditor(profileId = null) {
    const editingProfile = siblingProfiles.find((sibling) => sibling.id === profileId);
    if (profileId && !editingProfile) return;
    editingProfileId = editingProfile?.id || null;
    editingProfileAvatar = editingProfile?.avatar || PROFILE_AVATARS[0];
    profileEditorTitle.textContent = editingProfile ? '✏️ Edit Kid Profile' : '🌟 Create Kid Profile';
    profileNameInput.value = editingProfile?.name || `Player ${siblingProfiles.length + 1}`;
    profileList.classList.add('hidden');
    addProfileBtn.classList.add('hidden');
    profileEditor.classList.remove('hidden');
    profileAvatarPicker.querySelectorAll('.profile-avatar-btn').forEach((button) => {
      button.classList.toggle('active', button.dataset.avatar === editingProfileAvatar);
    });
    profileNameInput.focus();
  }

  function closeProfileEditor() {
    editingProfileId = null;
    profileEditor.classList.add('hidden');
    profileList.classList.remove('hidden');
    renderProfileSwitcher();
  }

  function closeProfileSwitcher() {
    profileSwitcherModal.classList.add('hidden');
    closeProfileEditor();
    if (status === 'idle') startWelcomeBalloons();
  }

  function activateProfile(profileId) {
    const nextProfile = siblingProfiles.find((sibling) => sibling.id === profileId);
    if (!nextProfile || status !== 'idle') return;

    activeProfileId = nextProfile.id;
    profile = nextProfile;
    ensureDailyMissions();
    if (!BALLOON_SKINS.some((skin) => skin.id === profile.balloonSkin && profile.totalStars >= skin.cost)) {
      profile.balloonSkin = 'classic';
    }
    if (!MASCOT_ACCESSORIES.some((item) => item.id === profile.mascotAccessory && profile.totalStars >= item.cost)) {
      profile.mascotAccessory = 'classic';
    }
    syncSettingsControls();
    profileSwitcherModal.classList.add('hidden');
    applyTheme(profile.theme);
    updatePlayerAppearance();
    showMainMenu();
    saveProfile();
  }

  function saveProfileEditor() {
    const existing = siblingProfiles.find((sibling) => sibling.id === editingProfileId);
    if (!existing && siblingProfiles.length >= MAX_PROFILES) return;

    const defaultName = existing?.name || `Player ${siblingProfiles.length + 1}`;
    const name = profileNameInput.value.trim().slice(0, 16) || defaultName;
    if (existing) {
      existing.name = name;
      existing.avatar = editingProfileAvatar;
      if (existing.id === activeProfileId) {
        profile.name = name;
        profile.avatar = editingProfileAvatar;
        selectedAvatar = profile.avatar;
        updatePlayerAppearance();
      }
      closeProfileEditor();
      saveProfile();
      return;
    }

    let profileId = `profile-${Date.now()}`;
    while (siblingProfiles.some((sibling) => sibling.id === profileId)) {
      profileId += '-new';
    }
    const newProfile = createDefaultProfile(profileId, name);
    newProfile.avatar = editingProfileAvatar;
    siblingProfiles.push(newProfile);
    activateProfile(profileId);
  }

  // Render Leaderboard
  function renderLeaderboard(diff) {
    const list = profile.leaderboard[diff] || [];
    lbList.innerHTML = '';
    if (list.length === 0) {
      lbList.innerHTML = '<li><span>No scores yet — play a round!</span><span>🎈</span></li>';
      return;
    }
    list.forEach((entry, idx) => {
      const li = document.createElement('li');
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
      const player = document.createElement('span');
      player.textContent = `${medal} ${entry.avatar} ${entry.name}`;
      const points = document.createElement('span');
      points.textContent = `${entry.score} pts`;
      li.append(player, points);
      lbList.appendChild(li);
    });
  }

  // Render Themes & Badges
  function renderTrophiesModal() {
    modalStars.textContent = profile.totalStars;
    themeGrid.innerHTML = '';
    THEMES.forEach((t) => {
      const unlocked = profile.totalStars >= t.cost;
      const btn = document.createElement('button');
      btn.className = `theme-card ${profile.theme === t.id ? 'active' : ''} ${!unlocked ? 'locked' : ''}`;
      btn.innerHTML = `<div>${t.icon} ${t.name}</div><small>${unlocked ? (profile.theme === t.id ? 'Active' : 'Select') : `🔒 ${t.cost} ⭐`}</small>`;
      if (unlocked) {
        btn.addEventListener('click', () => {
          applyTheme(t.id);
          renderTrophiesModal();
        });
      }
      themeGrid.appendChild(btn);
    });

    balloonSkinGrid.replaceChildren();
    BALLOON_SKINS.forEach((skin) => {
      const unlocked = profile.totalStars >= skin.cost;
      const active = profile.balloonSkin === skin.id;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `skin-card ${active ? 'active' : ''} ${!unlocked ? 'locked' : ''}`;
      button.dataset.skin = skin.id;
      button.disabled = !unlocked;
      button.setAttribute('aria-label', `${skin.name}, ${active ? 'active' : unlocked ? 'select' : `locked, costs ${skin.cost} stars`}`);

      const preview = document.createElement('span');
      preview.className = 'skin-preview';
      preview.textContent = skin.emojis.join(' ');
      button.appendChild(preview);

      const name = document.createElement('strong');
      name.textContent = skin.name;
      button.appendChild(name);

      const statusText = document.createElement('small');
      const price = skin.cost === 0 ? 'Free / 0 ⭐' : `${skin.cost} ⭐`;
      statusText.textContent = !unlocked ? `🔒 ${price}` : `${active ? 'Active' : 'Select'} · ${price}`;
      button.appendChild(statusText);
      balloonSkinGrid.appendChild(button);
    });

    mascotAccessoryGrid.replaceChildren();
    MASCOT_ACCESSORIES.forEach((item) => {
      const unlocked = profile.totalStars >= item.cost;
      const active = profile.mascotAccessory === item.id;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `accessory-card ${active ? 'active' : ''} ${!unlocked ? 'locked' : ''}`;
      button.disabled = !unlocked;
      const accessibilityName = item.id === 'classic' ? 'No Accessory, Classic' : item.name;
      button.setAttribute('aria-label', `${accessibilityName}, ${active ? 'equipped' : unlocked ? 'equip' : `locked, costs ${item.cost} stars`}`);

      const preview = document.createElement('span');
      preview.className = 'accessory-preview';
      preview.textContent = item.icon;
      button.appendChild(preview);

      const name = document.createElement('strong');
      name.textContent = item.name;
      button.appendChild(name);

      const statusText = document.createElement('small');
      statusText.textContent = item.id === 'classic'
        ? `No Accessory · ${active ? 'Equipped' : 'Select'} · 0 ⭐`
        : !unlocked ? `🔒 ${item.cost} ⭐` : `${active ? 'Equipped' : 'Select'} · ${item.cost} ⭐`;
      button.appendChild(statusText);
      if (unlocked) {
        button.addEventListener('click', () => {
          profile.mascotAccessory = item.id;
          saveProfile();
          updatePlayerAppearance();
          renderTrophiesModal();
        });
      }
      mascotAccessoryGrid.appendChild(button);
    });

    badgeGrid.innerHTML = '';
    BADGES.forEach((b) => {
      const unlocked = profile.badges.includes(b.id);
      const card = document.createElement('div');
      card.className = `sticker-card ${unlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = `<div style="font-size:24px">${unlocked ? b.icon : '🔒'}</div><div>${b.name}</div><small>${b.desc}</small>`;
      badgeGrid.appendChild(card);
    });
  }

  // Event Listeners
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.navigator.standalone) {
    iosInstallHint.classList.remove('hidden');
  }
  dismissIosInstallHint.addEventListener('click', () => iosInstallHint.classList.add('hidden'));

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installAppBtn.classList.remove('hidden');
  });

  installAppBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    const installPrompt = deferredInstallPrompt;
    deferredInstallPrompt = null;
    installAppBtn.classList.add('hidden');
    await installPrompt.prompt();
    await installPrompt.userChoice;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installAppBtn.classList.add('hidden');
  });

  activePlayerPill.addEventListener('click', () => {
    if (status !== 'idle') return;
    clearWelcomeBalloons();
    profileEditor.classList.add('hidden');
    profileList.classList.remove('hidden');
    renderProfileSwitcher();
    profileSwitcherModal.classList.remove('hidden');
  });

  closeProfileSwitcherBtn.addEventListener('click', closeProfileSwitcher);

  profileList.addEventListener('click', (event) => {
    const selectButton = event.target.closest('[data-select-profile]');
    if (selectButton) {
      activateProfile(selectButton.dataset.selectProfile);
      return;
    }
    const editButton = event.target.closest('[data-edit-profile]');
    if (editButton) openProfileEditor(editButton.dataset.editProfile);
  });

  addProfileBtn.addEventListener('click', () => {
    if (siblingProfiles.length < MAX_PROFILES) openProfileEditor();
  });

  profileAvatarPicker.addEventListener('click', (event) => {
    const button = event.target.closest('.profile-avatar-btn');
    if (!button) return;
    editingProfileAvatar = button.dataset.avatar;
    profileAvatarPicker.querySelectorAll('.profile-avatar-btn').forEach((avatarButton) => {
      avatarButton.classList.toggle('active', avatarButton === button);
    });
  });

  saveProfileBtn.addEventListener('click', saveProfileEditor);
  cancelProfileEditBtn.addEventListener('click', closeProfileEditor);

  // Difficulty Popup Selection
  difficultyModal.addEventListener('click', (e) => {
    const btn = e.target.closest('.diff-choice-btn');
    if (!btn) return;
    difficulty = btn.dataset.diff;
    difficultyModal.classList.add('hidden');
    startGame();
  });

  diffBackBtn.addEventListener('click', () => {
    difficultyModal.classList.add('hidden');
    overlay.classList.remove('hidden');
    startWelcomeBalloons();
  });

  modePicker.addEventListener('click', (e) => {
    const btn = e.target.closest('.mode-btn');
    if (!btn) return;
    gameMode = btn.dataset.mode;
    modePicker.querySelectorAll('.mode-btn').forEach((modeBtn) => {
      modeBtn.classList.toggle('active', modeBtn === btn);
    });
  });

  balloonSkinGrid.addEventListener('click', (e) => {
    const button = e.target.closest('.skin-card');
    if (!button || button.disabled) return;
    profile.balloonSkin = button.dataset.skin;
    saveProfile();
    renderTrophiesModal();
  });

  avatarPicker.addEventListener('click', (e) => {
    const btn = e.target.closest('.avatar-btn');
    if (!btn) return;
    selectedAvatar = btn.dataset.avatar;
    profile.avatar = selectedAvatar;
    updatePlayerAppearance();
    saveProfile();
    avatarPicker.querySelectorAll('.avatar-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  });

  saveScoreBtn.addEventListener('click', () => {
    if (pendingScoreSaved) return;
    const name = (playerNameInput.value || profile.name || 'Player').trim().slice(0, 16);
    const list = profile.leaderboard[difficulty] || [];
    list.push({ name, avatar: selectedAvatar, score });
    list.sort((a, b) => b.score - a.score);
    profile.leaderboard[difficulty] = list.slice(0, 5);
    profile.name = name;
    updatePlayerAppearance();
    saveProfile();
    pendingScoreSaved = true;
    hsForm.classList.add('hidden');
  });

  primaryBtn.addEventListener('click', () => {
    if (status === 'paused') {
      resumeGame();
    } else if (status === 'idle') {
      clearWelcomeBalloons();
      overlay.classList.add('hidden');
      difficultyModal.classList.remove('hidden');
    } else {
      startGame(); // "Play Again" on Game Over replays the current difficulty
    }
  });

  restartBtn.addEventListener('click', startGame);
  menuBtn.addEventListener('click', showMainMenu);

  pauseBtn.addEventListener('click', () => {
    if (status === 'playing') pauseGame();
    else if (status === 'paused') resumeGame();
  });

  settingsBtn.addEventListener('click', () => {
    if (status === 'playing') pauseGame();
    clearWelcomeBalloons();
    openParentGate(() => settingsModal.classList.remove('hidden'));
  });

  parentGateForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const answer = parentGateAnswer.valueAsNumber;
    const expectedAnswer = parentGateNumbers.first + parentGateNumbers.second;
    if (!Number.isInteger(answer) || answer !== expectedAnswer) {
      parentGateError.textContent = 'Incorrect — try again!';
      parentGateError.classList.remove('hidden');
      generateParentGateQuestion();
      parentGateAnswer.value = '';
      parentGateAnswer.focus();
      return;
    }

    const onSuccess = parentGateSuccess;
    parentGateSuccess = null;
    parentGateModal.classList.add('hidden');
    parentGateAnswer.value = '';
    parentGateError.classList.add('hidden');
    if (onSuccess) onSuccess();
  });

  parentGateCancelBtn.addEventListener('click', () => {
    parentGateSuccess = null;
    parentGateModal.classList.add('hidden');
    parentGateAnswer.value = '';
    parentGateError.classList.add('hidden');
    if (status === 'idle') startWelcomeBalloons();
  });

  resetProgressBtn.addEventListener('click', () => {
    openParentGate(resetScoresAndProgress);
  });

  leaderboardBtn.addEventListener('click', () => {
    if (status === 'playing') pauseGame();
    clearWelcomeBalloons();
    renderLeaderboard(difficulty);
    lbTabs.querySelectorAll('.lb-tab').forEach((t) => t.classList.toggle('active', t.dataset.diff === difficulty));
    leaderboardModal.classList.remove('hidden');
  });

  trophiesBtn.addEventListener('click', () => {
    if (status === 'playing') pauseGame();
    clearWelcomeBalloons();
    renderTrophiesModal();
    trophiesModal.classList.remove('hidden');
  });

  lbTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.lb-tab');
    if (!tab) return;
    lbTabs.querySelectorAll('.lb-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    renderLeaderboard(tab.dataset.diff);
  });

  document.querySelectorAll('.close-modal-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      settingsModal.classList.add('hidden');
      leaderboardModal.classList.add('hidden');
      trophiesModal.classList.add('hidden');
      if (status === 'idle') startWelcomeBalloons();
    });
  });

  // Settings Controls
  syncSettingsControls();

  sfxSlider.addEventListener('input', () => {
    profile.sfxVolume = Number(sfxSlider.value) / 100;
    sfxVal.textContent = `${sfxSlider.value}%`;
    saveProfile();
  });

  bgmToggle.addEventListener('change', () => {
    profile.bgmEnabled = bgmToggle.checked;
    saveProfile();
    if (!profile.bgmEnabled) stopBGM();
    else if (status === 'playing') startBGM();
  });

  endlessToggle.addEventListener('change', () => {
    profile.endlessMode = endlessToggle.checked;
    saveProfile();
    updateHUD();
  });

  voiceCheersToggle.addEventListener('change', () => {
    profile.voiceCheers = voiceCheersToggle.checked;
    saveProfile();
  });

  fullscreenBtn.addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked by browser policy; the game remains usable.
    }
  });

  document.addEventListener('fullscreenchange', () => {
    fullscreenBtn.textContent = document.fullscreenElement ? '⛶' : '⛶';
    fullscreenBtn.title = document.fullscreenElement ? 'Exit Fullscreen' : 'Fullscreen';
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && status === 'playing') pauseGame();
    else if (!document.hidden && status === 'idle') {
      ensureDailyMissions();
      renderDailyMissions();
    }
  });

  // Init
  applyTheme(profile.theme);
  updatePlayerAppearance();
  updateHUD();
  startWelcomeBalloons();

  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch((error) => {
        console.error('Service worker registration failed.', error);
      });
    });
  }
})();