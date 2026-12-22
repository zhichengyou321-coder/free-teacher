import * as THREE from '../vendor/three.module.min.js?v=1.8';
import {
  CLASSROOM_CASES,
  VERDICT_KEYS,
  VERDICT_META,
  ROLE_LABELS,
  SUBJECT_META,
  SUBJECT_KEYS,
  AMBIENT_CLASSROOM_QUIPS,
  BRAWL_STUDENT_TAUNTS,
  BRAWL_COLLEAGUE_TAUNTS,
  BRAWL_DINO_TAUNTS,
  COMBAT_TAUNTS
} from './cases.js?v=1.8';
import { audio } from './audio.js?v=1.8';
import {
  createCampusWorld,
  createCharacter,
  createFirstPersonRig,
  createTeacherAvatar,
  makeSlipperMesh,
  createContactBookMesh,
  createAoERing,
  createProjectileMesh,
  createRepentanceLetterProps,
  ParticleSystem
} from './scene.js?v=1.8';

// ===== Constants =====
const ACT1_DOOR_GOAL = 8; // KOs to burst open classroom doors to school gate
const ULT_KO_COST = 3;    // Every 3 KOs unlocks Teacher Ultimate!
const ACT1_TIME = 65;     // Seconds until 4:00 PM clock-out in Act 1
const ACT2_BONUS_TIME = 55;
const VERDICT_AUTO_NEXT = 7.0;
const ENEMY_AOE_RADIUS = 1.05; // Reduced by 50% (was 2.1) for crisp fair dodging!
const BOSS_AOE_RADIUS = 1.6;   // Reduced by 50% (was 3.2) for crisp fair dodging!
// Teacher attack cooldowns halved by 50% for ultra-snappy move+attack combat!
const SLAP_CD = 0.11;     // Was 0.22s
const THROW_CD = 0.275;   // Was 0.55s
const KICK_CD = 0.36;     // Was 0.72s
const SLAP_ANIM_DUR = 0.18;
const KICK_ANIM_DUR = 0.24;
const SCHOOL_NAME = '日光國民小學';
const CLASS_STORAGE_KEY = 'free_teacher_sunlight_class_v2';
const SENS_STORAGE_KEY = 'free_teacher_look_sens_v1';

function loadLookSensitivity() {
  try {
    const raw = parseFloat(localStorage.getItem(SENS_STORAGE_KEY) || '');
    if (!Number.isNaN(raw) && raw >= 0.5 && raw <= 2.0) return raw;
  } catch { /* ignore */ }
  return 1.0;
}

// 特色家族主題班名池（四季家族、小種子家族、晨光自然家族）
const RANDOM_CLASS_NAMES = [
  // 四季家族
  '春風', '夏陽', '秋楓', '冬陽', '暖風', '微雨',
  // 小種子家族
  '希望籽', '向陽籽', '夢想籽', '小幼苗', '蒲公英', '綠芽',
  // 晨光自然家族
  '晨光', '星辰', '彩虹', '雲朵', '向日葵', '小溪', '森林', '蝴蝶'
];

function generateRandomClassName(excludeName = '') {
  const pool = RANDOM_CLASS_NAMES.filter(n => n !== excludeName);
  const name = pool[Math.floor(Math.random() * pool.length)] || '春風';
  return { name, label: `${name}班` };
}

function normalizeClassName(raw) {
  const cleaned = String(raw || '').trim().replace(/班+$/u, '');
  if (!cleaned) return generateRandomClassName();
  return { name: cleaned, label: `${cleaned}班` };
}

function loadInitialClass() {
  try {
    const saved = localStorage.getItem(CLASS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.name) {
        return normalizeClassName(parsed.name);
      }
    }
  } catch { /* ignore storage errors */ }
  return generateRandomClassName();
}

// ===== DOM References =====
const $ = id => document.getElementById(id);
const dom = {
  canvas: $('game-canvas'),
  fxFlash: $('fx-flash'),
  fxSunset: $('fx-sunset'),
  fxUltVig: $('fx-ult-vignette'),
  fxStamp: $('fx-stamp'),
  speechLayer: $('speech-layer'),
  btnHelp: $('btn-help'),
  btnAudio: $('btn-audio'),
  btnClassSetup: $('btn-class-setup'),
  hudClassLabel: $('hud-class-label'),
  subjectFilter: $('subject-filter'),
  btnGateRush: $('btn-gate-rush'),
  complaintWrap: $('complaint-wrap'),
  complaintFill: $('complaint-fill'),
  complaintPct: $('complaint-pct'),
  deskCounter: $('desk-counter'),
  handledCount: $('handled-count'),
  brawlHeader: $('brawl-header'),
  koCount: $('ko-count'),
  brawlTimer: $('brawl-timer'),
  brawlProgress: $('brawl-progress'),
  brawlProgressLabel: $('brawl-progress-label'),
  brawlDots: $('brawl-dots'),
  bossHpWrap: $('boss-hp-wrap'),
  bossName: $('boss-name'),
  bossHpFill: $('boss-hp-fill'),
  brawlHint: $('brawl-hint'),
  actBadge: $('act-badge'),
  btnDossier: $('btn-dossier'),
  caseCard: $('case-card'),
  caseSubjectTag: $('case-subject-tag'),
  caseTag: $('case-tag'),
  caseSpeaker: $('case-speaker'),
  caseSituation: $('case-situation'),
  caseQuote: $('case-quote'),
  caseTeacherReply: $('case-teacher-reply'),
  btnGrill: $('btn-grill'),
  grillCount: $('grill-count'),
  btnDossierInline: $('btn-dossier-inline'),
  newsOverlay: $('news-overlay'),
  newsHeadline: $('news-headline'),
  newsSubquote: $('news-subquote'),
  newsMeta: $('news-meta'),
  newsChart: $('news-chart'),
  newsTimerFill: $('news-timer-fill'),
  btnNextCase: $('btn-next-case'),
  lungeBanner: $('lunge-banner'),
  actBanner: $('act-banner'),
  actBannerSub: $('act-banner-sub'),
  actBannerTitle: $('act-banner-title'),
  deskHud: $('desk-hud'),
  deskStatusPlaque: $('desk-status-plaque'),
  btnAdjourn: $('btn-adjourn'),
  verdictBtns: Array.from(document.querySelectorAll('.verdict-btn')),
  btnLeaveSeat: $('btn-leave-seat'),
  controlsLayer: $('controls-layer'),
  joystickZone: $('joystick-zone'),
  joystickBase: $('joystick-base'),
  joystickKnob: $('joystick-knob'),
  btnUlt: $('btn-ult'),
  btnUltLabel: $('btn-ult-label'),
  btnThrow: $('btn-throw'),
  btnThrowLabel: $('btn-throw-label'),
  btnKick: $('btn-kick'),
  btnDodge: $('btn-dodge'),
  btnSlap: $('btn-slap'),
  hintDeskItems: Array.from(document.querySelectorAll('.hint-desk')),
  hintBrawlItems: Array.from(document.querySelectorAll('.hint-brawl')),
  startOverlay: $('start-overlay'),
  startClassPreview: $('start-class-preview'),
  startInputClass: $('start-input-class'),
  quickClassChips: Array.from(document.querySelectorAll('.quick-class-chip')),
  btnStartRandom: $('btn-start-random'),
  btnStartGame: $('btn-start-game'),
  dossierModal: $('dossier-modal'),
  btnCloseDossier: $('btn-close-dossier'),
  classModal: $('class-modal'),
  classPreview: $('class-preview'),
  inputClass: $('input-class'),
  btnRandomClass: $('btn-random-class'),
  btnApplyClass: $('btn-apply-class'),
  btnCloseClass: $('btn-close-class'),
  helpModal: $('help-modal'),
  btnCloseHelp: $('btn-close-help'),
  sliderSfx: $('slider-sfx'),
  sliderBgm: $('slider-bgm'),
  sliderSens: $('slider-sens'),
  sensVal: $('sens-val'),
  resultModal: $('result-modal'),
  btnShare: $('btn-share'),
  btnRestart: $('btn-restart'),
  resultSnapshot: $('result-snapshot'),
  resultNewsStrip: $('result-news-strip'),
  resultStrictLabel: $('result-strict-label'),
  resultStrictPin: $('result-strict-pin'),
  resultBannerTag: $('result-banner-tag'),
  resultTitle: $('result-title'),
  resultSubtitle: $('result-subtitle'),
  resHandled: $('res-handled'),
  resKo: $('res-ko'),
  resultBreakdown: $('result-breakdown'),
  resultGoodRate: $('result-good-rate'),
  resultSchoolFoot: $('result-school-foot'),
  toast: $('toast')
};

// ===== Three.js Setup (Mobile-Safe Progressive WebGL Fallback) =====
const isMobileViewport = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || window.innerWidth <= 768;

function createSafeRenderer(canvas) {
  const attempts = [
    { canvas, antialias: !isMobileViewport, preserveDrawingBuffer: true, powerPreference: 'high-performance' },
    { canvas, antialias: false, preserveDrawingBuffer: true },
    { canvas, antialias: false, preserveDrawingBuffer: false }
  ];
  for (const opts of attempts) {
    try {
      return new THREE.WebGLRenderer(opts);
    } catch { /* try lighter WebGL context on mobile WebViews */ }
  }
  throw new Error('WebGL unavailable');
}

const renderer = createSafeRenderer(dom.canvas);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = !isMobileViewport;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 110);
scene.add(camera);

const world = createCampusWorld(scene);
const fpRig = createFirstPersonRig(camera);
const teacherAvatar = createTeacherAvatar();
scene.add(teacherAvatar.group);
const particles = new ParticleSystem(scene);

// Teacher Ultimate Orbiting Green Contact Books (綠色聯絡簿風暴 — world-space around teacher!)
const ultOrbitGroup = new THREE.Group();
ultOrbitGroup.visible = false;
scene.add(ultOrbitGroup);
const ultBooks = [];
for (let i = 0; i < 5; i++) {
  const book = createContactBookMesh(1.42);
  const a = (i / 5) * Math.PI * 2;
  book.position.set(Math.cos(a) * 2.45, 1.18, Math.sin(a) * 2.45);
  book.rotation.set(0.24, -a + Math.PI / 2, 0.14);
  ultOrbitGroup.add(book);
  ultBooks.push(book);
}

// Boomerang Slipper (world-space active projectile)
const boomerang = {
  active: false,
  returning: false,
  mesh: makeSlipperMesh(1.45, false),
  goldMesh: makeSlipperMesh(1.9, true),
  pos: new THREE.Vector3(),
  vel: new THREE.Vector3(),
  travelTime: 0,
  hitSet: new Set()
};
boomerang.mesh.visible = false;
boomerang.goldMesh.visible = false;
scene.add(boomerang.mesh, boomerang.goldMesh);

// ===== Game State =====
const initialClass = loadInitialClass();
const state = {
  phase: 'START', // 'START' | 'DESK' | 'VERDICT' | 'LUNGE' | 'BRAWL_ACT1' | 'BRAWL_ACT2' | 'CUTSCENE' | 'RESULT'
  act: 1,
  className: initialClass.name,
  classLabel: initialClass.label,
  subjectFilter: 'all',
  caseQueue: [],
  caseIdx: 0,
  currentCase: null,
  grillStep: 0,
  handled: 0,
  goodJudgments: 0,
  severitySum: 0,
  complaint: 0,
  lastHeadline: '',
  lastQuote: '',
  verdictTimer: 0,
  verdictScene: null,
  newsDelayTimer: 0,
  verdictDoorTarget: 0,
  lungeTimer: 0,
  lungeActor: null,

  // Player 3D movement & camera (Desk = 1st-person; Brawl = 3rd-person orbit + playable 3D teacher!)
  playerPos: new THREE.Vector3(0, 0, -4.45),
  playerVel: new THREE.Vector3(),
  playerFacingYaw: 0,
  walkCycle: 0,
  yaw: 0,       // 0 = looking along +Z (toward students & doors!)
  pitch: -0.07,
  targetYaw: 0,
  targetPitch: -0.07,
  lookVelYaw: 0,
  lookSensitivity: loadLookSensitivity(),
  camCurrentDist: isMobileViewport ? 4.4 : 4.05,
  vaultY: 0,
  vaultVelY: 0,
  shakeTime: 0,
  shakeAmp: 0,

  // Combat & Skills (All 3 unlocked immediately, Ult unlocks every 3 KOs! No grapple lock!)
  combo: 0,
  comboResetTimer: 0,
  slapAnim: 0,
  slapCd: 0,
  kickAnim: 0,
  kickCd: 0,
  throwCd: 0,
  dodgeTimer: 0,
  dodgeCd: 0,
  dodgeDir: new THREE.Vector3(),

  ultCharge: 0,
  ultActiveTimer: 0,
  ultHitTick: 0,

  // Brawl Progress & Timer (Teacher NEVER loses -> Timeout triggers 4:00 PM Clock-Out!)
  brawlTimer: ACT1_TIME,
  brawlElapsed: 0,
  act1KOs: 0,
  doorOpen: false,
  doorAngle: 0,
  wave2BossSpawned: false,
  bossActor: null,
  endingType: 'adjourn', // 'adjourn' | 'clock_out' | 'victory'

  stats: {
    koTotal: 0,
    angel: 0,
    naughty: 0,
    bad_student: 0,
    colleague: 0,
    dino_parent: 0,
    throwKOs: 0,
    pondDrops: 0,
    ultKOs: 0
  },

  // Dynamic Entities
  culpritActor: null,
  npcs: [],        // { id, char, pos, vel, homePos, category, name, hp, maxHp, state, knockedTimer, hasShield, shieldUp, shieldTimer, aiTimer, aoe, isBoss, inPond, attackState }
  projectiles: [], // Enemy flying 1999 flyers / handbags that can be batted back!
  bubbles: []      // { el, worldPos, life, maxLife, followActor }
};

// ===== Input State =====
const keys = {};
const joy = { active: false, dx: 0, dy: 0, pointerId: null };
const lookDrag = { active: false, lastX: 0, lastY: 0, startX: 0, startY: 0, lastTime: 0, pointerType: 'mouse', moved: false, pointerId: null };
const slapHold = { active: false, pointerId: null };
const raycaster = new THREE.Raycaster();

function isBrawlPhase() {
  return state.phase === 'BRAWL_ACT1' || state.phase === 'BRAWL_ACT2';
}

function wrapAngleDelta(delta) {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function snapLook(yaw = 0, pitch = -0.07) {
  state.yaw = yaw;
  state.pitch = pitch;
  state.targetYaw = yaw;
  state.targetPitch = pitch;
  state.lookVelYaw = 0;
}

// Shuffle-bag dialogue picker so classroom taunts (60+) & hit apologies (26+) NEVER repeat back-to-back!
const dialogueDecks = new Map();
function pickUniqueLine(deckKey, pool) {
  if (!pool || pool.length === 0) return '';
  let deck = dialogueDecks.get(deckKey);
  if (!deck || deck.length === 0) {
    deck = shuffle(pool);
    dialogueDecks.set(deckKey, deck);
  }
  return deck.pop();
}

let lastTauntBubbleTime = 0;

// ===== Utility Helpers =====
function randChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function triggerFlash(cls) {
  dom.fxFlash.className = '';
  void dom.fxFlash.offsetWidth;
  dom.fxFlash.classList.add(cls);
  setTimeout(() => dom.fxFlash.classList.remove(cls), 170);
}

let stampTimer = null;
function showStamp(text, theme = 'crimson', duration = 1200) {
  dom.fxStamp.textContent = text;
  dom.fxStamp.className = `show ${theme}`;
  clearTimeout(stampTimer);
  stampTimer = setTimeout(() => {
    dom.fxStamp.className = '';
  }, duration);
}

let bannerTimer = null;
function showActBanner(sub, title, duration = 2300) {
  dom.fxStamp.className = '';
  clearTimeout(stampTimer);
  dom.actBannerSub.textContent = sub;
  dom.actBannerTitle.textContent = title;
  dom.actBanner.classList.remove('hidden');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => {
    dom.actBanner.classList.add('hidden');
  }, duration);
}

let toastTimer = null;
function showToast(msg) {
  dom.toast.textContent = msg;
  dom.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.add('hidden'), 2400);
}

function addShake(amp = 0.08, time = 0.16) {
  state.shakeAmp = Math.max(state.shakeAmp, amp);
  state.shakeTime = Math.max(state.shakeTime, time);
}

// ===== 3D-Projected Comic Speech Bubbles =====
function spawnBubble(text, worldPos, variant = '', life = 2.6, followActor = null) {
  if (state.bubbles.length > 10) {
    const old = state.bubbles.shift();
    old.el.remove();
  }
  const el = document.createElement('div');
  el.className = `speech-bubble ${variant}`;
  el.textContent = text;
  dom.speechLayer.appendChild(el);
  state.bubbles.push({
    el,
    worldPos: worldPos.clone(),
    life,
    maxLife: life,
    followActor
  });
}

function clearBubbles() {
  state.bubbles.forEach(b => b.el.remove());
  state.bubbles = [];
}

function updateBubbles(dt) {
  const proj = new THREE.Vector3();
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = state.bubbles.length - 1; i >= 0; i--) {
    const b = state.bubbles[i];
    b.life -= dt;
    if (b.life <= 0) {
      b.el.remove();
      state.bubbles.splice(i, 1);
      continue;
    }
    if (b.followActor) {
      b.worldPos.copy(b.followActor.pos);
      if (b.followActor.char.bodyGroup.rotation.x < -1.0) {
        // Lying flat on back (e.g. Slap KO): float bubble cleanly above fallen head & spinning stars!
        b.worldPos.z += 1.1;
        b.worldPos.y += 1.48;
      } else {
        b.worldPos.y += b.followActor.char.height + 0.25;
      }
    }
    proj.copy(b.worldPos).project(camera);
    if (proj.z > 1) {
      b.el.style.display = 'none';
      continue;
    }
    b.el.style.display = 'block';
    const x = (proj.x * 0.5 + 0.5) * w;
    const y = (-proj.y * 0.5 + 0.5) * h;
    const halfW = Math.max(70, (b.el.offsetWidth || 140) / 2);
    b.el.style.left = `${Math.max(halfW + 14, Math.min(w - halfW - 14, x))}px`;
    b.el.style.top = `${Math.max(108, Math.min(h - 115, y))}px`;
    b.el.style.opacity = b.life < 0.4 ? String(b.life / 0.4) : '1';
  }
}

// ===== NPC & Classroom Population =====
const CLASSMATE_STYLES = [
  { shirt: '#fef08a', pants: '#1e3a8a', hair: '#1c1917', hat: '#facc15', category: 'naughty' },
  { shirt: '#bfdbfe', pants: '#1e293b', hair: '#2c1e12', pigtails: true, category: 'naughty' },
  { shirt: '#bbf7d0', pants: '#334155', hair: '#1e1b18', category: 'naughty' },
  { shirt: '#fecaca', pants: '#1f2937', hair: '#451a03', spiky: true, category: 'bad_student' },
  { shirt: '#e9d5ff', pants: '#1e293b', hair: '#292524', pigtails: true, category: 'naughty' },
  { shirt: '#fed7aa', pants: '#1e3a8a', hair: '#18181b', category: 'naughty' }
];

function clearAllNpcs() {
  state.npcs.forEach(n => {
    scene.remove(n.char.group);
    if (n.aoe) scene.remove(n.aoe.group);
  });
  state.npcs = [];
  if (state.culpritActor) {
    scene.remove(state.culpritActor.char.group);
    state.culpritActor = null;
  }
  state.projectiles.forEach(p => scene.remove(p.mesh));
  state.projectiles = [];
  state.bossActor = null;
}

function addNpc(cfg, pos, rotY = Math.PI) {
  const char = createCharacter(cfg);
  char.group.position.copy(pos);
  char.group.rotation.y = rotY;
  scene.add(char.group);

  const actor = {
    id: Math.random().toString(36).slice(2),
    char,
    pos: pos.clone(),
    vel: new THREE.Vector3(),
    homePos: pos.clone(),
    rotY,
    category: cfg.category || 'naughty',
    name: cfg.name || '同學',
    hp: cfg.hp || 1,
    maxHp: cfg.hp || 1,
    state: cfg.seated ? 'seated' : 'active', // 'seated' | 'active' | 'knocked' | 'windup' | 'charging' | 'stunned' | 'frozen'
    knockedTimer: 0,
    spinRate: 0,
    hasShield: !!cfg.hasShield,
    shieldUp: !!cfg.hasShield,
    shieldTimer: 2.2 + Math.random() * 1.6,
    aiTimer: 1.0 + Math.random() * 1.5,
    aoe: null,
    aoeTarget: new THREE.Vector3(),
    isBoss: !!cfg.isBoss,
    inPond: false,
    seated: !!cfg.seated,
    phaseOffset: Math.random() * Math.PI * 2
  };
  if (actor.hasShield) {
    char.setShield(true);
  }
  state.npcs.push(actor);
  return actor;
}

function populateClassroom() {
  clearAllNpcs();
  const seats = [
    [-4.8, 0.85], [-2.75, 0.85], [2.75, 0.85], [4.8, 0.85],
    [-4.8, 2.8], [-2.75, 2.8], [2.75, 2.8], [4.8, 2.8],
    [-4.8, 4.75], [-2.75, 4.75], [2.75, 4.75], [4.8, 4.75]
  ];
  seats.forEach(([sx, sz], i) => {
    const st = CLASSMATE_STYLES[i % CLASSMATE_STYLES.length];
    addNpc({
      ...st,
      scale: 0.78 + (i % 3) * 0.03,
      name: `${state.classLabel}同學${i + 1}`,
      seated: true,
      hp: 1
    }, new THREE.Vector3(sx, 0, sz), Math.PI);
  });

  // Add 1 clueless colleague peeking near back-left and 1 dinosaur parent peeking by back-right window!
  addNpc({
    shirt: '#0d9488', pants: '#1f2937', hair: '#27272a', glasses: true, lanyard: true,
    scale: 1.0, category: 'colleague', name: '探頭的白目同事', hp: 2
  }, new THREE.Vector3(-5.6, 0, 5.5), Math.PI * 0.85);

  addNpc({
    shirt: '#be185d', pants: '#111827', hair: '#4a1d1f', curlyHair: true, sunglasses: true, bag: true,
    scale: 1.02, category: 'dino_parent', name: '偷看的恐龍家長', hp: 2
  }, new THREE.Vector3(5.6, 0, 5.5), -Math.PI * 0.85);
}

// ===== Dynamic Class Management =====

function formatRoleDetail(rawRole) {
  return String(rawRole || '').replace(/\{CLASS\}/g, state.classLabel);
}

function renderSpeakerHeader(c) {
  const formattedRole = formatRoleDetail(c.roleDetail);
  dom.caseSpeaker.innerHTML = '';
  const nameEl = document.createElement('strong');
  nameEl.className = 'speaker-name';
  nameEl.textContent = c.name;
  const metaEl = document.createElement('span');
  metaEl.className = 'speaker-meta';
  metaEl.textContent = formattedRole;
  dom.caseSpeaker.append(nameEl, metaEl);
  return formattedRole;
}

function applyClassName(clsObj, persist = true) {
  state.className = clsObj.name;
  state.classLabel = clsObj.label;
  if (persist) {
    try {
      localStorage.setItem(CLASS_STORAGE_KEY, JSON.stringify({ name: clsObj.name }));
    } catch { /* ignore */ }
  }

  dom.hudClassLabel.textContent = state.classLabel;
  dom.resultSchoolFoot.textContent = `${SCHOOL_NAME}・${state.classLabel}導師室`;
  if (state.phase === 'DESK' || state.phase === 'START') {
    dom.actBadge.textContent = `第一幕・${state.classLabel}`;
    dom.deskStatusPlaque.textContent = `${state.classLabel}・秩序保衛戰`;
  } else if (state.phase === 'BRAWL_ACT1') {
    dom.actBadge.textContent = `第一幕・${state.classLabel}大亂鬥`;
  }

  const subMeta = state.currentCase ? SUBJECT_META[state.currentCase.subject] : SUBJECT_META.science;
  world.updateClassVisuals(state.classLabel, subMeta ? subMeta.label : '自然科', subMeta ? subMeta.boardNote : undefined);

  if (state.currentCase) {
    const formattedRole = renderSpeakerHeader(state.currentCase);
    $('dossier-role').textContent = `${formattedRole}・${subMeta ? subMeta.label : ''}`;
  }
}

// ===== Desk Judging Loop =====

function buildCaseQueue() {
  if (state.subjectFilter !== 'all') {
    const filtered = CLASSROOM_CASES.filter(c => c.subject === state.subjectFilter);
    state.caseQueue = shuffle(filtered.length > 0 ? filtered : CLASSROOM_CASES);
    state.caseIdx = 0;
    return;
  }
  // Interleave all 7 subjects round-robin (shuffled within each subject) so players experience all 7 themes quickly!
  const buckets = shuffle(SUBJECT_KEYS).map(sk => shuffle(CLASSROOM_CASES.filter(c => c.subject === sk)));
  const interleaved = [];
  let added = true;
  while (added) {
    added = false;
    for (const b of buckets) {
      if (b.length > 0) {
        interleaved.push(b.pop());
        added = true;
      }
    }
  }
  state.caseQueue = interleaved;
  state.caseIdx = 0;
}

function loadCurrentCase() {
  if (state.caseIdx >= state.caseQueue.length) {
    buildCaseQueue();
  }
  const c = state.caseQueue[state.caseIdx];
  state.currentCase = c;
  state.grillStep = 0;
  // Gently recenter view toward the next student standing at the podium
  state.targetYaw = 0;
  state.targetPitch = -0.07;
  state.lookVelYaw = 0;

  // Remove old culprit actor
  if (state.culpritActor) {
    scene.remove(state.culpritActor.char.group);
    const idx = state.npcs.indexOf(state.culpritActor);
    if (idx !== -1) state.npcs.splice(idx, 1);
    state.culpritActor = null;
  }

  // Spawn culprit standing right in front of the teacher's podium!
  const culprit = addNpc({
    ...c.appearance,
    category: c.category,
    name: c.name,
    hp: c.category === 'dino_parent' || c.category === 'colleague' ? 2 : 1
  }, new THREE.Vector3(0, 0, -1.55), Math.PI);
  culprit.char.setMood(c.category === 'angel' ? 'normal' : 'smug');
  state.culpritActor = culprit;

  const subMeta = SUBJECT_META[c.subject] || SUBJECT_META.science;
  const formattedRole = formatRoleDetail(c.roleDetail);

  // Sync 3D chalkboard & door sign to current class and subject!
  world.updateClassVisuals(state.classLabel, subMeta.label, subMeta.boardNote);

  // Populate UI
  dom.caseSubjectTag.textContent = subMeta.label;
  dom.caseSubjectTag.style.background = subMeta.color;
  dom.caseTag.textContent = ROLE_LABELS[c.category] || '突發角色';
  dom.caseTag.className = `role-tag ${c.category}`;
  renderSpeakerHeader(c);
  dom.caseSituation.textContent = c.situation;
  dom.caseQuote.textContent = c.openingLine;
  dom.caseTeacherReply.classList.add('hidden');
  dom.caseTeacherReply.textContent = '';

  const totalBanter = c.banter.length;
  dom.grillCount.textContent = `(0/${totalBanter})`;
  dom.btnGrill.disabled = false;

  dom.deskStatusPlaque.textContent = `${state.classLabel}・${subMeta.label}`;
  dom.verdictBtns.forEach(b => { b.disabled = false; b.classList.remove('pressed'); });

  // Fill Dossier modal content
  $('dossier-surname').textContent = c.surname;
  $('dossier-name').textContent = c.name;
  $('dossier-role').textContent = `${formattedRole}・${subMeta.label}`;
  $('dossier-crime').textContent = c.dossier.crime;
  $('dossier-details').textContent = c.dossier.details;
  $('dossier-damage').textContent = c.dossier.damage;
  $('dossier-priors').textContent = c.dossier.priors;
  $('dossier-attitude').textContent = c.dossier.attitude;
  $('dossier-witness').textContent = c.dossier.witness;
  $('dossier-precedent').textContent = c.dossier.precedent;

  dom.caseCard.classList.remove('hidden');
  dom.newsOverlay.classList.add('hidden');

  // Ambient classmate chatter bubble occasionally
  const seatedPeers = state.npcs.filter(n => n.seated);
  if (seatedPeers.length > 0 && state.handled > 0) {
    const peer = randChoice(seatedPeers);
    spawnBubble(randChoice(AMBIENT_CLASSROOM_QUIPS), peer.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), '', 2.4);
  }
}

function handleGrillBanter() {
  if (state.phase !== 'DESK' || !state.currentCase) return;
  audio.ensureContext();
  const c = state.currentCase;
  if (state.grillStep >= c.banter.length) return;

  const beat = c.banter[state.grillStep];
  state.grillStep++;
  audio.playGrillPop();

  dom.caseTeacherReply.textContent = `老師：${beat.teacher}`;
  dom.caseTeacherReply.classList.remove('hidden');
  dom.caseQuote.textContent = beat.npc;
  dom.grillCount.textContent = `(${state.grillStep}/${c.banter.length})`;
  if (state.grillStep >= c.banter.length) {
    dom.btnGrill.disabled = true;
  }

  // Culprit reacts animatedly + classmates chime in!
  if (state.culpritActor) {
    const isAngel = c.category === 'angel';
    state.culpritActor.char.setMood(isAngel ? 'normal' : (state.grillStep >= c.banter.length ? 'angry' : 'smug'));
    state.culpritActor.vel.y = 2.6;
    spawnBubble(beat.npc.slice(0, 16) + (beat.npc.length > 16 ? '…' : ''), state.culpritActor.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), isAngel ? 'cheer' : 'angry', 2.2, state.culpritActor);
  }
  const peer = randChoice(state.npcs.filter(n => n.seated));
  if (peer) {
    const peerPool = c.category === 'angel'
      ? ['根本人間小天使！', '老師快讓他自由下課！', '這孩子太暖了吧！']
      : ['喔喔喔嗆起來了！', '他居然敢這樣回老師！', '完蛋了要吃粉紅拖鞋了！'];
    spawnBubble(randChoice(peerPool), peer.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), c.category === 'angel' ? 'cheer' : '', 2.0);
  }
}

function cleanupVerdictScene(enteringBrawl = false) {
  document.body.classList.remove('in-verdict');
  const vs = state.verdictScene;
  if (!vs) return;

  if (vs.repentProps) {
    scene.remove(vs.repentProps.paperMesh);
    scene.remove(vs.repentProps.pencilGroup);
    vs.repentProps.dispose();
  }

  if (vs.cheerPeers && vs.cheerPeers.length > 0) {
    vs.cheerPeers.forEach(p => {
      p.char.parts.leftArm.rotation.set(0, 0, 0);
      p.char.parts.rightArm.rotation.set(0, 0, 0);
      p.char.setMood('normal');
    });
  }

  if (vs.escorts && vs.escorts.length > 0) {
    vs.escorts.forEach(esc => {
      esc.char.bodyGroup.position.y = 0;
      esc.char.bodyGroup.rotation.set(0, 0, 0);
      esc.char.parts.leftArm.rotation.set(0, 0, 0);
      esc.char.parts.rightArm.rotation.set(0, 0, 0);
      esc.char.parts.leftLeg.rotation.set(0, 0, 0);
      esc.char.parts.rightLeg.rotation.set(0, 0, 0);
      esc.char.parts.headGroup.rotation.set(0, 0, 0);
      if (!enteringBrawl) {
        esc.seated = true;
        esc.state = 'seated';
        esc.pos.copy(esc.homePos);
        esc.vel.set(0, 0, 0);
        esc.char.group.position.copy(esc.homePos);
        esc.char.group.rotation.y = Math.PI;
        esc.char.setMood('normal');
      } else {
        esc.seated = false;
        esc.state = 'active';
        esc.pos.x = Math.max(-5.8, Math.min(5.8, esc.pos.x));
        esc.pos.z = Math.max(-4.5, Math.min(5.6, esc.pos.z));
        esc.char.group.position.copy(esc.pos);
      }
    });
  }

  if (vs.actor) {
    vs.actor.char.bodyGroup.position.y = 0;
    vs.actor.char.bodyGroup.rotation.set(0, 0, 0);
    vs.actor.char.parts.leftArm.rotation.set(0, 0, 0);
    vs.actor.char.parts.rightArm.rotation.set(0, 0, 0);
    vs.actor.char.parts.leftLeg.rotation.set(0, 0, 0);
    vs.actor.char.parts.rightLeg.rotation.set(0, 0, 0);
    vs.actor.char.parts.headGroup.rotation.set(0, 0, 0);
    vs.actor.char.setDizzyStars(false);
  }

  fpRig.rightArm.position.set(0.45, -0.35, -0.58);
  fpRig.rightArm.rotation.set(0, 0, 0);
  fpRig.kickLeg.visible = false;

  state.verdictScene = null;
  state.newsDelayTimer = 0;
  if (!state.doorOpen) {
    state.verdictDoorTarget = 0;
  }
}

function updateVerdictScene(dt, elapsed) {
  const vs = state.verdictScene;
  if (!vs || !vs.actor) return;

  vs.t += dt;
  const t = vs.t;
  const actor = vs.actor;
  const isWide = window.innerWidth > 680;

  if (vs.type === 'free') {
    // 自由下課：學生自行開心後退 → 舉雙手歡呼「老師萬歲！」→ 律動開心跳舞（完全不遮擋！）
    const targetX = isWide ? 0.55 : 0.0;
    const targetZ = 0.35;

    if (t < 0.85) {
      // Phase 1: Cheerful self-walk / skip backward on their own (NO physics shove!)
      const u = t / 0.85;
      const ease = 1 - Math.pow(1 - u, 2);
      actor.pos.set(
        vs.startPos.x + (targetX - vs.startPos.x) * ease,
        Math.abs(Math.sin(t * 16)) * 0.11,
        vs.startPos.z + (targetZ - vs.startPos.z) * ease
      );
      actor.char.group.position.copy(actor.pos);
      actor.char.group.rotation.y = Math.PI + Math.sin(t * 12) * 0.2;
      actor.char.bodyGroup.position.y = 0;
      actor.char.bodyGroup.rotation.set(0, 0, Math.sin(t * 14) * 0.08);
      const stride = Math.sin(t * 18) * 0.62;
      actor.char.parts.leftLeg.rotation.x = stride;
      actor.char.parts.rightLeg.rotation.x = -stride;
      actor.char.parts.leftArm.rotation.set(-0.9 - stride * 0.55, 0, -0.25);
      actor.char.parts.rightArm.rotation.set(-0.9 + stride * 0.55, 0, 0.25);
    } else {
      // Phase 2: Cheer "老師萬歲！" and dance happily!
      const danceT = t - 0.85;
      if (!vs.cheered) {
        vs.cheered = true;
        audio.playFreeCheer();
        particles.burstStars(new THREE.Vector3(targetX, 1.55, targetZ), 16, 0xfacc15);
        particles.burstStars(new THREE.Vector3(targetX, 1.2, targetZ), 12, 0x4ade80);
        spawnBubble('老師萬歲！！太棒啦！！', new THREE.Vector3(targetX, 2.0, targetZ), 'cheer', 4.8, actor);
        if (vs.cheerPeers) {
          vs.cheerPeers.forEach(p => {
            p.char.setMood('happy');
            p.char.parts.leftArm.rotation.set(-2.5, 0, -0.25);
            p.char.parts.rightArm.rotation.set(-2.5, 0, 0.25);
          });
        }
      }

      // Groovy rhythmic joy dance!
      const hop = Math.abs(Math.sin(danceT * 7.2)) * 0.26;
      const sway = Math.sin(danceT * 3.6);
      const wave = Math.sin(danceT * 7.2);
      actor.pos.set(targetX + sway * 0.24, hop, targetZ);
      actor.char.group.position.copy(actor.pos);
      actor.char.group.rotation.y = Math.PI + sway * 0.42;
      actor.char.bodyGroup.position.y = 0;
      actor.char.bodyGroup.rotation.set(0, 0, wave * 0.16);
      actor.char.parts.headGroup.rotation.set(-0.08 + Math.sin(danceT * 14.4) * 0.08, sway * 0.18, wave * 0.12);

      // Both arms thrown high waving joyfully!
      actor.char.parts.leftArm.rotation.set(-2.65 + Math.sin(danceT * 14.4) * 0.32, 0, -0.35 - wave * 0.3);
      actor.char.parts.rightArm.rotation.set(-2.65 - Math.sin(danceT * 14.4) * 0.32, 0, 0.35 - wave * 0.3);

      // Alternating happy dance steps / kicks
      actor.char.parts.leftLeg.rotation.x = wave * 0.52;
      actor.char.parts.rightLeg.rotation.x = -wave * 0.52;

      // Occasional festive confetti sparkles while dancing
      if (t - vs.lastSparkle > 0.95) {
        vs.lastSparkle = t;
        particles.burstStars(new THREE.Vector3(actor.pos.x, 1.65, actor.pos.z), 6, 0x4ade80);
      }

      // Seated classmates wave arms cheering!
      if (vs.cheerPeers) {
        vs.cheerPeers.forEach((p, idx) => {
          const wv = Math.sin(danceT * 9 + idx * 1.4) * 0.3;
          p.char.parts.leftArm.rotation.set(-2.5 + wv, 0, -0.25);
          p.char.parts.rightArm.rotation.set(-2.5 - wv, 0, 0.25);
        });
      }
    }

    // Frame full dancing student cleanly in LEFT-CENTER on desktop (clear of right news card) / CENTER-LOWER on mobile!
    const camBlend = Math.min(1, t / 0.55);
    const camPos = new THREE.Vector3(0, 1.62, -4.45).lerp(new THREE.Vector3(0, 1.48, -3.55), camBlend);
    const lookTarget = new THREE.Vector3(isWide ? -0.45 : 0.0, isWide ? 1.02 : 1.24, targetZ);
    camera.position.copy(camPos);
    camera.lookAt(lookTarget);
    fpRig.root.visible = false;
    return;
  }

  if (vs.type === 'slap') {
    // 搧耳光：近距離打臉旋轉 → 直接在講桌附近倒地 → 頭上冒大顆發光金星旋轉！
    const targetX = isWide ? 0.52 : 0.02;
    const targetZ = -0.58;

    // Show quick first-person slap swing during impact (t < 0.30s), then hide cleanly
    if (t < 0.3) {
      const p = t / 0.3;
      const swing = Math.sin(p * Math.PI);
      fpRig.root.visible = true;
      fpRig.kickLeg.visible = false;
      fpRig.rightArm.position.set(0.45 - swing * 0.58, -0.35 + swing * 0.18, -0.58 - swing * 0.3);
      fpRig.rightArm.rotation.set(-swing * 1.15, swing * 0.95, swing * 0.72);
    } else {
      fpRig.root.visible = false;
    }

    if (t < 0.34) {
      // Phase 1: Crisp slap recoil & spin right nearby!
      const u = t / 0.34;
      const ease = 1 - Math.pow(1 - u, 2);
      actor.pos.set(
        vs.startPos.x + (targetX - vs.startPos.x) * ease,
        Math.sin(u * Math.PI) * 0.36,
        vs.startPos.z + (targetZ - vs.startPos.z) * ease
      );
      actor.char.group.position.copy(actor.pos);
      actor.char.group.rotation.y = Math.PI + u * Math.PI * 2.0;
      actor.char.bodyGroup.rotation.set(-u * 0.45, 0, Math.sin(u * Math.PI) * 0.25);
      actor.char.parts.leftArm.rotation.set(-0.9, 0, -1.1);
      actor.char.parts.rightArm.rotation.set(-0.9, 0, 1.1);
    } else if (t < 0.64) {
      // Phase 2: Dramatic cartoon collapse flat onto nearby classroom floor (face up!)
      const u = (t - 0.34) / 0.3;
      const ease = u * u;
      actor.pos.set(targetX, 0.2 * ease, targetZ);
      actor.char.group.position.copy(actor.pos);
      actor.char.group.rotation.y = Math.PI;
      actor.char.bodyGroup.position.y = 0;
      actor.char.bodyGroup.rotation.set(-0.45 - (Math.PI / 2 - 0.45) * ease, 0, 0);
      actor.char.parts.leftArm.rotation.set(-0.4, 0, -1.25 * ease);
      actor.char.parts.rightArm.rotation.set(-0.4, 0, 1.25 * ease);
      actor.char.parts.leftLeg.rotation.x = -0.35 * (1 - ease);
      actor.char.parts.rightLeg.rotation.x = 0.25 * (1 - ease);
    } else {
      // Phase 3: Knocked out flat on nearby floor with GIANT bright spinning golden stars above head!
      if (!vs.landed) {
        vs.landed = true;
        audio.playDeskSlam();
        addShake(0.08, 0.15);
        actor.char.setMood('dizzy');
        // Head lies at local (0, 0.2, -1.48) in root space -> place upright stars cleanly right above head!
        actor.char.setDizzyStars(true, 0, 0.92, -1.38, 1.38);
        particles.burstStars(new THREE.Vector3(targetX, 0.65, targetZ + 1.15), 16, 0xfacc15);
        spawnBubble('哇啊…頭上好多星星在轉圈圈…', new THREE.Vector3(targetX, 1.35, targetZ + 1.15), 'angry', 4.6, actor);
      }

      actor.pos.set(targetX, 0.2, targetZ);
      actor.char.group.position.copy(actor.pos);
      actor.char.group.rotation.y = Math.PI;
      actor.char.bodyGroup.position.y = 0;
      actor.char.bodyGroup.rotation.set(-Math.PI / 2, 0, 0);
      // Comical dizzy twitching while knocked out on the floor
      const twitch = Math.sin(t * 8.5);
      actor.char.parts.leftArm.rotation.set(-0.15, 0, -1.18 + twitch * 0.12);
      actor.char.parts.rightArm.rotation.set(-0.15, 0, 1.18 - twitch * 0.12);
      actor.char.parts.leftLeg.rotation.set(0.08 + twitch * 0.08, 0, -0.14);
      actor.char.parts.rightLeg.rotation.set(0.08 - twitch * 0.08, 0, 0.14);
      actor.char.parts.headGroup.rotation.y = Math.sin(t * 5.2) * 0.18;

      // Bob upright golden stars noticeably right above the fallen head + periodic star sparkles!
      actor.char.parts.starsGroup.position.y = 0.92 + Math.sin(t * 5.5) * 0.06;
      if (t - vs.lastSparkle > 0.72) {
        vs.lastSparkle = t;
        particles.burstStars(new THREE.Vector3(targetX, 0.85, targetZ + 1.15), 5, 0xfde047);
      }
    }

    // Elevated angled view from podium looking clearly down at the nearby fallen student & spinning golden stars!
    const camBlend = Math.min(1, Math.max(0, (t - 0.12) / 0.55));
    const camPos = new THREE.Vector3(0, 1.62, -4.45).lerp(new THREE.Vector3(isWide ? 0.35 : 0.12, 2.08, -2.65), camBlend);
    const lookTarget = new THREE.Vector3(0, 1.0, -1.2).lerp(
      new THREE.Vector3(isWide ? -0.28 : 0.02, isWide ? 0.44 : 0.94, 0.18),
      camBlend
    );
    camera.position.copy(camPos);
    camera.lookAt(lookTarget);
    return;
  }

  if (vs.type === 'erase') {
    // 罰跪寫悔過書（3/4 側面低視角，清楚看見跪姿、哭臉、攤開「悔過書」稿紙與拿鉛筆狂寫！）
    actor.pos.set(-0.24, 0, -1.65);
    actor.char.group.position.copy(actor.pos);
    actor.char.group.rotation.y = Math.PI - 0.65;

    // Kneeling pose on the terrazzo floor, leaning forward over repentance letter clipboard
    actor.char.bodyGroup.position.y = -0.4;
    actor.char.bodyGroup.rotation.x = 0.48;
    actor.char.parts.leftLeg.rotation.x = 1.55;
    actor.char.parts.rightLeg.rotation.x = 1.55;
    actor.char.parts.headGroup.rotation.x = 0.24 + Math.sin(t * 9) * 0.04;

    // Left hand steadies clipboard; right hand furiously writes lines on 悔過書!
    const progress = Math.min(1, t / 3.2);
    const scribble = Math.sin(t * 26);
    const rowStep = Math.floor(progress * 6) / 6;
    actor.char.parts.leftArm.rotation.set(-1.18, 0, -0.18);
    actor.char.parts.rightArm.rotation.set(-1.24 + scribble * 0.1, 0, 0.24 + scribble * 0.24);

    if (vs.repentProps) {
      const paperRotY = -0.62; // Face the kneeling student so the student writes right-side-up!
      const paperX = 0.24;
      const paperZ = -2.02;
      vs.repentProps.paperMesh.position.set(paperX, 0.025, paperZ);
      vs.repentProps.paperMesh.rotation.y = paperRotY;
      vs.repentProps.pencilGroup.scale.setScalar(1.18);
      // Track exact line position in local paper space (top -> bottom from the student's viewpoint)
      const localX = scribble * 0.13;
      const localZ = -0.12 + rowStep * 0.34;
      const cosR = Math.cos(paperRotY);
      const sinR = Math.sin(paperRotY);
      vs.repentProps.pencilGroup.position.set(
        paperX + localX * cosR + localZ * sinR,
        0.068,
        paperZ - localX * sinR + localZ * cosR
      );
      vs.repentProps.pencilGroup.rotation.set(0.28 + scribble * 0.08, paperRotY, -0.24 + scribble * 0.12);
      vs.repentProps.updateWrite(progress);
    }

    // Periodic writing scribble SFX & flying draft sheets
    if (t < 3.6 && t - vs.lastDust > 0.48) {
      vs.lastDust = t;
      particles.burstPapers(new THREE.Vector3(0.24, 0.16, -2.06), 2);
      if (t > 0.4 && t < 3.1) audio.playEraseScribble();
    }

    // Dramatic 3/4 side-front angle framing kneeling student & right-side-up 悔過書 cleanly in left-center (unobstructed!)
    const camBlend = Math.min(1, t / 0.45);
    const camPos = new THREE.Vector3(0, 1.62, -4.45).lerp(new THREE.Vector3(1.38, 1.24, -2.96), camBlend);
    camera.position.copy(camPos);
    camera.lookAt(isWide ? -0.24 : 0.06, isWide ? 0.46 : 0.62, isWide ? -2.24 : -1.88);
    fpRig.root.visible = false;
    return;
  }

  if (vs.type === 'pond') {
    // 被踢出門外，撞開雙門飛落門外生態池！
    const startPos = vs.startPos;
    const doorPoint = new THREE.Vector3(0.35, 2.35, 6.5);
    const pondTarget = new THREE.Vector3(2.55, 0.0, 11.25);

    if (t < 0.44) {
      const u = t / 0.44;
      actor.pos.lerpVectors(startPos, doorPoint, u);
      actor.pos.y += Math.sin(u * Math.PI) * 1.15;
      actor.char.group.rotation.y += 14 * dt;
      actor.char.bodyGroup.rotation.x = u * 1.3;
      if (u > 0.72 && !vs.doorBusted) {
        vs.doorBusted = true;
        state.verdictDoorTarget = 1.92;
        audio.playDoorBurst();
        addShake(0.14, 0.25);
        particles.burstPapers(new THREE.Vector3(0.3, 1.8, 6.4), 10);
      }
    } else if (t < 1.38) {
      const u = (t - 0.44) / 0.94;
      actor.pos.lerpVectors(doorPoint, pondTarget, u);
      actor.pos.y = (1 - u) * 2.35 + Math.sin(u * Math.PI) * 2.1;
      actor.char.group.rotation.y += 16 * dt;
      actor.char.bodyGroup.rotation.x = 1.3 + u * 2.4;
    } else {
      if (!vs.splashed) {
        vs.splashed = true;
        audio.playSplash();
        particles.burstSplash(new THREE.Vector3(pondTarget.x, 0.2, pondTarget.z), 36);
        particles.burstShockwave(new THREE.Vector3(pondTarget.x, 0.14, pondTarget.z), 0xbae6fd, 3.2, 0.65);
        triggerFlash('pond');
        addShake(0.12, 0.22);
        showStamp('撲通！掉進門外生態池！', 'blue', 1000);
        actor.char.setMood('dizzy');
        actor.char.setDizzyStars(true, 0, 1.92, 0, 1.25);
        actor.char.bodyGroup.rotation.x = 0;
        spawnBubble('撲通！被踢出門掉進池子裡了啦！', pondTarget.clone().add(new THREE.Vector3(0, 1.5, 0)), 'angry', 3.4, actor);
      }
      // Bob helplessly half-submerged in the outdoor pond!
      actor.pos.set(pondTarget.x, -0.46 + Math.sin(t * 6.5) * 0.08, pondTarget.z);
      actor.char.group.rotation.y = Math.PI + Math.sin(t * 2.2) * 0.45;
      actor.char.parts.leftArm.rotation.x = -2.35 + Math.sin(t * 16) * 0.55;
      actor.char.parts.rightArm.rotation.x = -2.35 - Math.sin(t * 16) * 0.55;
    }

    actor.char.group.position.copy(actor.pos);

    // Animate first-person kick foot punting them toward the door during t < 0.38!
    if (t < 0.38) {
      const kp = t / 0.38;
      const thrust = Math.sin(kp * Math.PI);
      fpRig.root.visible = true;
      fpRig.kickLeg.visible = true;
      fpRig.kickLeg.position.set(0.14, -0.78 + thrust * 0.58, -0.32 - thrust * 0.56);
      fpRig.kickLeg.rotation.set(thrust * 0.36, 0, 0);
    } else {
      fpRig.kickLeg.visible = false;
      fpRig.root.visible = false;
    }

    // Smooth camera follow down the aisle to frame the outdoor pond splash clearly in left-center!
    const camU = Math.min(1, Math.max(0, (t - 0.16) / 0.95));
    const camPos = new THREE.Vector3(0, 1.62, -4.45).lerp(new THREE.Vector3(0.35, 2.08, 4.6), camU);
    const lookPos = new THREE.Vector3(0, 1.1, 1.0).lerp(
      new THREE.Vector3(isWide ? 1.45 : 2.5, isWide ? 0.58 : 0.86, 11.4),
      camU
    );
    camera.position.copy(camPos);
    camera.lookAt(lookPos);
    return;
  }

  if (vs.type === 'expel') {
    // 強制退學：兩名同學衝上台左右架起當事人 → 一路衝出教室、穿過走廊與中庭 → 真的拖到【日光國民小學】校門外面丟在馬路人行道！
    const [escL, escR] = vs.escorts;
    const grabZ = -1.55;
    const doorZ = 7.4;
    const corrEndZ = 18.8;
    const outsideGateZ = 37.4; // Past the 日光國民小學 School Gate Arch (Z = 34.6)!

    function pathPosAt(u) {
      // Piecewise smooth path: classroom aisle (x=0) -> corridor walkway beside pond (x=-1.15) -> courtyard red walkway (x=0) -> straight through 日光國民小學 gate to Z=37.4!
      if (u < 0.25) {
        const k = u / 0.25;
        return { x: -1.15 * Math.pow(k, 2), z: grabZ + (doorZ - grabZ) * k };
      } else if (u < 0.55) {
        const k = (u - 0.25) / 0.3;
        return { x: -1.15, z: doorZ + (corrEndZ - doorZ) * k };
      } else {
        const k = (u - 0.55) / 0.45;
        const x = -1.15 * Math.max(0, 1 - k * 2.4);
        return { x, z: corrEndZ + (outsideGateZ - corrEndZ) * k };
      }
    }

    if (t < 0.65) {
      // Phase 1: Two front-row classmates rush in to grab both arms!
      const u = Math.min(1, t / 0.65);
      if (escL) {
        escL.pos.lerpVectors(vs.escStartL, new THREE.Vector3(-0.56, 0, grabZ), u);
        escL.char.group.position.copy(escL.pos);
        escL.char.group.rotation.y = Math.atan2(-0.56 - vs.escStartL.x, grabZ - vs.escStartL.z);
        const st = Math.sin(t * 20) * 0.78;
        escL.char.parts.leftLeg.rotation.x = st;
        escL.char.parts.rightLeg.rotation.x = -st;
        escL.char.parts.leftArm.rotation.x = -0.8;
        escL.char.parts.rightArm.rotation.x = -0.8;
      }
      if (escR) {
        escR.pos.lerpVectors(vs.escStartR, new THREE.Vector3(0.56, 0, grabZ), u);
        escR.char.group.position.copy(escR.pos);
        escR.char.group.rotation.y = Math.atan2(0.56 - vs.escStartR.x, grabZ - vs.escStartR.z);
        const st = Math.sin(t * 20 + 1) * 0.78;
        escR.char.parts.leftLeg.rotation.x = st;
        escR.char.parts.rightLeg.rotation.x = -st;
        escR.char.parts.leftArm.rotation.x = -0.8;
        escR.char.parts.rightArm.rotation.x = -0.8;
      }
      actor.char.parts.leftArm.rotation.x = -2.3 + Math.sin(t * 20) * 0.4;
      actor.char.parts.rightArm.rotation.x = -2.3 - Math.sin(t * 20) * 0.4;

      if (t > 0.14 && !vs.shoutedGrab) {
        vs.shoutedGrab = true;
        if (escL) spawnBubble('交給我們！直接拖去校門外！', escL.pos.clone().add(new THREE.Vector3(0, 1.65, 0)), 'cheer', 2.0, escL);
        if (escR) spawnBubble('幫老師請出日光國小！', escR.pos.clone().add(new THREE.Vector3(0, 1.65, 0)), 'cheer', 2.0, escR);
      }

      camera.position.set(0, 1.62, -4.45);
      camera.lookAt(0, 1.08, -1.2);
      fpRig.root.visible = false;
      return;
    }

    if (t < 3.85) {
      // Phase 2: Lift culprit off ground & turbo-haul ALL THE WAY out classroom -> corridor -> courtyard -> THROUGH 日光國民小學 School Gate!
      if (!vs.doorOpened) {
        vs.doorOpened = true;
        state.verdictDoorTarget = 1.92;
        audio.playDoorBurst();
        spawnBubble('放開我！不要把我拖出教室啦！！', actor.pos.clone().add(new THREE.Vector3(0, 1.9, 0)), 'angry', 1.8, actor);
      }
      const u = (t - 0.65) / 3.2;
      const pt = pathPosAt(u);
      const sway = Math.sin(t * 14) * 0.08;

      if (u > 0.62 && !vs.shoutedGate) {
        vs.shoutedGate = true;
        spawnBubble('救命啊不要把我丟到校門外面！！', actor.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), 'angry', 2.2, actor);
      }

      actor.pos.set(pt.x + sway, 0.3 + Math.abs(Math.sin(t * 14)) * 0.08, pt.z);
      actor.char.group.position.copy(actor.pos);
      actor.char.group.rotation.y = Math.PI + Math.sin(t * 16) * 0.18;
      actor.char.bodyGroup.rotation.x = -0.24;
      actor.char.parts.leftLeg.rotation.x = Math.sin(t * 28) * 0.98;
      actor.char.parts.rightLeg.rotation.x = -Math.sin(t * 28) * 0.98;
      actor.char.parts.leftArm.rotation.set(-0.6, 0, -0.95);
      actor.char.parts.rightArm.rotation.set(-0.6, 0, 0.95);

      const stride = Math.sin(t * 20) * 0.78;
      if (escL) {
        escL.pos.set(pt.x - 0.56 + sway, 0, pt.z);
        escL.char.group.position.copy(escL.pos);
        escL.char.group.rotation.y = 0;
        escL.char.parts.leftLeg.rotation.x = stride;
        escL.char.parts.rightLeg.rotation.x = -stride;
        escL.char.parts.rightArm.rotation.set(-1.15, 0, -0.35);
        escL.char.parts.leftArm.rotation.set(-stride * 0.4, 0, 0);
      }
      if (escR) {
        escR.pos.set(pt.x + 0.56 + sway, 0, pt.z);
        escR.char.group.position.copy(escR.pos);
        escR.char.group.rotation.y = 0;
        escR.char.parts.leftLeg.rotation.x = -stride;
        escR.char.parts.rightLeg.rotation.x = stride;
        escR.char.parts.leftArm.rotation.set(-1.15, 0, 0.35);
        escR.char.parts.rightArm.rotation.set(stride * 0.4, 0, 0);
      }

      // Dynamic chase camera right behind the hauling trio so you watch them drag through classroom, corridor, AND right under the 日光國民小學 gate arch!
      const camX = pt.x * 0.75;
      const camY = pt.z > 18 ? 2.65 : 2.05;
      const camZ = pt.z - (pt.z > 20 ? 6.2 : 3.8);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(pt.x, pt.z > 22 ? 2.1 : 1.15, pt.z + 2.4);
      fpRig.root.visible = false;
      return;
    }

    // Phase 3 (t >= 3.85s): Tossed onto the street/sidewalk OUTSIDE the 日光國民小學 School Gate!
    if (!vs.tossed) {
      vs.tossed = true;
      audio.playDeskSlam();
      audio.playSchoolBell(false);
      addShake(0.12, 0.22);
      actor.char.setMood('dizzy');
      actor.char.setDizzyStars(true, 0, 0.9, -1.35, 1.3);
      actor.char.bodyGroup.rotation.x = -Math.PI / 2;
      actor.pos.set(0, 0.2, 39.1); // Clearly OUTSIDE the gate on the yellow-curb sidewalk / road!
      actor.char.group.position.copy(actor.pos);
      actor.char.group.rotation.y = Math.PI;
      particles.burstStars(new THREE.Vector3(0, 1.0, 39.1), 18, 0xfacc15);
      showStamp('已拖出日光國小校門外！', 'crimson', 1000);

      if (escL) {
        escL.pos.set(-1.15, 0, 35.8);
        escL.char.group.position.copy(escL.pos);
        escL.char.group.rotation.y = Math.PI;
        escL.char.parts.leftArm.rotation.set(-2.5, 0, 0);
        escL.char.parts.rightArm.rotation.set(0, 0, 0);
        spawnBubble('老師！真的拖到校門外馬路上了！', escL.pos.clone().add(new THREE.Vector3(0, 1.75, 0)), 'cheer', 3.0, escL);
      }
      if (escR) {
        escR.pos.set(1.15, 0, 35.8);
        escR.char.group.position.copy(escR.pos);
        escR.char.group.rotation.y = Math.PI;
        escR.char.parts.rightArm.rotation.set(-2.5, 0, 0);
        escR.char.parts.leftArm.rotation.set(0, 0, 0);
      }
    }

    // Frame the 日光國民小學 School Gate Arch + cheering classmates + culprit lying outside cleanly in left-center!
    camera.position.set(0, 2.75, 29.2);
    camera.lookAt(isWide ? -1.45 : 0, isWide ? 1.85 : 2.05, 37.8);
    fpRig.root.visible = false;
  }
}

function deliverVerdict(verdictKey) {
  if (state.phase !== 'DESK' || !state.currentCase) return;
  audio.ensureContext();
  audio.setBgmMode('desk');

  const c = state.currentCase;
  const vData = c.verdicts[verdictKey];
  const meta = VERDICT_META[verdictKey];
  if (!vData || !meta) return;

  cleanupVerdictScene(false);
  document.body.classList.add('in-verdict');
  dom.toast.classList.add('hidden');
  state.phase = 'VERDICT';
  state.handled++;
  state.severitySum += meta.severity;
  if (c.bestVerdicts.includes(verdictKey)) {
    state.goodJudgments++;
  }
  state.lastHeadline = vData.headline;
  state.lastQuote = vData.quote;
  dom.handledCount.textContent = String(state.handled);
  dom.deskStatusPlaque.textContent = `裁決：${meta.label}`;
  dom.verdictBtns.forEach(b => {
    b.disabled = true;
    if (b.dataset.verdict === verdictKey) b.classList.add('pressed');
  });

  // Update complaint / dissatisfaction meter
  state.complaint = Math.max(0, Math.min(100, state.complaint + vData.angry));
  updateComplaintUI();

  // Trigger tailored 3D comedy animation & SFX for each of the 5 rulings (ALL unobstructed!)
  const actor = state.culpritActor;
  let delayNews = 2.0;

  if (actor) {
    const p = actor.pos.clone().add(new THREE.Vector3(0, 1.1, 0));
    if (verdictKey === 'free') {
      // 自由下課：學生自行後退 → 歡呼「老師萬歲！」→ 開心跳舞！
      audio.playFreeCheer();
      actor.char.setMood('happy');
      actor.state = 'verdict_anim';
      actor.vel.set(0, 0, 0);
      const cheerPeers = shuffle(state.npcs.filter(n => n.seated)).slice(0, 3);
      state.verdictScene = {
        type: 'free',
        actor,
        startPos: actor.pos.clone(),
        cheerPeers,
        t: 0,
        cheered: false,
        lastSparkle: 0
      };
      spawnBubble('耶！下課了！！', p.clone().add(new THREE.Vector3(0, 0.7, 0)), 'cheer', 1.1, actor);
      particles.burstStars(p, 12, 0x4ade80);
      showStamp('自由下課！', 'blue', 850);
      delayNews = 2.4;
    } else if (verdictKey === 'erase') {
      // 人物罰跪在地板上拿鉛筆狂寫「悔過書」！
      audio.playDeskSlam();
      audio.playEraseScribble();
      actor.char.setMood('shock');
      actor.state = 'verdict_anim';
      actor.vel.set(0, 0, 0);

      const repentProps = createRepentanceLetterProps();
      repentProps.paperMesh.position.set(0.24, 0.025, -2.02);
      repentProps.paperMesh.rotation.y = -0.62;
      repentProps.pencilGroup.position.set(0.22, 0.068, -2.02);
      scene.add(repentProps.paperMesh, repentProps.pencilGroup);

      state.verdictScene = { type: 'erase', actor, repentProps, t: 0, lastDust: 0 };
      const kneelBubble = c.category === 'angel'
        ? '嗚…好喔老師，我乖乖跪著把悔過書寫完…'
        : '嗚嗚膝蓋好痠！悔過書要寫到什麼時候啦！';
      spawnBubble(kneelBubble, new THREE.Vector3(0, 1.35, -1.78), 'angry', 3.4, actor);
      particles.burstPapers(new THREE.Vector3(0.24, 0.25, -2.02), 8);
      showStamp('罰跪寫悔過書！', 'gold', 900);
      delayNews = 2.0;
    } else if (verdictKey === 'pond') {
      // 人物被踢出門外，撞開雙門掉到門外生態池！
      audio.playKick();
      state.kickAnim = 0.42;
      actor.char.setMood('shock');
      actor.state = 'verdict_anim';
      actor.vel.set(0, 0, 0);

      state.verdictScene = {
        type: 'pond',
        actor,
        startPos: actor.pos.clone(),
        t: 0,
        doorBusted: false,
        splashed: false
      };
      addShake(0.11, 0.2);
      showStamp('飛踢出門外！', 'blue', 850);
      delayNews = 2.1;
    } else if (verdictKey === 'slap') {
      // 搧耳光：就在講桌附近倒地＋頭上冒大顆發光金星旋轉！
      audio.playSlipperSlap(3);
      actor.char.setMood('shock');
      actor.state = 'verdict_anim';
      actor.vel.set(0, 0, 0);

      state.verdictScene = {
        type: 'slap',
        actor,
        startPos: actor.pos.clone(),
        t: 0,
        landed: false,
        lastSparkle: 0
      };
      particles.burstStars(p, 16, 0xfacc15);
      triggerFlash('slap');
      addShake(0.12, 0.2);
      showStamp('啪！清醒點！', 'crimson', 850);
      delayNews = 2.0;
    } else if (verdictKey === 'expel') {
      // 人物被兩名同學一左一右架出門外！
      audio.playExpelStamp();
      audio.playSchoolBell(false);
      actor.char.setMood('shock');
      actor.state = 'verdict_anim';
      actor.vel.set(0, 0, 0);

      // Pick nearest left & right seated classmates to rush in and haul culprit out!
      const seated = state.npcs.filter(n => n.seated);
      const leftPool = seated.filter(n => n.homePos.x < 0).sort((a, b) => a.homePos.z - b.homePos.z || b.homePos.x - a.homePos.x);
      const rightPool = seated.filter(n => n.homePos.x > 0).sort((a, b) => a.homePos.z - b.homePos.z || a.homePos.x - b.homePos.x);
      const escL = leftPool[0] || null;
      const escR = rightPool[0] || null;
      const escorts = [escL, escR].filter(Boolean);
      escorts.forEach(e => {
        e.seated = false;
        e.state = 'verdict_escort';
        e.char.setMood('angry');
      });

      state.verdictScene = {
        type: 'expel',
        actor,
        escorts: [escL, escR],
        escStartL: escL ? escL.pos.clone() : new THREE.Vector3(-2.5, 0, 0.8),
        escStartR: escR ? escR.pos.clone() : new THREE.Vector3(2.5, 0, 0.8),
        t: 0,
        shoutedGrab: false,
        shoutedGate: false,
        doorOpened: false,
        tossed: false
      };
      particles.burstShockwave(new THREE.Vector3(0, 0.12, -1.55), 0xdc2626, 4.0, 0.5);
      triggerFlash('slap');
      addShake(0.14, 0.26);
      showStamp('強制退學・拖出校門外！', 'crimson', 900);
      delayNews = 4.35;
    }
  }

  // Classmate reaction bubbles
  const peers = shuffle(state.npcs.filter(n => n.seated));
  vData.heckles.forEach((line, idx) => {
    if (peers[idx]) {
      spawnBubble(line, peers[idx].pos.clone().add(new THREE.Vector3(0, 1.55, 0)), verdictKey === 'expel' || vData.angry >= 24 ? 'angry' : 'cheer', 3.4);
    }
  });

  // Render Campus Extra Newspaper + 5-Choice Teacher Poll Chart
  dom.caseCard.classList.add('hidden');
  dom.newsHeadline.textContent = vData.headline;
  dom.newsSubquote.textContent = vData.quote;
  const voters = (162400 + (c.id.length * 2317) % 36000).toLocaleString('en-US');
  dom.newsMeta.textContent = `全國老師投票統計（${voters} 位）・校規行情：${c.dossier.precedent}`;

  dom.newsChart.innerHTML = '';
  const maxPct = Math.max(...c.poll, 10);
  VERDICT_KEYS.forEach((k, i) => {
    const pct = c.poll[i];
    const picked = k === verdictKey;
    const col = document.createElement('div');
    col.className = `chart-col ${picked ? 'picked' : ''}`;
    col.innerHTML = `
      <div class="chart-pct">${pct}%</div>
      <div class="chart-bar-wrap"><div class="chart-bar" style="height:${Math.max(10, (pct / maxPct) * 100)}%"></div></div>
      <div class="chart-lbl">${picked ? '▲' : ''}${VERDICT_META[k].short}</div>
    `;
    dom.newsChart.appendChild(col);
  });

  if (delayNews > 0) {
    dom.newsOverlay.classList.add('hidden');
    state.newsDelayTimer = delayNews;
  } else {
    dom.newsOverlay.classList.remove('hidden');
    state.newsDelayTimer = 0;
  }
  state.verdictTimer = verdictKey === 'expel' ? 10.2 : (verdictKey === 'free' ? 8.6 : 8.4);
}

function advanceAfterVerdict() {
  if (state.phase !== 'VERDICT') return;
  cleanupVerdictScene(false);
  clearBubbles();
  fpRig.root.visible = true;
  dom.newsOverlay.classList.add('hidden');
  state.caseIdx++;

  // If complaint meter >= 75%, trigger dramatic podium retaliation lunge!
  if (state.complaint >= 75) {
    startPodiumLunge();
    return;
  }

  state.phase = 'DESK';
  loadCurrentCase();
}

function startPodiumLunge() {
  state.phase = 'LUNGE';
  state.lungeTimer = 4.0;
  // Spawn an angry culprit charging straight at the podium!
  const c = state.currentCase || CLASSROOM_CASES[0];
  const attacker = addNpc({
    ...c.appearance,
    category: c.category,
    name: c.name,
    hp: 2
  }, new THREE.Vector3(0, 0, 1.8), Math.PI);
  attacker.char.setMood('angry');
  state.lungeActor = attacker;
  dom.lungeBanner.classList.remove('hidden');
  spawnBubble('氣死我了！我要搶聯絡簿！', attacker.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 'angry', 2.8, attacker);
  addShake(0.06, 0.25);
}

function repelPodiumLunge() {
  if (state.phase !== 'LUNGE') return;
  audio.ensureContext();
  audio.playKick();
  state.kickAnim = 0.42;
  dom.lungeBanner.classList.add('hidden');
  triggerFlash('hit');
  addShake(0.11, 0.2);

  if (state.lungeActor) {
    state.lungeActor.state = 'knocked';
    state.lungeActor.knockedTimer = 3.0;
    state.lungeActor.vel.set((Math.random() - 0.5) * 4, 5.5, 9.5);
    state.lungeActor.spinRate = 14;
    state.lungeActor.char.setMood('dizzy');
    state.lungeActor.char.setDizzyStars(true);
    particles.burstStars(state.lungeActor.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 14);
    spawnBubble('哇──老師腳力好強！！', state.lungeActor.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 'angry', 2.2, state.lungeActor);
    state.lungeActor = null;
  }

  state.complaint = Math.max(25, state.complaint - 35);
  updateComplaintUI();
  state.phase = 'DESK';
  loadCurrentCase();
}

function updateComplaintUI() {
  dom.complaintFill.style.width = `${state.complaint}%`;
  dom.complaintPct.textContent = `${Math.round(state.complaint)}%`;
}

// ===== Seamless Transition to 3D Brawl Mode (Act 1 -> Corridor -> Act 2 School Gate Boss) =====

function setCombatUiVisible(visible) {
  dom.controlsLayer.classList.toggle('hidden', !visible);
  dom.btnLeaveSeat.classList.toggle('hidden', visible || state.phase === 'START' || state.phase === 'RESULT' || state.phase === 'CUTSCENE');
  dom.hintDeskItems.forEach(el => el.classList.toggle('hidden', visible));
  dom.hintBrawlItems.forEach(el => el.classList.toggle('hidden', !visible));
}

function enterBrawlMode(initialTarget = null) {
  if (state.phase === 'START' || state.phase === 'BRAWL_ACT1' || state.phase === 'BRAWL_ACT2' || state.phase === 'CUTSCENE' || state.phase === 'RESULT') return;
  cleanupVerdictScene(true);
  fpRig.root.visible = false;
  audio.ensureContext();
  audio.setBgmMode('brawl');
  audio.playDeskSlam();

  state.phase = 'BRAWL_ACT1';
  state.act = 1;
  state.brawlTimer = ACT1_TIME;
  state.brawlElapsed = 0;
  state.act1KOs = 0;
  state.doorOpen = false;
  state.doorAngle = 0;
  state.wave2BossSpawned = false;

  // Step smoothly off podium cleanly into the center aisle so her full long skirt & pink slippers are unobstructed!
  state.playerPos.set(0, 0, -1.35);
  state.playerFacingYaw = 0;
  state.walkCycle = 0;
  state.camCurrentDist = isMobileViewport ? 4.4 : 4.05;
  snapLook(0, 0.42);
  state.vaultY = 0.65;
  state.vaultVelY = 2.4;

  teacherAvatar.group.visible = true;
  teacherAvatar.group.position.set(state.playerPos.x, state.vaultY, state.playerPos.z);
  teacherAvatar.group.rotation.y = state.playerFacingYaw;
  teacherAvatar.setMood('angry');

  // Switch HUD to Brawl — NOW reveal joystick & slipper combat controls!
  document.body.classList.add('in-brawl');
  dom.deskHud.classList.add('hidden');
  dom.caseCard.classList.add('hidden');
  dom.newsOverlay.classList.add('hidden');
  dom.lungeBanner.classList.add('hidden');
  dom.btnDossier.classList.add('hidden');
  dom.deskCounter.classList.add('hidden');
  dom.complaintWrap.classList.add('hidden');
  dom.brawlHeader.classList.remove('hidden');
  dom.bossHpWrap.classList.add('hidden');
  dom.btnGateRush.classList.add('hidden');
  setCombatUiVisible(true);
  dom.actBadge.textContent = `第一幕・${state.classLabel}大亂鬥`;

  // Stand up all classroom students & culprits (nudge front culprit slightly back so teacher never overlaps them!)
  state.npcs.forEach(n => {
    if (n.seated) {
      n.seated = false;
      n.state = 'active';
      n.pos.z += 0.35;
      n.char.setMood(Math.random() < 0.5 ? 'shock' : 'angry');
    } else if (n.state !== 'knocked') {
      n.state = 'active';
      if (n === state.culpritActor && n.pos.z < 0.1) {
        n.pos.z = 0.45;
      }
    }
  });

  // Ensure plenty of lively targets (add a couple extra troublemakers in the aisle)
  if (state.npcs.length < 14) {
    addNpc({ shirt: '#dc2626', pants: '#111827', hair: '#27272a', spiky: true, scale: 0.86, category: 'bad_student', name: '搗蛋鬼阿豪', hp: 1 }, new THREE.Vector3(-1.1, 0, 2.5), Math.PI);
    addNpc({ shirt: '#f472b6', pants: '#374151', hair: '#3b2416', glasses: true, lanyard: true, scale: 1.0, category: 'colleague', name: '甩鍋王老師', hp: 2 }, new THREE.Vector3(1.1, 0, 4.4), Math.PI);
  }

  updateBrawlHUD();
  dom.brawlHint.textContent = isMobileViewport
    ? '👈 左搖桿 360° 自由跑跳・👆 滑動畫面可轉第三人稱視角'
    : 'WASD 360° 移動（自動跨桌）・拖曳可轉第三人稱視角・空白鍵揮粉紅拖鞋！';
  showActBanner('第一幕・親自處理', '粉紅拖鞋三招全開！教訓全場！', 1900);

  if (initialTarget) {
    performSlipperSlap(initialTarget);
  }
}

function openClassroomDoors() {
  if (state.doorOpen) return;
  state.doorOpen = true;
  audio.playDoorBurst();
  audio.playSchoolBell(false);
  addShake(0.16, 0.35);
  world.arrows.visible = true;
  dom.btnGateRush.classList.remove('hidden');
  dom.brawlHint.textContent = '🚪 教室門撞開了！衝出磨石子走廊去校門口迎戰恐龍家長！';
  showActBanner('校門緊急廣播', '恐龍家長軍團殺進校門了！衝去校門口！', 2600);
}

function enterAct2SchoolGate(teleport = false) {
  if (state.phase === 'BRAWL_ACT2') return;
  state.phase = 'BRAWL_ACT2';
  state.act = 2;
  state.brawlTimer += ACT2_BONUS_TIME;
  state.wave2BossSpawned = false;
  world.arrows.visible = false;
  dom.btnGateRush.classList.add('hidden');
  dom.actBadge.textContent = '第二幕・日光校門恐龍家長決戰';

  if (teleport) {
    state.playerPos.set(0, 0, 19.6);
    state.playerFacingYaw = 0;
    snapLook(0, 0.44);
  }

  // Clear old classroom NPCs so performance stays crisp and focus is 100% on School Gate!
  clearAllNpcs();
  audio.playSchoolBell(false);
  showActBanner('第二幕・校門口對決', '恐龍家長手機錄影盾牌陣登場！', 2400);
  dom.brawlHint.textContent = '⚠️ 舉手機時會格擋！躲開紅圈衝鋒，趁換氣或用【用腳踹 F／大招 R】破防！';

  // Spawn 4 Riot-Shield Dinosaur Parents marching in from the school gate!
  const dinoConfigs = [
    { name: '投訴女王陳媽', shirt: '#be185d', hair: '#4a1d1f', curlyHair: true, sunglasses: true, bag: true },
    { name: '1999 達人林媽', shirt: '#ea580c', hair: '#5c2d16', curlyHair: true, bag: true },
    { name: '議員之友高爸', shirt: '#1e3a8a', hair: '#3f3f46', glasses: true, bag: true },
    { name: '直播狂熱張媽', shirt: '#7e22ce', hair: '#2e1065', curlyHair: true, sunglasses: true, bag: true }
  ];
  dinoConfigs.forEach((dc, idx) => {
    const x = -3.0 + idx * 2.0;
    const z = 29.5 + (idx % 2) * 1.4;
    const actor = addNpc({
      ...dc,
      pants: '#1f2937',
      skin: '#f4cba3',
      scale: 1.06,
      category: 'dino_parent',
      hp: 3,
      hasShield: true
    }, new THREE.Vector3(x, 0, z), Math.PI);
    actor.char.setMood('angry');
    actor.shieldTimer = 1.8 + idx * 0.55;
    spawnBubble(randChoice(COMBAT_TAUNTS.dinoShield), actor.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), 'boss', 2.8, actor);
  });

  updateBrawlHUD();
}

function spawnUltimateDinoBoss() {
  if (state.wave2BossSpawned) return;
  state.wave2BossSpawned = true;
  audio.playDoorBurst();
  audio.playSchoolBell(false);
  addShake(0.18, 0.4);

  showActBanner('最終對決・校門口壓軸', '霸王龍級「終極恐龍家長會長」殺到！', 2800);
  dom.bossHpWrap.classList.remove('hidden');
  dom.bossName.textContent = '終極恐龍家長會長（VIP 直播暴走型態）';
  dom.brawlHint.textContent = '🔥 閃避紅圈！用【揮拖鞋】把飛來的 1999 投訴單打回去，或用【用腳踹／大招】破防！';

  const boss = addNpc({
    name: '終極恐龍家長會長',
    shirt: '#991b1b',
    pants: '#18181b',
    hair: '#450a0a',
    curlyHair: true,
    sunglasses: true,
    bag: true,
    skin: '#f6d2b4',
    scale: 1.48,
    category: 'dino_parent',
    hp: 14,
    hasShield: true,
    isBoss: true
  }, new THREE.Vector3(0, 0, 33.4), Math.PI);
  boss.char.setMood('angry');
  boss.shieldUp = false;
  boss.char.setShield(false);
  boss.aiTimer = 1.6;
  state.bossActor = boss;

  spawnBubble(COMBAT_TAUNTS.bossLines[0], boss.pos.clone().add(new THREE.Vector3(0, 2.9, 0)), 'boss', 3.4, boss);
  updateBrawlHUD();
}

// ===== Teacher Combat Actions (All 3 Instant + 3-KO Ultimate!) =====

function getCameraForwardVector() {
  return new THREE.Vector3(Math.sin(state.yaw), 0, Math.cos(state.yaw)).normalize();
}

function getForwardVector() {
  const angle = isBrawlPhase() ? state.playerFacingYaw : state.yaw;
  return new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)).normalize();
}

function findNearestTarget(maxDist = 6.5, requireInFront = false) {
  const fwd = getForwardVector();
  let best = null;
  let bestScore = Infinity;
  for (const n of state.npcs) {
    if (n.state === 'knocked' || n.state === 'frozen') continue;
    const to = new THREE.Vector3().subVectors(n.pos, state.playerPos);
    to.y = 0;
    const dist = to.length();
    if (dist > maxDist) continue;
    const dot = dist > 0.01 ? to.clone().normalize().dot(fwd) : 1;
    if (requireInFront && dot < 0.2) continue;
    const score = dist - dot * 1.4;
    if (score < bestScore) {
      bestScore = score;
      best = n;
    }
  }
  return best;
}

function performSlipperSlap(forcedTarget = null) {
  audio.ensureContext();
  if (state.phase === 'LUNGE') {
    repelPodiumLunge();
    return;
  }
  if (state.phase === 'DESK' || state.phase === 'VERDICT') {
    enterBrawlMode(forcedTarget);
    return;
  }
  if (state.phase !== 'BRAWL_ACT1' && state.phase !== 'BRAWL_ACT2') return;

  if (state.slapCd > 0) return;

  // Check if deflecting an incoming enemy projectile (1999 Flyer / Handbag)!
  let deflectedAny = false;
  for (const pr of state.projectiles) {
    if (pr.deflected) continue;
    if (pr.pos.distanceTo(state.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0))) < 3.4) {
      pr.deflected = true;
      audio.playShieldBreak();
      triggerFlash('ult');
      addShake(0.11, 0.18);
      showStamp('投訴單打回去！', 'gold', 900);
      if (state.bossActor && state.bossActor.state !== 'knocked') {
        pr.vel.subVectors(state.bossActor.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), pr.pos).normalize().multiplyScalar(22);
      } else {
        pr.vel.copy(getForwardVector()).multiplyScalar(22);
      }
      deflectedAny = true;
    }
  }

  state.combo = (state.combo % 3) + 1;
  state.comboResetTimer = 0.9;
  state.slapAnim = SLAP_ANIM_DUR;
  state.slapCd = SLAP_CD;
  audio.playSlipperSlap(state.combo);

  const activeMove = getMoveInputVector();
  const isActivelyMoving = activeMove.lengthSq() > 0.04;
  const target = forcedTarget || findNearestTarget(5.8, false);
  if (target) {
    const to = new THREE.Vector3().subVectors(target.pos, state.playerPos);
    to.y = 0;
    const dist = to.length();
    if (dist > 0.05) {
      // Turn the 3D teacher avatar toward the target without yanking the third-person camera!
      state.playerFacingYaw = Math.atan2(to.x, to.z);
      // When moving, use a gentle forward step so simultaneous move+attack stays 100% fluid and never fights player movement!
      if (dist > 1.35) {
        const dirTo = to.normalize();
        if (!isActivelyMoving) {
          const step = Math.min(dist - 1.15, 2.35);
          state.playerPos.addScaledVector(dirTo, step);
        } else if (dirTo.dot(activeMove.clone().normalize()) > 0.1) {
          const step = Math.min(dist - 1.15, 0.85);
          state.playerPos.addScaledVector(dirTo, step);
        }
      }
    }
  }

  if (deflectedAny) return;

  // Hit detection in front arc
  const fwd = getForwardVector();
  const isUlt = state.ultActiveTimer > 0;
  const range = isUlt ? 3.8 : 2.8;
  let hitAny = false;
  for (const n of state.npcs) {
    if (n.state === 'knocked' || n.state === 'frozen') continue;
    const to = new THREE.Vector3().subVectors(n.pos, state.playerPos);
    to.y = 0;
    const dist = to.length();
    if (dist > range) continue;
    const dot = dist > 0.05 ? to.clone().normalize().dot(fwd) : 1;
    if (dot < 0.15 && dist > 1.4) continue;

    const dmg = (state.combo === 3 ? 2 : 1) + (isUlt ? 1 : 0);
    const kb = fwd.clone().multiplyScalar(state.combo === 3 ? 10.5 : 5.2);
    kb.y = state.combo === 3 ? 5.2 : 2.4;
    hitEnemy(n, dmg, kb, isUlt ? 'ult' : 'slap', isUlt);
    hitAny = true;
  }

  if (hitAny) {
    addShake(state.combo === 3 ? 0.1 : 0.05, 0.12);
    triggerFlash('hit');
  }
}

function performSlipperThrow() {
  audio.ensureContext();
  if (state.phase === 'DESK' || state.phase === 'VERDICT') {
    enterBrawlMode();
  }
  if (state.phase !== 'BRAWL_ACT1' && state.phase !== 'BRAWL_ACT2') return;
  if (boomerang.active || state.throwCd > 0) return;

  audio.playSlipperThrow();
  state.throwCd = THROW_CD;
  state.slapAnim = SLAP_ANIM_DUR;

  const isUlt = state.ultActiveTimer > 0;
  boomerang.active = true;
  boomerang.returning = false;
  boomerang.travelTime = 0;
  boomerang.hitSet.clear();

  // Start from teacher's right hand world position
  const startPos = state.playerPos.clone().add(new THREE.Vector3(0, 1.18 + state.vaultY, 0));
  const fwd = getForwardVector();
  // Soft auto-aim toward closest target in front cone (or nearest overall in 3rd-person)
  const aimTarget = findNearestTarget(16, true) || findNearestTarget(13, false);
  let dir = fwd.clone();
  if (aimTarget) {
    const toT = new THREE.Vector3().subVectors(aimTarget.pos, state.playerPos);
    toT.y = 0;
    if (toT.length() > 0.5) {
      dir.copy(toT.normalize());
      state.playerFacingYaw = Math.atan2(dir.x, dir.z);
    }
  }

  boomerang.pos.copy(startPos).addScaledVector(dir, 0.7);
  boomerang.vel.copy(dir).multiplyScalar(isUlt ? 30 : 25);
  boomerang.mesh.visible = !isUlt;
  boomerang.goldMesh.visible = isUlt;
  boomerang.mesh.position.copy(boomerang.pos);
  boomerang.goldMesh.position.copy(boomerang.pos);

  // Hide hand slipper while flying!
  fpRig.slipperInHand.visible = false;
  fpRig.goldenSlipperInHand.visible = false;
  teacherAvatar.slipperInHand.visible = false;
  teacherAvatar.goldenSlipperInHand.visible = false;
  dom.btnThrowLabel.textContent = '回收中';
}

function performKick() {
  audio.ensureContext();
  if (state.phase === 'LUNGE') {
    repelPodiumLunge();
    return;
  }
  if (state.phase === 'DESK' || state.phase === 'VERDICT') {
    enterBrawlMode();
  }
  if (state.phase !== 'BRAWL_ACT1' && state.phase !== 'BRAWL_ACT2') return;
  if (state.kickCd > 0) return;

  state.kickCd = KICK_CD;
  state.kickAnim = KICK_ANIM_DUR;
  audio.playKick();
  addShake(0.09, 0.16);

  const target = findNearestTarget(4.4, false);
  if (target) {
    const to = new THREE.Vector3().subVectors(target.pos, state.playerPos);
    to.y = 0;
    if (to.length() > 0.1) {
      // Turn the 3D teacher avatar toward the kick target while keeping 3rd-person camera steady!
      state.playerFacingYaw = Math.atan2(to.x, to.z);
    }
  }

  const kickDir = getForwardVector();
  let hitAny = false;
  for (const n of state.npcs) {
    if (n.state === 'knocked' || n.state === 'frozen') continue;
    const to = new THREE.Vector3().subVectors(n.pos, state.playerPos);
    to.y = 0;
    const dist = to.length();
    if (dist > 3.3) continue;
    const dot = dist > 0.05 ? to.clone().normalize().dot(kickDir) : 1;
    if (dot < 0.2 && dist > 1.4) continue;

    // Front kick BREAKS Dinosaur Parent phone shields & sends enemies flying (great for kicking into the Ecological Pond!)
    const kb = kickDir.clone().multiplyScalar(14.5);
    kb.y = 6.2;
    hitEnemy(n, 2, kb, 'kick', true);
    hitAny = true;
  }

  if (hitAny) {
    triggerFlash('hit');
    particles.burstShockwave(state.playerPos.clone().addScaledVector(kickDir, 1.4).add(new THREE.Vector3(0, 0.8, 0)), 0xf97316, 2.2, 0.3);
  }
}

function performDodge() {
  audio.ensureContext();
  if (state.phase !== 'BRAWL_ACT1' && state.phase !== 'BRAWL_ACT2') return;
  if (state.dodgeCd > 0) return;

  audio.playDodge();
  state.dodgeTimer = 0.26;
  state.dodgeCd = 0.85;

  // Always hop cleanly BACKWARD (往後跳閃避!) opposite the teacher's current facing direction
  state.dodgeDir.copy(getForwardVector()).multiplyScalar(-1);
  state.vaultY = Math.max(state.vaultY, 0.24);
  state.vaultVelY = 4.6;
}

function performTeacherUlt() {
  audio.ensureContext();
  if (state.phase !== 'BRAWL_ACT1' && state.phase !== 'BRAWL_ACT2') return;
  if (state.ultCharge < ULT_KO_COST || state.ultActiveTimer > 0) return;

  state.ultCharge = 0;
  state.ultActiveTimer = 4.6;
  state.ultHitTick = 0;
  audio.playUltActivate();
  triggerFlash('ult');
  addShake(0.18, 0.35);
  dom.fxUltVig.classList.add('active');
  ultOrbitGroup.visible = true;
  showStamp('導師大招・綠色聯絡簿風暴！', 'gold', 1350);

  // Instant huge radial emerald-gold shockwave & flying sheets breaking all shields!
  particles.burstShockwave(state.playerPos.clone().add(new THREE.Vector3(0, 0.2, 0)), 0x22c55e, 7.5, 0.55);
  particles.burstPapers(state.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), 18);
  for (const n of state.npcs) {
    if (n.state === 'knocked' || n.state === 'frozen') continue;
    const to = new THREE.Vector3().subVectors(n.pos, state.playerPos);
    to.y = 0;
    const dist = to.length();
    if (dist < 6.5) {
      const dir = dist > 0.05 ? to.normalize() : getForwardVector();
      hitEnemy(n, 3, dir.multiplyScalar(13).add(new THREE.Vector3(0, 6.4, 0)), 'ult', true);
    }
  }
  updateUltButtonUI();
}

function hitEnemy(n, dmg, knockbackVel, source = 'slap', breaksShield = false) {
  if (n.state === 'knocked' || n.state === 'frozen') return;

  // Check Dinosaur Parent Phone Shield!
  if (n.hasShield && n.shieldUp && !breaksShield) {
    audio.playShieldBlock();
    particles.burstStars(n.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 6, 0x38bdf8);
    spawnBubble(randChoice(COMBAT_TAUNTS.dinoShield), n.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), 'boss', 1.8, n);
    dom.brawlHint.textContent = '🛡️ 手機錄影擋住了！等對方換氣放下，或用【用腳踹 F／老師大招 R】直接破防！';
    return;
  }

  // Shatter shield if hit with shield-breaker!
  if (n.hasShield && n.shieldUp && breaksShield) {
    n.shieldUp = false;
    n.char.setShield(false);
    n.shieldTimer = 3.2;
    audio.playShieldBreak();
    spawnBubble('我的手機飛出去了！！', n.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), 'angry', 2.0, n);
  }

  // Clear active AoE if interrupted
  if (n.aoe) {
    scene.remove(n.aoe.group);
    n.aoe = null;
  }

  n.hp = Math.max(0, n.hp - dmg);
  particles.burstStars(n.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), n.isBoss ? 14 : 10, source === 'ult' ? 0xfacc15 : 0xfef08a);

  // Immediately keep Boss HP bar synced (and guaranteed 0% on the final killing blow!)
  if (n.isBoss) {
    const bossPct = Math.max(0, (n.hp / n.maxHp) * 100);
    dom.bossHpFill.style.width = `${bossPct}%`;
  }

  if (n.hp <= 0) {
    // KNOCKOUT!
    n.hp = 0;
    n.state = 'knocked';
    n.knockedTimer = n.isBoss ? 99 : 4.2;
    n.vel.copy(knockbackVel);
    n.spinRate = (Math.random() < 0.5 ? 1 : -1) * (10 + Math.random() * 6);
    n.char.setMood('dizzy');
    n.char.setDizzyStars(true);
    n.char.setShield(false);

    // Track KO stats
    state.stats.koTotal++;
    if (state.stats[n.category] !== undefined) state.stats[n.category]++;
    if (source === 'throw') state.stats.throwKOs++;
    if (source === 'ult') state.stats.ultKOs++;

    // Charge Teacher Ultimate every 3 KOs!
    if (state.ultActiveTimer <= 0 && state.ultCharge < ULT_KO_COST) {
      state.ultCharge++;
      if (state.ultCharge >= ULT_KO_COST) {
        audio.playUltActivate();
        showStamp('老師大招就緒 [R]！', 'gold', 1000);
      }
    }

    const hitDeckKey = n.category === 'angel' ? 'angelHit'
      : n.category === 'colleague' ? 'colleagueHit'
      : n.category === 'dino_parent' ? 'dinoHit'
      : 'studentHit';
    const hitLine = pickUniqueLine(hitDeckKey, COMBAT_TAUNTS[hitDeckKey]);
    spawnBubble(hitLine, n.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 'cheer', 2.4, n);

    if (state.phase === 'BRAWL_ACT1') {
      state.act1KOs++;
      if (state.act1KOs >= ACT1_DOOR_GOAL && !state.doorOpen) {
        openClassroomDoors();
      }
    } else if (state.phase === 'BRAWL_ACT2') {
      if (n.isBoss) {
        dom.bossHpFill.style.width = '0%';
        dom.bossName.textContent = '終極恐龍家長會長（已擊敗！）';
        // Launch Boss spectacularly toward the Ecological Pond!
        n.vel.set(Math.max(4.5, 7.3 - n.pos.x), 8.2, (26.0 - n.pos.z) * 0.65);
        triggerVictoryEnding();
      } else {
        // Check if all 4 Shield Dinosaur Parents are down -> Spawn Boss!
        const remaining = state.npcs.filter(x => !x.isBoss && x.state !== 'knocked');
        if (remaining.length === 0 && !state.wave2BossSpawned) {
          setTimeout(() => {
            if (state.phase === 'BRAWL_ACT2') spawnUltimateDinoBoss();
          }, 900);
        }
      }
    }

    updateBrawlHUD();
    updateUltButtonUI();
  } else {
    // Staggered but still standing (Colleagues, Dinosaur Parents, Boss, or 2-HP students)
    n.vel.copy(knockbackVel).multiplyScalar(0.45);
    n.vel.y = Math.min(2.6, n.vel.y);
    n.char.setMood('shock');
    if (n.category === 'naughty' || n.category === 'bad_student' || n.category === 'angel') {
      const apology = pickUniqueLine('studentHit', COMBAT_TAUNTS.studentHit);
      spawnBubble(apology, n.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 'cheer', 2.0, n);
    }
    setTimeout(() => {
      if (n.state !== 'knocked') n.char.setMood('angry');
    }, 350);
    if (n.isBoss) {
      updateBrawlHUD();
    }
  }
}

// ===== Endings: Peaceful Adjourn / 4:00 PM Teacher Sunset Clock-Out / School Gate Victory =====
// REMEMBER: Teacher is INVINCIBLE and NEVER defeated! Timeout triggers hilarious 4:00 PM Sunset Clock-Out!

function captureFreezeFrame() {
  renderer.render(scene, camera);
  try {
    return dom.canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    return '';
  }
}

function triggerSunsetClockOut() {
  if (state.phase === 'CUTSCENE' || state.phase === 'RESULT') return;
  state.phase = 'CUTSCENE';
  state.endingType = 'clock_out';
  audio.setBgmMode('sunset');
  audio.playSchoolBell(true);

  // Clean up combat state & shift world to golden 4:00 PM sunset!
  dom.lungeBanner.classList.add('hidden');
  dom.fxUltVig.classList.remove('active');
  dom.fxSunset.classList.add('active');
  world.setSunset(1);

  // Freeze all NPCs in shocked poses!
  state.npcs.forEach((n, idx) => {
    n.state = 'frozen';
    n.vel.set(0, 0, 0);
    if (n.aoe) { scene.remove(n.aoe.group); n.aoe = null; }
    n.char.setMood('shock');
    n.char.setShield(false);
    if (idx < 4) {
      spawnBubble(COMBAT_TAUNTS.clockOutShock[idx % COMBAT_TAUNTS.clockOutShock.length], n.pos.clone().add(new THREE.Vector3(0, n.char.height + 0.25, 0)), 'angry', 3.5);
    }
  });

  showActBanner('🔔 下午 4:00 放學鐘聲響起', '時間到！老師四點準時打卡下班！', 2400);
  showStamp('四點準時下班！', 'sunset', 2100);

  // Dramatic 3rd-person sunset pull-back framing the smiling 3D teacher waving goodbye while the stunned crowd freezes behind!
  fpRig.root.visible = false;
  teacherAvatar.group.visible = true;
  teacherAvatar.setMood('happy');
  const camDir = getCameraForwardVector();
  const camX = Math.max(-6.2, Math.min(6.2, state.playerPos.x + camDir.x * 3.4 + 1.15));
  const camZ = Math.max(-5.8, state.playerPos.z + camDir.z * 3.4 - 0.6);
  // Turn teacher to smile & wave directly toward the camera!
  state.playerFacingYaw = Math.atan2(camX - state.playerPos.x, camZ - state.playerPos.z);
  teacherAvatar.group.position.set(state.playerPos.x, 0, state.playerPos.z);
  teacherAvatar.group.rotation.y = state.playerFacingYaw;
  camera.position.set(camX, 2.25, camZ);
  camera.lookAt(state.playerPos.x, 1.25, state.playerPos.z);

  setTimeout(() => {
    const snap = captureFreezeFrame();
    showResultCard(snap);
  }, 2000);
}

function triggerVictoryEnding() {
  if (state.phase === 'CUTSCENE' || state.phase === 'RESULT') return;
  state.phase = 'CUTSCENE';
  state.endingType = 'victory';
  audio.setBgmMode('sunset');
  audio.playSchoolBell(true);
  audio.playFreeCheer();
  dom.fxUltVig.classList.remove('active');
  fpRig.root.visible = false;
  teacherAvatar.group.visible = true;
  teacherAvatar.setMood('happy');

  showActBanner('校門口大獲全勝！', '恐龍家長會長飛進生態池！校園恢復和平！', 2400);
  showStamp('金牌麻辣導師！', 'gold', 2100);

  setTimeout(() => {
    const snap = captureFreezeFrame();
    showResultCard(snap);
  }, 2100);
}

function triggerPeacefulAdjourn() {
  if (state.phase === 'CUTSCENE' || state.phase === 'RESULT') return;
  cleanupVerdictScene(false);
  audio.ensureContext();
  audio.playSchoolBell(true);
  audio.setBgmMode('sunset');
  state.phase = 'CUTSCENE';
  state.endingType = 'adjourn';
  dom.newsOverlay.classList.add('hidden');
  dom.caseCard.classList.add('hidden');

  // Pull camera slightly above classroom for dramatic courtroom-style adjournment shot
  camera.position.set(-2.6, 2.75, -5.2);
  camera.lookAt(0, 1.0, 0.5);
  fpRig.root.visible = false;
  teacherAvatar.group.visible = false;

  setTimeout(() => {
    const snap = captureFreezeFrame();
    fpRig.root.visible = true;
    showResultCard(snap);
  }, 350);
}

function computeTeacherTitle() {
  const ko = state.stats.koTotal;
  const avgSev = state.handled > 0 ? state.severitySum / state.handled : 2;

  if (state.endingType === 'victory') return '校門戰神・粉紅拖鞋傳奇';
  if (state.endingType === 'clock_out') {
    if (ko >= 12) return '四點準時下班的走廊戰神';
    return '四點準時下班傳奇';
  }
  if (ko === 0) {
    if (state.handled === 0) return '光速下班神秘導師';
    if (avgSev <= 0.8) return '佛系聖母班導師';
    if (avgSev >= 3.2) return '鐵血退學閻王師';
    if (avgSev >= 2.0) return '生態池守護神導師';
    return '正派資深模範導師';
  }
  if (state.stats.pondDrops >= 2) return '生態池神腳導師';
  if (state.stats.throwKOs >= 4) return '百步穿楊飛鞋導師';
  return '粉紅拖鞋無雙麻辣導師';
}

function showResultCard(snapshotDataUrl) {
  state.phase = 'RESULT';
  dom.brawlHeader.classList.add('hidden');
  dom.deskHud.classList.add('hidden');
  dom.caseCard.classList.add('hidden');
  dom.newsOverlay.classList.add('hidden');
  dom.btnGateRush.classList.add('hidden');
  dom.actBanner.classList.add('hidden');
  dom.btnLeaveSeat.classList.add('hidden');
  dom.controlsLayer.classList.add('hidden');

  if (snapshotDataUrl) {
    dom.resultSnapshot.src = snapshotDataUrl;
  }

  // Mini news headline on snapshot
  const hl = state.lastHeadline || `${SCHOOL_NAME}${state.classLabel}今日依舊充滿歡笑與粉紅拖鞋！`;
  dom.resultNewsStrip.innerHTML = `<b>快報</b>${hl}`;
  dom.resultSchoolFoot.textContent = `${SCHOOL_NAME}・${state.classLabel}導師室`;

  // Strictness percentile calculation
  const baseSev = state.handled > 0 ? (state.severitySum / (state.handled * 4)) * 75 : 35;
  const koBonus = Math.min(24, state.stats.koTotal * 2);
  const strictPct = Math.max(8, Math.min(99, Math.round(baseSev + koBonus)));
  dom.resultStrictLabel.textContent = `比全國 ${strictPct}% 的老師更嚴格`;
  dom.resultStrictPin.style.left = `${strictPct}%`;

  const tagMap = {
    adjourn: '放學結算',
    clock_out: '四點準時下班！',
    victory: '校園大勝利！'
  };
  dom.resultBannerTag.textContent = tagMap[state.endingType] || '放學結算';
  dom.resultTitle.textContent = computeTeacherTitle();

  if (state.endingType === 'clock_out') {
    dom.resultSubtitle.textContent = `第${state.act === 1 ? '一' : '二'}幕・下午 4:00 四點準時下班不奉陪 (${state.brawlElapsed.toFixed(1)} 秒)`;
  } else if (state.endingType === 'victory') {
    dom.resultSubtitle.textContent = `制霸校門口恐龍家長會長・耗時 ${state.brawlElapsed.toFixed(1)} 秒`;
  } else {
    dom.resultSubtitle.textContent = state.stats.koTotal === 0 ? '一個人都沒動手・優雅放學' : `和平收尾・共教訓 ${state.stats.koTotal} 人`;
  }

  dom.resHandled.textContent = String(state.handled);
  dom.resKo.textContent = String(state.stats.koTotal);

  const s = state.stats;
  dom.resultBreakdown.innerHTML = `
    <span>天使學生 ${s.angel}</span>
    <span>調皮學生 ${s.naughty}</span>
    <span>惡劣學生 ${s.bad_student}</span>
    <span>恐龍家長 ${s.dino_parent}</span>
    <span>白目同事 ${s.colleague}</span>
    <span class="hi">飛鞋擊倒 ${s.throwKOs} ・ 踹進生態池 ${s.pondDrops} ・ 大招橫掃 ${s.ultKOs}</span>
  `;

  dom.resultGoodRate.textContent = `好處置 ${state.goodJudgments}/${state.handled} 件`;
  dom.resultModal.classList.remove('hidden');
}

// ===== HUD Updaters =====

function updateBrawlHUD() {
  dom.koCount.textContent = String(state.stats.koTotal);
  const t = Math.max(0, Math.ceil(state.brawlTimer));
  dom.brawlTimer.textContent = String(t);
  dom.brawlTimer.classList.toggle('urgent', t <= 12);

  if (state.phase === 'BRAWL_ACT1') {
    dom.brawlProgress.classList.remove('hidden');
    dom.brawlProgressLabel.textContent = state.doorOpen ? '門開了！衝去走廊' : '校門騷動';
    const filled = Math.min(5, Math.floor((state.act1KOs / ACT1_DOOR_GOAL) * 5));
    let html = '';
    for (let i = 0; i < 5; i++) {
      html += `<span class="p-dot ${i < filled ? 'filled' : ''}"></span>`;
    }
    dom.brawlDots.innerHTML = html;
  } else if (state.phase === 'BRAWL_ACT2' || (state.phase === 'CUTSCENE' && state.bossActor)) {
    if (state.bossActor) {
      dom.brawlProgress.classList.add('hidden');
      dom.bossHpWrap.classList.remove('hidden');
      const pct = Math.max(0, (state.bossActor.hp / state.bossActor.maxHp) * 100);
      dom.bossHpFill.style.width = `${pct}%`;
    } else {
      dom.brawlProgress.classList.remove('hidden');
      dom.brawlProgressLabel.textContent = '手機盾牌';
      const alive = state.npcs.filter(n => !n.isBoss && n.state !== 'knocked').length;
      let html = '';
      for (let i = 0; i < 4; i++) {
        html += `<span class="p-dot ${i < alive ? 'shield' : ''}"></span>`;
      }
      dom.brawlDots.innerHTML = html;
    }
  }
}

function updateUltButtonUI() {
  if (state.ultActiveTimer > 0) {
    dom.btnUlt.classList.remove('locked');
    dom.btnUlt.classList.add('ready');
    dom.btnUltLabel.textContent = `無雙 ${state.ultActiveTimer.toFixed(1)}s`;
  } else if (state.ultCharge >= ULT_KO_COST) {
    dom.btnUlt.classList.remove('locked');
    dom.btnUlt.classList.add('ready');
    dom.btnUltLabel.textContent = '開大招!';
  } else {
    dom.btnUlt.classList.add('locked');
    dom.btnUlt.classList.remove('ready');
    dom.btnUltLabel.textContent = `還差${ULT_KO_COST - state.ultCharge}人`;
  }
}

// ===== Reset / Restart Helpers =====

function resetToDesk() {
  cleanupVerdictScene(false);
  dom.resultModal.classList.add('hidden');
  dom.dossierModal.classList.add('hidden');
  dom.helpModal.classList.add('hidden');
  dom.classModal.classList.add('hidden');
  dom.lungeBanner.classList.add('hidden');
  dom.actBanner.classList.add('hidden');
  dom.fxSunset.classList.remove('active');
  dom.fxUltVig.classList.remove('active');
  world.setSunset(0);
  world.arrows.visible = false;
  clearBubbles();

  // Reset doors
  world.doors.left.rotation.y = 0;
  world.doors.right.rotation.y = 0;

  // Reset state
  state.phase = 'DESK';
  state.act = 1;
  state.handled = 0;
  state.goodJudgments = 0;
  state.severitySum = 0;
  state.complaint = 0;
  state.lastHeadline = '';
  state.lastQuote = '';
  state.playerPos.set(0, 0, -4.45);
  state.playerFacingYaw = 0;
  state.walkCycle = 0;
  state.camCurrentDist = isMobileViewport ? 4.4 : 4.05;
  snapLook(0, -0.07);
  state.vaultY = 0;
  state.vaultVelY = 0;
  state.ultCharge = 0;
  state.ultActiveTimer = 0;
  slapHold.active = false;
  slapHold.pointerId = null;
  state.doorOpen = false;
  state.doorAngle = 0;
  state.act1KOs = 0;
  state.stats = { koTotal: 0, angel: 0, naughty: 0, bad_student: 0, colleague: 0, dino_parent: 0, throwKOs: 0, pondDrops: 0, ultKOs: 0 };

  boomerang.active = false;
  boomerang.mesh.visible = false;
  boomerang.goldMesh.visible = false;
  fpRig.root.visible = true;
  fpRig.slipperInHand.visible = true;
  fpRig.goldenSlipperInHand.visible = false;
  teacherAvatar.group.visible = false;
  teacherAvatar.setMood('normal');
  teacherAvatar.slipperInHand.visible = true;
  teacherAvatar.goldenSlipperInHand.visible = false;
  ultOrbitGroup.visible = false;
  dom.btnThrowLabel.textContent = '丟拖鞋';

  document.body.classList.remove('in-start');
  document.body.classList.remove('in-brawl');
  document.body.classList.remove('in-verdict');
  dom.deskHud.classList.remove('hidden');
  dom.btnDossier.classList.remove('hidden');
  dom.deskCounter.classList.remove('hidden');
  dom.complaintWrap.classList.remove('hidden');
  dom.brawlHeader.classList.add('hidden');
  dom.btnGateRush.classList.add('hidden');
  setCombatUiVisible(false);
  dom.handledCount.textContent = '0';
  dom.hudClassLabel.textContent = state.classLabel;
  dom.actBadge.textContent = `第一幕・${state.classLabel}`;
  dom.resultSchoolFoot.textContent = `${SCHOOL_NAME}・${state.classLabel}導師室`;
  updateComplaintUI();
  updateUltButtonUI();

  particles.clear();
  populateClassroom();
  buildCaseQueue();
  loadCurrentCase();
  audio.setBgmMode('desk');
}

function showPreGameClassPrompt() {
  resetToDesk();
  state.phase = 'START';
  document.body.classList.add('in-start');
  dom.caseCard.classList.add('hidden');
  dom.deskHud.classList.add('hidden');
  dom.btnLeaveSeat.classList.add('hidden');
  dom.controlsLayer.classList.add('hidden');
  if (dom.startInputClass) dom.startInputClass.value = '';
  if (dom.startClassPreview) dom.startClassPreview.textContent = '🎲 留白自動隨機分班';
  if (dom.quickClassChips) {
    dom.quickClassChips.forEach(ch => ch.classList.remove('active'));
  }
  dom.startOverlay.classList.remove('hidden');
}

function startFromPreGame() {
  if (state.phase !== 'START') return;
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }
  audio.ensureContext();
  const cRaw = dom.startInputClass ? dom.startInputClass.value.trim() : '';
  const clsObj = !cRaw ? generateRandomClassName() : normalizeClassName(cRaw);
  applyClassName(clsObj, true);

  document.body.classList.remove('in-start');
  dom.startOverlay.classList.add('hidden');
  state.phase = 'DESK';
  dom.caseCard.classList.remove('hidden');
  dom.deskHud.classList.remove('hidden');
  setCombatUiVisible(false);
  populateClassroom();
  loadCurrentCase();
  audio.playSchoolBell(false);
  audio.setBgmMode('desk');
  showToast(`🔔 上課鐘響！歡迎來到 ${SCHOOL_NAME}・${clsObj.label}！`);
}

// ===== Physics, Movement & AI Update Loop =====

function getMoveInputVector() {
  let mx = joy.dx;
  let mz = -joy.dy; // joystick up = forward
  if (keys['KeyW']) mz += 1;
  if (keys['KeyS']) mz -= 1;
  if (keys['KeyA']) mx -= 1;
  if (keys['KeyD']) mx += 1;

  const v = new THREE.Vector3();
  if (Math.abs(mx) > 0.02 || Math.abs(mz) > 0.02) {
    // Always move relative to the active camera angle (so 3rd-person joystick/WASD feels intuitive!)
    const fwd = getCameraForwardVector();
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    v.addScaledVector(fwd, mz).addScaledVector(right, mx);
    if (v.length() > 1) v.normalize();
  }
  return v;
}

function clampPlayerToCampus(pos) {
  // Zone 1: Classroom (X: -6.4..6.4, Z: -5.8..6.1)
  // Doorway when open: X: -1.45..1.45, Z: 6.1..7.0
  // Zone 2: Corridor (X: -2.85..2.85, Z: 6.5..18.5)
  // Zone 3: School Gate Courtyard (X: -10.5..10.5, Z: 18.5..33.8)
  if (state.phase === 'BRAWL_ACT2') {
    pos.x = Math.max(-10.2, Math.min(10.2, pos.x));
    pos.z = Math.max(18.6, Math.min(33.4, pos.z));
    // Keep teacher out of deep pond water rim gently (or let them hop rim)
    if (pos.x > 4.2 && pos.z > 21.3 && pos.z < 30.6) {
      pos.x = 4.2;
    }
    return;
  }

  if (pos.z < 6.15) {
    pos.x = Math.max(-6.4, Math.min(6.4, pos.x));
    pos.z = Math.max(-5.8, pos.z);
    if (!state.doorOpen && pos.z > 6.0) pos.z = 6.0;
    if (state.doorOpen && pos.z > 6.0 && Math.abs(pos.x) > 1.45) pos.z = 6.0;
  } else if (pos.z < 18.6) {
    // Keep teacher cleanly on the terrazzo corridor walkway beside the Doorway Ecological Pond!
    const maxCorrX = (pos.z > 8.2 && pos.z < 14.8) ? 0.35 : 2.75;
    pos.x = Math.max(-2.75, Math.min(maxCorrX, pos.x));
  } else {
    // Reached School Gate Courtyard! Automatically trigger Act 2!
    enterAct2SchoolGate(false);
  }
}

function updateBoomerang(dt) {
  if (!boomerang.active) return;
  boomerang.travelTime += dt;
  const activeMesh = boomerang.goldMesh.visible ? boomerang.goldMesh : boomerang.mesh;
  const isUlt = boomerang.goldMesh.visible;

  if (!boomerang.returning) {
    boomerang.pos.addScaledVector(boomerang.vel, dt);
    if (boomerang.travelTime > 0.34) {
      boomerang.returning = true;
    }
  } else {
    // Smooth snappy homing return directly into teacher's right hand!
    const handTarget = state.playerPos.clone().add(new THREE.Vector3(0, 1.18 + state.vaultY, 0));
    const toHand = new THREE.Vector3().subVectors(handTarget, boomerang.pos);
    const dist = toHand.length();
    if (dist < 1.15 || boomerang.travelTime > 1.35) {
      boomerang.active = false;
      boomerang.mesh.visible = false;
      boomerang.goldMesh.visible = false;
      fpRig.slipperInHand.visible = state.ultActiveTimer <= 0;
      fpRig.goldenSlipperInHand.visible = state.ultActiveTimer > 0;
      teacherAvatar.slipperInHand.visible = state.ultActiveTimer <= 0;
      teacherAvatar.goldenSlipperInHand.visible = state.ultActiveTimer > 0;
      dom.btnThrowLabel.textContent = '丟拖鞋';
      audio.playSlipperCatch();
      return;
    }
    boomerang.pos.addScaledVector(toHand.normalize(), 36 * dt);
  }

  activeMesh.position.copy(boomerang.pos);
  activeMesh.rotation.y += 22 * dt;
  activeMesh.rotation.z = Math.sin(boomerang.travelTime * 18) * 0.25;

  // Hit enemies along flight path!
  for (const n of state.npcs) {
    if (n.state === 'knocked' || n.state === 'frozen' || boomerang.hitSet.has(n.id)) continue;
    const center = n.pos.clone().add(new THREE.Vector3(0, 1.0, 0));
    if (center.distanceTo(boomerang.pos) < (isUlt ? 1.55 : 1.15)) {
      boomerang.hitSet.add(n.id);
      const kb = boomerang.vel.clone().normalize().multiplyScalar(9.5);
      kb.y = 4.6;
      hitEnemy(n, isUlt ? 3 : 2, kb, 'throw', isUlt || n.isBoss);
      if (!isUlt) {
        boomerang.returning = true; // Bounce back right after bonking!
      }
    }
  }
}

function updateProjectiles(dt) {
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    p.life -= dt;
    p.pos.addScaledVector(p.vel, dt);
    p.mesh.position.copy(p.pos);
    p.mesh.rotation.y += 9 * dt;
    p.mesh.rotation.z += 5 * dt;

    if (p.life <= 0) {
      scene.remove(p.mesh);
      state.projectiles.splice(i, 1);
      continue;
    }

    if (p.deflected) {
      // Check hitting Boss or any Dinosaur Parent!
      for (const n of state.npcs) {
        if (n.state === 'knocked' || n.state === 'frozen') continue;
        if (n.pos.clone().add(new THREE.Vector3(0, 1.2, 0)).distanceTo(p.pos) < (n.isBoss ? 1.8 : 1.1)) {
          hitEnemy(n, 4, p.vel.clone().normalize().multiplyScalar(11).add(new THREE.Vector3(0, 5, 0)), 'slap', true);
          if (n.isBoss) {
            spawnBubble(COMBAT_TAUNTS.bossLines[4], n.pos.clone().add(new THREE.Vector3(0, 2.8, 0)), 'angry', 2.4, n);
          }
          scene.remove(p.mesh);
          state.projectiles.splice(i, 1);
          break;
        }
      }
    } else {
      // Check hitting Teacher (Invincible! Only pushes teacher back slightly with funny quip)
      const pCenter = state.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0));
      if (state.dodgeTimer <= 0 && pCenter.distanceTo(p.pos) < 1.1) {
        audio.playDeskSlam();
        addShake(0.11, 0.2);
        triggerFlash('slap');
        state.playerPos.addScaledVector(p.vel.clone().setY(0).normalize(), 0.7);
        spawnBubble('投訴單對老師無效！', state.playerPos.clone().add(new THREE.Vector3(0, 2.0, 0)), 'cheer', 1.4);
        scene.remove(p.mesh);
        state.projectiles.splice(i, 1);
      }
    }
  }
}

function updateNpcs(dt, elapsed) {
  for (const n of state.npcs) {
    // Orbiting dizzy stars & gentle floating angel halo animation
    if (n.char.parts.starsGroup.visible) {
      n.char.parts.starsGroup.rotation.y += 5.5 * dt;
    }
    if (n.char.parts.haloRing) {
      n.char.parts.haloRing.position.y = 0.39 + Math.sin(elapsed * 3.6 + n.phaseOffset) * 0.035;
      n.char.parts.haloRing.rotation.z += 1.4 * dt;
    }

    if (n.state === 'frozen' || n.state === 'verdict_anim' || n.state === 'verdict_escort') {
      continue;
    }

    if (n.state === 'knocked') {
      n.knockedTimer -= dt;
      n.vel.y -= 18 * dt;
      n.pos.addScaledVector(n.vel, dt);
      n.char.bodyGroup.rotation.x = Math.min(Math.PI / 2, n.char.bodyGroup.rotation.x + 6 * dt);
      n.char.group.rotation.y += n.spinRate * dt;

      // Ecological Pond Splash Check (Both School Gate Pond & Doorway Outdoor Pond!)
      const pb = world.pondBounds;
      const dpb = world.doorPondBounds;
      const inGatePond = n.pos.x > pb.minX && n.pos.x < pb.maxX && n.pos.z > pb.minZ && n.pos.z < pb.maxZ;
      const inDoorPond = n.pos.x > dpb.minX && n.pos.x < dpb.maxX && n.pos.z > dpb.minZ && n.pos.z < dpb.maxZ;
      if (!n.inPond && n.pos.y <= 0.35 && (inGatePond || inDoorPond)) {
        n.inPond = true;
        state.stats.pondDrops++;
        audio.playSplash();
        particles.burstSplash(new THREE.Vector3(n.pos.x, 0.2, n.pos.z), 28);
        spawnBubble(randChoice(COMBAT_TAUNTS.pondDrop), n.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 'cheer', 2.6);
        showStamp('撲通！踹進生態池！', 'blue', 1000);
      }

      if (n.pos.y <= 0) {
        n.pos.y = n.inPond ? -0.35 : 0;
        n.vel.multiplyScalar(0.5);
        n.vel.y = 0;
        n.spinRate *= 0.7;
      }

      // Respawn knocked students in Act 1 so classroom stays lively until door opens
      if (state.phase === 'BRAWL_ACT1' && n.knockedTimer <= 0) {
        n.state = 'active';
        n.hp = n.maxHp;
        n.char.bodyGroup.rotation.x = 0;
        n.char.setMood('angry');
        n.char.setDizzyStars(false);
        n.pos.set((Math.random() - 0.5) * 10, 0, 1.5 + Math.random() * 4.0);
        n.vel.set(0, 0, 0);
      }
      n.char.group.position.copy(n.pos);
      continue;
    }

    if (n.seated) {
      // Seated classroom idle bounce
      n.char.bodyGroup.position.y = Math.sin(elapsed * 2.5 + n.phaseOffset) * 0.03;
      n.char.parts.leftLeg.rotation.x = -Math.PI / 2.2;
      n.char.parts.rightLeg.rotation.x = -Math.PI / 2.2;
      continue;
    }

    // Active walking / combat AI
    n.char.parts.leftLeg.rotation.x = 0;
    n.char.parts.rightLeg.rotation.x = 0;
    if (n.pos.y > 0 || n.vel.y !== 0) {
      n.vel.y -= 16 * dt;
      n.pos.addScaledVector(n.vel, dt);
      if (n.pos.y <= 0) {
        n.pos.y = 0;
        n.vel.set(0, 0, 0);
      }
    }

    if (state.phase === 'DESK' || state.phase === 'VERDICT') {
      // Culprit idle sway & talking bounce
      n.char.bodyGroup.position.y = Math.abs(Math.sin(elapsed * 3.2 + n.phaseOffset)) * 0.04;
      n.char.group.position.copy(n.pos);
      continue;
    }

    if (state.phase === 'LUNGE' && n === state.lungeActor) {
      n.pos.z = Math.max(-3.1, n.pos.z - 2.6 * dt);
      n.char.parts.leftArm.rotation.x = -1.6 + Math.sin(elapsed * 18) * 0.4;
      n.char.parts.rightArm.rotation.x = -1.6 - Math.sin(elapsed * 18) * 0.4;
      n.char.group.position.copy(n.pos);
      continue;
    }

    // ===== BRAWL AI =====
    const toPlayer = new THREE.Vector3().subVectors(state.playerPos, n.pos);
    toPlayer.y = 0;
    const dist = toPlayer.length();
    const dirToP = dist > 0.05 ? toPlayer.clone().normalize() : new THREE.Vector3(0, 0, -1);

    if (state.phase === 'BRAWL_ACT1') {
      // Classroom NPCs mill about, scatter, and shout 60+ unique bratty taunts (NO grapple immobilize!)
      n.aiTimer -= dt;
      const moveSpeed = n.category === 'dino_parent' || n.category === 'bad_student' ? 2.5 : 1.7;
      if (dist > 1.7 && dist < 11) {
        const approach = n.category === 'naughty' && dist < 3.6 ? -0.6 : 1;
        n.pos.x += dirToP.x * moveSpeed * approach * dt;
        n.pos.z += dirToP.z * moveSpeed * approach * dt;
        n.char.group.rotation.y = Math.atan2(dirToP.x * approach, dirToP.z * approach);
        const stride = Math.sin(elapsed * 9 + n.phaseOffset) * 0.55;
        n.char.parts.leftLeg.rotation.x = stride;
        n.char.parts.rightLeg.rotation.x = -stride;
      }
      if (dist <= 6.2 && n.aiTimer <= 0 && (elapsed - lastTauntBubbleTime) > 0.78) {
        // Non-repeating provocative student / colleague / dinosaur-parent taunts!
        lastTauntBubbleTime = elapsed;
        const tauntText = n.category === 'dino_parent'
          ? pickUniqueLine('brawlDinoTaunt', BRAWL_DINO_TAUNTS)
          : n.category === 'colleague'
            ? pickUniqueLine('brawlColleagueTaunt', BRAWL_COLLEAGUE_TAUNTS)
            : pickUniqueLine('brawlStudentTaunt', BRAWL_STUDENT_TAUNTS);
        spawnBubble(
          tauntText,
          n.pos.clone().add(new THREE.Vector3(0, n.char.height + 0.2, 0)),
          'angry',
          2.2,
          n
        );
        n.aiTimer = 3.2 + Math.random() * 2.8;
      }
      // Keep inside classroom bounds
      n.pos.x = Math.max(-6.2, Math.min(6.2, n.pos.x));
      n.pos.z = Math.max(-5.2, Math.min(5.9, n.pos.z));
    } else if (state.phase === 'BRAWL_ACT2') {
      // School Gate: Dinosaur Parent Shield Squad & Ultimate Boss!
      n.char.group.rotation.y = Math.atan2(dirToP.x, dirToP.z);

      if (n.state === 'windup') {
        n.aiTimer -= dt;
        if (n.aoe) {
          const prog = Math.min(1, 1 - n.aiTimer / (n.isBoss ? 1.15 : 1.0));
          n.aoe.fill.scale.setScalar(Math.max(0.08, prog));
        }
        if (n.aiTimer <= 0) {
          // Execute red-zone slam / charge (50% reduced enemy attack radius!)
          const aoeRadius = n.isBoss ? BOSS_AOE_RADIUS : ENEMY_AOE_RADIUS;
          if (n.aoe) {
            scene.remove(n.aoe.group);
            n.aoe = null;
          }
          particles.burstShockwave(n.aoeTarget.clone().setY(0.1), 0xef4444, aoeRadius, 0.35);
          // Rush toward target
          n.pos.lerp(n.aoeTarget, 0.72);
          // Check hit on invincible teacher (only brief knockback, NEVER defeat!)
          if (state.dodgeTimer <= 0 && state.ultActiveTimer <= 0 && state.playerPos.distanceTo(n.aoeTarget) < aoeRadius) {
            audio.playDeskSlam();
            addShake(0.14, 0.25);
            triggerFlash('slap');
            const push = new THREE.Vector3().subVectors(state.playerPos, n.pos).setY(0).normalize();
            state.playerPos.addScaledVector(push, 2.2);
            spawnBubble('老師耐打度點滿！別想推倒我！', state.playerPos.clone().add(new THREE.Vector3(0, 2.0, 0)), 'cheer', 1.6);
          }
          // After charging, drop phone shield to catch breath -> GOLDEN OPENING!
          n.state = 'active';
          if (n.hasShield) {
            n.shieldUp = false;
            n.char.setShield(false);
            n.shieldTimer = 3.0;
            spawnBubble('呼…呼…手機沒電了！', n.pos.clone().add(new THREE.Vector3(0, n.char.height + 0.2, 0)), '', 1.8, n);
            dom.brawlHint.textContent = '✨ 恐龍家長放下手機換氣了！趁現在揮粉紅拖鞋／踹進生態池！';
          }
          n.aiTimer = n.isBoss ? 2.1 : 2.8;
        }
      } else {
        // Shield toggle cycle
        if (n.hasShield && !n.isBoss) {
          n.shieldTimer -= dt;
          if (n.shieldTimer <= 0) {
            n.shieldUp = !n.shieldUp;
            n.char.setShield(n.shieldUp);
            n.shieldTimer = n.shieldUp ? 3.2 : 2.4;
          }
        }

        // Advance smoothly
        const spd = n.isBoss ? 3.1 : 2.3;
        if (dist > (n.isBoss ? 4.2 : 2.4)) {
          n.pos.x += dirToP.x * spd * dt;
          n.pos.z += dirToP.z * spd * dt;
          const stride = Math.sin(elapsed * 8 + n.phaseOffset) * 0.5;
          n.char.parts.leftLeg.rotation.x = stride;
          n.char.parts.rightLeg.rotation.x = -stride;
        }

        // Telegraph attacks
        n.aiTimer -= dt;
        if (n.aiTimer <= 0) {
          if (n.isBoss && Math.random() < 0.52) {
            // Boss hurls deflectable 1999 Complaint Flyer / Designer Handbag!
            const pType = Math.random() < 0.5 ? 'flyer' : 'handbag';
            const mesh = createProjectileMesh(pType);
            const start = n.pos.clone().add(new THREE.Vector3(0, 1.5, 0));
            mesh.position.copy(start);
            scene.add(mesh);
            const vel = new THREE.Vector3().subVectors(state.playerPos.clone().add(new THREE.Vector3(0, 1.1, 0)), start).normalize().multiplyScalar(11.5);
            state.projectiles.push({ mesh, pos: start, vel, deflected: false, life: 4.0 });
            audio.playSlipperThrow();
            spawnBubble(pType === 'flyer' ? COMBAT_TAUNTS.bossLines[2] : COMBAT_TAUNTS.bossLines[3], n.pos.clone().add(new THREE.Vector3(0, 2.8, 0)), 'boss', 2.2, n);
            n.aiTimer = 2.4;
          } else if (dist < 7.5) {
            // Red AoE telegraph (50% reduced circle size!)
            n.state = 'windup';
            n.aiTimer = n.isBoss ? 1.15 : 1.0;
            n.aoeTarget.copy(state.playerPos).setY(0);
            n.aoe = createAoERing(n.isBoss ? BOSS_AOE_RADIUS : ENEMY_AOE_RADIUS);
            n.aoe.group.position.set(n.aoeTarget.x, 0.06, n.aoeTarget.z);
            scene.add(n.aoe.group);
            spawnBubble(n.isBoss ? '限量名牌包橫掃！！' : '1999 衝鋒！！', n.pos.clone().add(new THREE.Vector3(0, n.char.height + 0.2, 0)), 'angry', 1.4, n);
          } else {
            n.aiTimer = 1.2;
          }
        }
      }

      // Keep active Dinosaur Parents inside courtyard
      n.pos.x = Math.max(-9.6, Math.min(4.2, n.pos.x));
      n.pos.z = Math.max(19.0, Math.min(33.2, n.pos.z));
    }

    n.char.group.position.copy(n.pos);
  }
}

// ===== Third-Person Playable Teacher Animation & Wall-Safe Orbit Camera =====

function getThirdPersonCamBounds() {
  // Safe inner bounds matching the teacher's active campus zone so camera NEVER clips behind walls or ceiling!
  if (state.phase === 'BRAWL_ACT2' || state.playerPos.z >= 18.6) {
    return { minX: -11.4, maxX: 11.4, minZ: 16.5, maxZ: 35.8, minY: 1.25, maxY: 7.8 };
  }
  if (state.playerPos.z >= 6.15) {
    return { minX: -2.85, maxX: 2.95, minZ: 5.4, maxZ: 20.5, minY: 1.25, maxY: 3.78 };
  }
  const nearOpenDoor = state.doorOpen && Math.abs(state.playerPos.x) < 1.55 && state.playerPos.z > 3.8;
  return {
    minX: -6.35,
    maxX: 6.35,
    minZ: -5.95,
    maxZ: nearOpenDoor ? 9.2 : 6.05,
    minY: 1.25,
    maxY: nearOpenDoor ? 2.55 : 4.05
  };
}

function computeThirdPersonCameraDist(pivot, offsetDir, desiredDist, b) {
  let t = desiredDist;
  const eps = 1e-4;
  if (offsetDir.x < -eps) t = Math.min(t, (b.minX - pivot.x) / offsetDir.x);
  if (offsetDir.x > eps) t = Math.min(t, (b.maxX - pivot.x) / offsetDir.x);
  if (offsetDir.y < -eps) t = Math.min(t, (b.minY - pivot.y) / offsetDir.y);
  if (offsetDir.y > eps) t = Math.min(t, (b.maxY - pivot.y) / offsetDir.y);
  if (offsetDir.z < -eps) t = Math.min(t, (b.minZ - pivot.z) / offsetDir.z);
  if (offsetDir.z > eps) t = Math.min(t, (b.maxZ - pivot.z) / offsetDir.z);

  return Math.max(0.65, Math.min(desiredDist, t));
}

function updateTeacherAvatar(dt, elapsed, isMoving, moveVec) {
  if (!teacherAvatar.group.visible) return;

  const isUlt = state.ultActiveTimer > 0;
  teacherAvatar.slipperInHand.visible = !boomerang.active && !isUlt;
  teacherAvatar.goldenSlipperInHand.visible = !boomerang.active && isUlt;
  if (teacherAvatar.playerRing) {
    teacherAvatar.playerRing.material.color.setHex(isUlt ? 0x4ade80 : 0xf472b6);
    teacherAvatar.playerRing.scale.setScalar(isUlt ? 1.2 + Math.sin(elapsed * 12) * 0.08 : 1.0);
  }

  const p = teacherAvatar.parts;
  const bg = teacherAvatar.bodyGroup;
  const skirt = teacherAvatar.skirtGroup;
  const hair = teacherAvatar.hairCascade;

  // Ending Cutscene Poses (4:00 PM Goodbye Wave / Victory Celebration!)
  if (state.phase === 'CUTSCENE') {
    teacherAvatar.group.position.set(state.playerPos.x, 0, state.playerPos.z);
    teacherAvatar.group.rotation.y = state.playerFacingYaw;
    bg.rotation.set(0, 0, 0);
    if (skirt) skirt.rotation.set(0, 0, 0);
    if (hair) hair.rotation.set(0.04, 0, Math.sin(elapsed * 3.5) * 0.04);
    p.leftLeg.rotation.set(0, 0, 0);
    p.rightLeg.rotation.set(0, 0, 0);
    if (state.endingType === 'clock_out') {
      bg.position.y = Math.abs(Math.sin(elapsed * 4.2)) * 0.04;
      p.leftArm.rotation.set(-0.25, 0, -0.18);
      p.rightArm.rotation.set(-2.55, 0, 0.25 + Math.sin(elapsed * 11) * 0.35);
      p.headGroup.rotation.set(0, 0, Math.sin(elapsed * 5.5) * 0.08);
    } else if (state.endingType === 'victory') {
      bg.position.y = Math.abs(Math.sin(elapsed * 7.5)) * 0.22;
      const wv = Math.sin(elapsed * 12) * 0.28;
      p.leftArm.rotation.set(-2.6 + wv, 0, -0.35);
      p.rightArm.rotation.set(-2.6 - wv, 0, 0.35);
      p.headGroup.rotation.set(-0.08, 0, Math.sin(elapsed * 6) * 0.1);
    }
    return;
  }

  // Smoothly face movement direction while running (unless mid-attack swing/kick!)
  if (isMoving && state.slapAnim <= 0 && state.kickAnim <= 0 && state.dodgeTimer <= 0 && moveVec.lengthSq() > 0.002) {
    const desiredFacing = Math.atan2(moveVec.x, moveVec.z);
    const turnEase = 1 - Math.exp(-16 * dt);
    state.playerFacingYaw += wrapAngleDelta(desiredFacing - state.playerFacingYaw) * turnEase;
  }

  teacherAvatar.group.position.set(state.playerPos.x, state.vaultY, state.playerPos.z);
  teacherAvatar.group.rotation.y = state.playerFacingYaw;

  // Base locomotion pose (Running / Vault Jump / Dodge / Ready Idle)
  bg.position.y = 0;
  bg.rotation.set(0, 0, 0);
  p.headGroup.rotation.set(0, 0, 0);
  if (skirt) skirt.rotation.set(0, 0, 0);
  if (hair) hair.rotation.set(0.04, 0, 0);

  if (state.dodgeTimer > 0) {
    // Agile backward-hop evade pose (往後跳閃避!)
    bg.rotation.x = -0.24;
    if (skirt) skirt.rotation.x = -0.22;
    if (hair) hair.rotation.x = -0.06;
    p.leftArm.rotation.set(-0.92, 0, -0.42);
    p.rightArm.rotation.set(-0.92, 0, 0.42);
    p.leftLeg.rotation.set(-0.72, 0, 0);
    p.rightLeg.rotation.set(-0.36, 0, 0);
  } else if (state.vaultY > 0.08) {
    // Dynamic desk-hurdle leap!
    bg.rotation.x = 0.16;
    if (skirt) skirt.rotation.x = 0.14;
    if (hair) hair.rotation.x = 0.26;
    p.leftArm.rotation.set(-0.75, 0, -0.52);
    p.rightArm.rotation.set(-0.95, 0, 0.45);
    p.leftLeg.rotation.set(-0.82, 0, 0);
    p.rightLeg.rotation.set(-0.32, 0, 0);
  } else if (isMoving) {
    state.walkCycle += dt * (isUlt ? 15.5 : 12.5);
    const stride = Math.sin(state.walkCycle);
    bg.position.y = Math.abs(stride) * 0.085;
    bg.rotation.x = 0.12;
    if (skirt) skirt.rotation.set(0.08, 0, stride * 0.075);
    if (hair) hair.rotation.set(0.16 + Math.abs(stride) * 0.12, 0, -stride * 0.05);
    p.leftLeg.rotation.set(stride * 0.62, 0, 0);
    p.rightLeg.rotation.set(-stride * 0.62, 0, 0);
    p.leftArm.rotation.set(-stride * 0.65, 0, -0.14);
    p.rightArm.rotation.set(-0.55 + stride * 0.42, 0, 0.18);
  } else {
    bg.position.y = Math.sin(elapsed * 3.0) * 0.025;
    if (hair) hair.rotation.set(0.04 + Math.sin(elapsed * 2.4) * 0.025, 0, 0);
    p.leftLeg.rotation.set(0, 0, 0);
    p.rightLeg.rotation.set(0, 0, 0);
    p.leftArm.rotation.set(-0.18, 0, -0.12);
    p.rightArm.rotation.set(-0.48 + Math.sin(elapsed * 3.0) * 0.05, 0, 0.16);
  }

  // Expressive combat attack overlays (Pink Plastic Slipper Slap & High Kick — blends smoothly with running legs!)
  if (state.slapAnim > 0) {
    const prog = 1 - state.slapAnim / SLAP_ANIM_DUR;
    const swing = Math.sin(prog * Math.PI);
    const side = state.combo % 2 === 1 ? 1 : -1;
    bg.rotation.y = swing * 0.48 * side;
    if (hair) hair.rotation.z = -swing * 0.16 * side;
    p.rightArm.rotation.set(-1.35 - swing * 0.68, swing * 0.9 * side, 0.32 + swing * 0.92 * side);
    p.leftArm.rotation.set(-0.5, 0, -0.45 * swing);
  }
  if (state.kickAnim > 0) {
    const prog = 1 - state.kickAnim / KICK_ANIM_DUR;
    const thrust = Math.sin(prog * Math.PI);
    bg.rotation.x = -thrust * 0.24;
    if (skirt) skirt.rotation.x = -thrust * 0.24;
    if (hair) hair.rotation.x = 0.22 * thrust;
    p.rightLeg.rotation.set(-thrust * 1.55, 0, 0);
    p.leftLeg.rotation.set(thrust * 0.26, 0, 0);
    p.leftArm.rotation.set(-0.55, 0, -0.55 * thrust);
    p.rightArm.rotation.set(0.35 * thrust, 0, 0.45 * thrust);
  }
}

// ===== Main Animation Loop =====
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Ambient world animations: ceiling fans, pond shimmer, open/closing doors, guide arrows
  world.fans.forEach(f => { f.rotation.y += 3.8 * dt; });
  world.pondWater.material.emissiveIntensity = 0.16 + Math.sin(elapsed * 2.4) * 0.06;
  world.doorPondWater.material.emissiveIntensity = 0.2 + Math.sin(elapsed * 2.8 + 1.0) * 0.06;
  if (world.arrows.visible) {
    world.arrows.children.forEach((a, i) => {
      a.position.y = 0.08 + Math.sin(elapsed * 6 - i * 0.9) * 0.04;
    });
  }
  const targetDoorAngle = state.doorOpen ? 1.85 : state.verdictDoorTarget;
  if (Math.abs(state.doorAngle - targetDoorAngle) > 0.01) {
    const step = (targetDoorAngle > state.doorAngle ? 5.6 : -4.2) * dt;
    state.doorAngle = targetDoorAngle > state.doorAngle
      ? Math.min(targetDoorAngle, state.doorAngle + step)
      : Math.max(targetDoorAngle, state.doorAngle + step);
    world.doors.left.rotation.y = -state.doorAngle;
    world.doors.right.rotation.y = state.doorAngle;
  }

  // Cooldowns & timers
  state.slapCd = Math.max(0, state.slapCd - dt);
  state.kickCd = Math.max(0, state.kickCd - dt);
  state.throwCd = Math.max(0, state.throwCd - dt);
  state.dodgeCd = Math.max(0, state.dodgeCd - dt);
  state.dodgeTimer = Math.max(0, state.dodgeTimer - dt);
  state.slapAnim = Math.max(0, state.slapAnim - dt);
  state.kickAnim = Math.max(0, state.kickAnim - dt);
  state.shakeTime = Math.max(0, state.shakeTime - dt);

  if (state.comboResetTimer > 0) {
    state.comboResetTimer -= dt;
    if (state.comboResetTimer <= 0) state.combo = 0;
  }

  // Cooldown radial/curtain overlays on action buttons (synced with halved attack cooldowns!)
  dom.btnThrow.querySelector('.cd-mask').style.transform = `scaleY(${boomerang.active ? 1 : Math.min(1, state.throwCd / THROW_CD)})`;
  dom.btnKick.querySelector('.cd-mask').style.transform = `scaleY(${Math.min(1, state.kickCd / KICK_CD)})`;
  dom.btnDodge.querySelector('.cd-mask').style.transform = `scaleY(${Math.min(1, state.dodgeCd / 0.85)})`;

  // Verdict Newspaper auto-advance timer & choreographed 3D verdict scene!
  if (state.phase === 'VERDICT') {
    if (state.verdictScene) {
      updateVerdictScene(dt, elapsed);
    }
    if (state.newsDelayTimer > 0) {
      state.newsDelayTimer -= dt;
      if (state.newsDelayTimer <= 0) {
        dom.newsOverlay.classList.remove('hidden');
      }
    }
    state.verdictTimer -= dt;
    const totalDur = (state.verdictScene && state.verdictScene.type === 'expel')
      ? 10.2
      : (state.verdictScene && state.verdictScene.type === 'free' ? 8.6 : 8.4);
    dom.newsTimerFill.style.transform = `scaleX(${Math.max(0, state.verdictTimer / totalDur)})`;
    if (state.verdictTimer <= 0) {
      advanceAfterVerdict();
    }
  }

  // Lunge QTE timeout (invincible teacher automatically shoves them back with a funny message!)
  if (state.phase === 'LUNGE') {
    state.lungeTimer -= dt;
    if (state.lungeTimer <= 0) {
      repelPodiumLunge();
    }
  }

  // Brawl movement, timer, and Teacher Ultimate storm!
  let brawlMoveVec = new THREE.Vector3();
  if (state.phase === 'BRAWL_ACT1' || state.phase === 'BRAWL_ACT2') {
    // Keyboard orbit camera look
    const turnRate = 2.4 * state.lookSensitivity;
    if (keys['ArrowLeft']) state.targetYaw += turnRate * dt;
    if (keys['ArrowRight']) state.targetYaw -= turnRate * dt;

    // Smooth touch-flick inertia when thumb lifts after a quick swipe!
    if (!lookDrag.active && Math.abs(state.lookVelYaw) > 0.04) {
      state.targetYaw += state.lookVelYaw * dt;
      state.lookVelYaw *= Math.exp(-8.5 * dt);
    } else if (!lookDrag.active) {
      state.lookVelYaw = 0;
    }

    // Gently frame forward down the narrow corridor when sprinting from Classroom -> School Gate
    if (state.phase === 'BRAWL_ACT1' && state.playerPos.z > 6.4 && state.playerPos.z < 18.6 && !lookDrag.active && Math.abs(state.lookVelYaw) < 0.08) {
      state.targetYaw += wrapAngleDelta(0 - state.targetYaw) * Math.min(1, 2.2 * dt);
    }

    // Timer countdown toward 4:00 PM Sunset Clock-Out!
    state.brawlTimer -= dt;
    state.brawlElapsed += dt;
    updateBrawlHUD();
    if (state.brawlTimer <= 0) {
      triggerSunsetClockOut();
    }

    // Allow seamless continuous move+attack while holding Space or holding the Slap button (multi-touch!)
    if ((keys['Space'] || slapHold.active) && state.slapCd <= 0) {
      performSlipperSlap();
    }

    // Player movement & auto-vaulting over wooden classroom desks (Always 100% free — move & attack simultaneously!)
    if (state.dodgeTimer > 0) {
      state.playerPos.addScaledVector(state.dodgeDir, 12.5 * dt);
      brawlMoveVec.copy(state.dodgeDir);
    } else {
      const move = getMoveInputVector();
      brawlMoveVec.copy(move);
      const speed = state.ultActiveTimer > 0 ? 7.8 : 6.0;
      if (move.lengthSq() > 0.001) {
        state.playerPos.addScaledVector(move, speed * dt);
        // Check classroom desk auto-vault!
        if (state.phase === 'BRAWL_ACT1' && state.vaultY <= 0.05) {
          for (const box of world.deskBoxes) {
            if (Math.abs(state.playerPos.x - box.x) < box.hw && Math.abs(state.playerPos.z - box.z) < box.hd) {
              state.vaultVelY = 5.4;
              break;
            }
          }
        }
      }
    }
    clampPlayerToCampus(state.playerPos);

    // Vault vertical physics
    if (state.vaultY > 0 || state.vaultVelY !== 0) {
      state.vaultVelY -= 16 * dt;
      state.vaultY += state.vaultVelY * dt;
      if (state.vaultY <= 0) {
        state.vaultY = 0;
        state.vaultVelY = 0;
      }
    }

    // Active Teacher Ultimate Storm (Orbiting Green Contact Books — 綠色聯絡簿風暴!)
    if (state.ultActiveTimer > 0) {
      state.ultActiveTimer -= dt;
      ultOrbitGroup.position.set(state.playerPos.x, state.vaultY, state.playerPos.z);
      ultOrbitGroup.rotation.y += 7.2 * dt;
      ultBooks.forEach((book, idx) => {
        book.rotation.y += 3.6 * dt;
        book.position.y = 1.18 + Math.sin(elapsed * 7.5 + idx * 1.25) * 0.16;
      });
      fpRig.slipperInHand.visible = false;
      fpRig.goldenSlipperInHand.visible = !boomerang.active;

      state.ultHitTick -= dt;
      if (state.ultHitTick <= 0) {
        state.ultHitTick = 0.25;
        for (const n of state.npcs) {
          if (n.state === 'knocked' || n.state === 'frozen') continue;
          const d = n.pos.distanceTo(state.playerPos);
          if (d < 3.4) {
            const dir = new THREE.Vector3().subVectors(n.pos, state.playerPos).setY(0).normalize();
            hitEnemy(n, 2, dir.multiplyScalar(11).add(new THREE.Vector3(0, 5.2, 0)), 'ult', true);
          }
        }
      }
      updateUltButtonUI();
      if (state.ultActiveTimer <= 0) {
        dom.fxUltVig.classList.remove('active');
        ultOrbitGroup.visible = false;
        fpRig.goldenSlipperInHand.visible = false;
        fpRig.slipperInHand.visible = !boomerang.active;
        updateUltButtonUI();
      }
    }
  } else if (state.phase === 'DESK') {
    // Allow subtle looking around while seated
    if (keys['ArrowLeft']) state.targetYaw = Math.min(0.95, state.targetYaw + 1.6 * dt);
    if (keys['ArrowRight']) state.targetYaw = Math.max(-0.95, state.targetYaw - 1.6 * dt);
    if (!lookDrag.active && Math.abs(state.lookVelYaw) > 0.04) {
      state.targetYaw = Math.max(-0.95, Math.min(0.95, state.targetYaw + state.lookVelYaw * dt));
      state.lookVelYaw *= Math.exp(-9.5 * dt);
    } else if (!lookDrag.active) {
      state.lookVelYaw = 0;
    }
  }

  // Silky frame-rate-independent camera damping toward targetYaw / targetPitch (zero touch jitter!)
  const camEase = 1 - Math.exp(-22 * dt);
  state.yaw += (state.targetYaw - state.yaw) * camEase;
  state.pitch += (state.targetPitch - state.pitch) * camEase;

  // Update 3D Teacher Avatar animation in Third-Person Brawl & Ending Cutscenes
  const isMovingBrawl = isBrawlPhase() && brawlMoveVec.lengthSq() > 0.005;
  if (isBrawlPhase() || state.phase === 'CUTSCENE') {
    updateTeacherAvatar(dt, elapsed, isMovingBrawl, brawlMoveVec);
  }

  // Camera placement (skip during freeze-frame cutscene or active choreographed verdict scene!)
  if (state.phase !== 'CUTSCENE' && state.phase !== 'RESULT' && !(state.phase === 'VERDICT' && state.verdictScene)) {
    const shakeX = state.shakeTime > 0 ? (Math.random() - 0.5) * state.shakeAmp : 0;
    const shakeY = state.shakeTime > 0 ? (Math.random() - 0.5) * state.shakeAmp : 0;

    if (isBrawlPhase()) {
      // ===== THIRD-PERSON ACTION ORBIT CAMERA =====
      fpRig.root.visible = false;
      teacherAvatar.group.visible = true;

      const camPitch = Math.max(0.20, Math.min(0.78, state.pitch));
      const cosP = Math.cos(camPitch);
      const sinP = Math.sin(camPitch);
      const sinY = Math.sin(state.yaw);
      const cosY = Math.cos(state.yaw);

      const pivot = new THREE.Vector3(
        state.playerPos.x,
        1.32 + state.vaultY * 0.45,
        state.playerPos.z
      );
      // Unit vector pointing FROM teacher pivot BACK & UP toward camera
      const offsetDir = new THREE.Vector3(-sinY * cosP, sinP, -cosY * cosP);
      const desiredDist = state.phase === 'BRAWL_ACT2'
        ? (isMobileViewport ? 5.2 : 4.7)
        : (isMobileViewport ? 4.4 : 4.05);
      const camBounds = getThirdPersonCamBounds();
      const safeDist = computeThirdPersonCameraDist(pivot, offsetDir, desiredDist, camBounds);

      // Pull in quickly near walls; ease smoothly back out in open space
      const distRate = safeDist < state.camCurrentDist ? 24 : 10;
      state.camCurrentDist += (safeDist - state.camCurrentDist) * (1 - Math.exp(-distRate * dt));

      const closeLift = state.camCurrentDist < 1.3 ? (1.3 - state.camCurrentDist) * 0.65 : 0;
      const cx = Math.max(camBounds.minX, Math.min(camBounds.maxX, pivot.x + offsetDir.x * state.camCurrentDist));
      const cy = Math.max(camBounds.minY, Math.min(camBounds.maxY, pivot.y + offsetDir.y * state.camCurrentDist + closeLift));
      const cz = Math.max(camBounds.minZ, Math.min(camBounds.maxZ, pivot.z + offsetDir.z * state.camCurrentDist));

      camera.position.set(cx + shakeX, cy + shakeY, cz);
      camera.lookAt(
        state.playerPos.x + sinY * 0.9,
        1.16 + state.vaultY * 0.35,
        state.playerPos.z + cosY * 0.9
      );
    } else {
      // ===== FIRST-PERSON PODIUM / DESK CAMERA =====
      teacherAvatar.group.visible = false;
      const bob = Math.sin(elapsed * 1.8) * 0.012;
      const eyeHeight = 1.62;

      camera.position.set(
        state.playerPos.x + shakeX,
        eyeHeight + state.vaultY + bob + shakeY,
        state.playerPos.z
      );
      camera.rotation.order = 'YXZ';
      camera.rotation.y = state.yaw + Math.PI; // yaw=0 faces +Z (toward students & doors!)
      camera.rotation.x = state.pitch;
      camera.rotation.z = 0;

      fpRig.root.visible = (
        state.phase === 'LUNGE' ||
        state.slapAnim > 0 ||
        state.kickAnim > 0
      );

      if (state.slapAnim > 0) {
        const p = 1 - state.slapAnim / 0.28;
        const swing = Math.sin(p * Math.PI);
        const side = state.combo % 2 === 1 ? -1 : 1;
        fpRig.rightArm.position.set(0.45 - swing * 0.42 * side, -0.35 + swing * 0.14, -0.58 - swing * 0.26);
        fpRig.rightArm.rotation.set(-swing * 1.1, swing * 0.85 * side, swing * 0.7 * side);
      } else {
        fpRig.rightArm.position.set(0.45, -0.35 + Math.sin(elapsed * 2.5) * 0.014, -0.58);
        fpRig.rightArm.rotation.set(0, 0, 0);
      }

      if (state.kickAnim > 0) {
        const p = 1 - state.kickAnim / 0.36;
        const thrust = Math.sin(p * Math.PI);
        fpRig.kickLeg.visible = true;
        fpRig.kickLeg.position.set(0.14, -0.78 + thrust * 0.56, -0.32 - thrust * 0.55);
        fpRig.kickLeg.rotation.set(thrust * 0.35, 0, 0);
      } else {
        fpRig.kickLeg.visible = false;
      }
    }
  }

  updateBoomerang(dt);
  updateProjectiles(dt);
  updateNpcs(dt, elapsed);
  particles.update(dt);
  updateBubbles(dt);

  renderer.render(scene, camera);
}

// ===== Event Wiring =====

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Verdict buttons
dom.verdictBtns.forEach(btn => {
  btn.addEventListener('click', () => deliverVerdict(btn.dataset.verdict));
});
dom.btnGrill.addEventListener('click', handleGrillBanter);
dom.btnNextCase.addEventListener('click', advanceAfterVerdict);
dom.btnAdjourn.addEventListener('click', triggerPeacefulAdjourn);
dom.lungeBanner.addEventListener('click', repelPodiumLunge);
dom.btnGateRush.addEventListener('click', () => enterAct2SchoolGate(true));
dom.btnLeaveSeat.addEventListener('click', () => enterBrawlMode());

// Pre-Game Class Registration Form (Blank = Auto-Generate!)
function updateStartPreview() {
  if (!dom.startInputClass || !dom.startClassPreview) return;
  const cRaw = dom.startInputClass.value.trim().replace(/班+$/u, '');
  if (dom.quickClassChips) {
    dom.quickClassChips.forEach(ch => ch.classList.toggle('active', Boolean(cRaw) && ch.dataset.class === cRaw));
  }
  if (!cRaw) {
    dom.startClassPreview.textContent = '🎲 留白自動隨機分班';
    return;
  }
  dom.startClassPreview.textContent = `${cRaw}班`;
}
if (dom.startInputClass) {
  dom.startInputClass.addEventListener('input', updateStartPreview);
  dom.startInputClass.addEventListener('keydown', e => { if (e.key === 'Enter') startFromPreGame(); });
}
if (dom.quickClassChips && dom.quickClassChips.length > 0) {
  dom.quickClassChips.forEach(chip => {
    chip.addEventListener('click', () => {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      audio.ensureContext();
      audio.playGrillPop();
      if (dom.startInputClass) dom.startInputClass.value = chip.dataset.class || '';
      updateStartPreview();
    });
  });
}
if (dom.btnStartRandom) {
  dom.btnStartRandom.addEventListener('click', () => {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    audio.ensureContext();
    audio.playGrillPop();
    const cur = dom.startInputClass ? dom.startInputClass.value.trim().replace(/班+$/u, '') : '';
    const rnd = generateRandomClassName(cur);
    if (dom.startInputClass) dom.startInputClass.value = rnd.name;
    updateStartPreview();
  });
}
if (dom.btnStartGame) {
  dom.btnStartGame.addEventListener('click', startFromPreGame);
}

// Class Setup Modal (Custom Input OR Auto-Random Generator!)
function updateClassPreview() {
  const cRaw = dom.inputClass.value.trim().replace(/班+$/u, '');
  if (!cRaw) {
    dom.classPreview.textContent = '留白將自動隨機分班！';
    return;
  }
  dom.classPreview.textContent = `${SCHOOL_NAME}・${cRaw}班`;
}

dom.btnClassSetup.addEventListener('click', () => {
  audio.ensureContext();
  dom.inputClass.value = state.className;
  dom.classPreview.textContent = `${SCHOOL_NAME}・${state.classLabel}`;
  dom.classModal.classList.remove('hidden');
});
dom.inputClass.addEventListener('input', updateClassPreview);
dom.btnRandomClass.addEventListener('click', () => {
  audio.playGrillPop();
  const rnd = generateRandomClassName(dom.inputClass.value.trim().replace(/班+$/u, ''));
  dom.inputClass.value = rnd.name;
  dom.classPreview.textContent = `${SCHOOL_NAME}・${rnd.label}`;
});
dom.inputClass.addEventListener('keydown', e => { if (e.key === 'Enter') dom.btnApplyClass.click(); });
dom.btnApplyClass.addEventListener('click', () => {
  const clsObj = normalizeClassName(dom.inputClass.value);
  applyClassName(clsObj, true);
  dom.classModal.classList.add('hidden');
  showToast(`已切換至 ${SCHOOL_NAME}・${clsObj.label}！`);
});
dom.btnCloseClass.addEventListener('click', () => dom.classModal.classList.add('hidden'));

// 7-Subject Theme Filter
dom.subjectFilter.addEventListener('change', e => {
  audio.ensureContext();
  state.subjectFilter = e.target.value;
  buildCaseQueue();
  if (state.phase === 'DESK' || state.phase === 'VERDICT') {
    cleanupVerdictScene(false);
    state.phase = 'DESK';
    loadCurrentCase();
  }
  const label = state.subjectFilter === 'all' ? '全部 7 大主題（84 種場景）' : SUBJECT_META[state.subjectFilter].label;
  showToast(`已切換場景庫：${label}`);
});

// Combat buttons: fire IMMEDIATELY on pointerdown for true dual-thumb simultaneous Move + Attack on mobile (with click fallback for accessibility/tests!)
function bindActionButton(btn, fn, trackSlapHold = false) {
  let lastPointerDownAt = 0;
  btn.addEventListener('pointerdown', e => {
    e.stopPropagation();
    e.preventDefault();
    lastPointerDownAt = performance.now();
    if (trackSlapHold) {
      slapHold.active = true;
      slapHold.pointerId = e.pointerId;
    }
    fn();
  });
  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (performance.now() - lastPointerDownAt < 380) return;
    fn();
  });
}
bindActionButton(dom.btnSlap, () => performSlipperSlap(), true);
bindActionButton(dom.btnThrow, performSlipperThrow);
bindActionButton(dom.btnKick, performKick);
bindActionButton(dom.btnDodge, performDodge);
bindActionButton(dom.btnUlt, performTeacherUlt);

// Modals & Audio
dom.btnDossier.addEventListener('click', () => { audio.ensureContext(); dom.dossierModal.classList.remove('hidden'); });
dom.btnDossierInline.addEventListener('click', () => { audio.ensureContext(); dom.dossierModal.classList.remove('hidden'); });
dom.btnCloseDossier.addEventListener('click', () => dom.dossierModal.classList.add('hidden'));
dom.btnHelp.addEventListener('click', () => { audio.ensureContext(); dom.helpModal.classList.remove('hidden'); });
dom.btnCloseHelp.addEventListener('click', () => dom.helpModal.classList.add('hidden'));

dom.btnAudio.addEventListener('click', () => {
  audio.ensureContext();
  const nextMuted = !audio.muted;
  audio.setMuted(nextMuted);
  dom.btnAudio.setAttribute('aria-pressed', String(!nextMuted));
});
dom.sliderSfx.addEventListener('input', e => audio.setSfxVolume(Number(e.target.value) / 100));
dom.sliderBgm.addEventListener('input', e => audio.setBgmVolume(Number(e.target.value) / 100));
if (dom.sliderSens) {
  dom.sliderSens.value = String(Math.round(state.lookSensitivity * 100));
  if (dom.sensVal) dom.sensVal.textContent = `${state.lookSensitivity.toFixed(1)}x`;
  dom.sliderSens.addEventListener('input', e => {
    state.lookSensitivity = Math.max(0.5, Math.min(2.0, Number(e.target.value) / 100));
    if (dom.sensVal) dom.sensVal.textContent = `${state.lookSensitivity.toFixed(1)}x`;
    try { localStorage.setItem(SENS_STORAGE_KEY, String(state.lookSensitivity)); } catch { /* ignore */ }
  });
}

// Result card buttons ("隔天上班" returns cleanly to the main start page!)
dom.btnRestart.addEventListener('click', () => {
  audio.ensureContext();
  showPreGameClassPrompt();
});
dom.btnShare.addEventListener('click', () => {
  const txt = `【老師說了算｜${SCHOOL_NAME} ${state.classLabel}】稱號：${dom.resultTitle.textContent}｜已處理 ${state.handled} 件突發狀況｜粉紅拖鞋教訓 ${state.stats.koTotal} 人（踹進生態池 ${state.stats.pondDrops} 次）｜${dom.resultStrictLabel.textContent}！`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => showToast('已複製戰績到剪貼簿！')).catch(() => showToast(txt));
  } else {
    showToast('已整理好戰績文字！');
  }
});

// Keyboard shortcuts
window.addEventListener('keydown', e => {
  if (e.repeat && !['ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) return;
  keys[e.code] = true;

  // Close modals on Escape
  if (e.code === 'Escape') {
    dom.dossierModal.classList.add('hidden');
    dom.helpModal.classList.add('hidden');
    dom.classModal.classList.add('hidden');
    return;
  }

  // Never hijack typing inside inputs or during Pre-Game Start Overlay!
  if (state.phase === 'START' || (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'SELECT'))) {
    return;
  }

  if (!dom.dossierModal.classList.contains('hidden') || !dom.helpModal.classList.contains('hidden') || !dom.classModal.classList.contains('hidden') || !dom.resultModal.classList.contains('hidden')) {
    return;
  }

  // Desk phase numeric verdicts 1~5
  if (state.phase === 'DESK') {
    const idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
    if (idx !== -1) {
      deliverVerdict(VERDICT_KEYS[idx]);
      return;
    }
    if (e.code === 'KeyC') {
      triggerPeacefulAdjourn();
      return;
    }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
      enterBrawlMode();
      return;
    }
  } else if (state.phase === 'VERDICT') {
    if (e.code === 'KeyC') { triggerPeacefulAdjourn(); return; }
    if (e.code === 'Enter') { advanceAfterVerdict(); return; }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
      enterBrawlMode();
      return;
    }
  }

  if (e.code === 'Space') { e.preventDefault(); performSlipperSlap(); }
  else if (e.code === 'KeyE') { performSlipperThrow(); }
  else if (e.code === 'KeyF') { performKick(); }
  else if (e.code === 'KeyQ') { performDodge(); }
  else if (e.code === 'KeyR') { performTeacherUlt(); }
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
});
window.addEventListener('blur', () => {
  Object.keys(keys).forEach(k => { keys[k] = false; });
  slapHold.active = false;
  slapHold.pointerId = null;
});

// Canvas pointer drag (smooth mobile touch acceleration + flick inertia + true multi-touch isolation!)
dom.canvas.addEventListener('pointerdown', e => {
  if (state.phase === 'START') return;
  if (lookDrag.active || (joy.active && e.pointerId === joy.pointerId)) return;
  audio.ensureContext();
  if (e.button === 2) {
    performKick();
    return;
  }
  lookDrag.active = true;
  lookDrag.pointerId = e.pointerId;
  lookDrag.pointerType = e.pointerType || 'mouse';
  lookDrag.lastX = e.clientX;
  lookDrag.lastY = e.clientY;
  lookDrag.startX = e.clientX;
  lookDrag.startY = e.clientY;
  lookDrag.lastTime = performance.now();
  lookDrag.moved = false;
  state.lookVelYaw = 0;
  try { dom.canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
});

window.addEventListener('pointermove', e => {
  if (lookDrag.active && e.pointerId === lookDrag.pointerId) {
    const now = performance.now();
    const stepDt = Math.max(0.008, Math.min(0.06, (now - lookDrag.lastTime) / 1000));
    const dx = e.clientX - lookDrag.lastX;
    const dy = e.clientY - lookDrag.lastY;
    lookDrag.lastX = e.clientX;
    lookDrag.lastY = e.clientY;
    lookDrag.lastTime = now;

    const isTouch = lookDrag.pointerType === 'touch';
    const moveThreshold = isTouch ? 14 : 7;
    if (Math.hypot(e.clientX - lookDrag.startX, e.clientY - lookDrag.startY) > moveThreshold) {
      lookDrag.moved = true;
    }

    const userMult = state.lookSensitivity;
    const accel = isTouch ? (1 + Math.min(0.75, Math.abs(dx) / 28)) : 1.0;
    const sensX = (isTouch ? 0.0096 : 0.0046) * userMult * accel;
    const sensY = (isTouch ? 0.0052 : 0.0042) * userMult;
    const dYaw = -dx * sensX;

    if (state.phase === 'DESK' || state.phase === 'VERDICT') {
      state.targetYaw = Math.max(-0.95, Math.min(0.95, state.targetYaw + dYaw));
      state.targetPitch = Math.max(-0.34, Math.min(0.3, state.targetPitch - dy * sensY));
    } else if (state.phase === 'BRAWL_ACT1' || state.phase === 'BRAWL_ACT2') {
      state.targetYaw += dYaw;
      // 3rd-person orbit elevation: drag down raises camera overhead; drag up lowers behind shoulder
      state.targetPitch = Math.max(0.20, Math.min(0.78, state.targetPitch + dy * sensY));
    }

    if (isTouch) {
      const instVel = Math.max(-10, Math.min(10, dYaw / stepDt));
      state.lookVelYaw = state.lookVelYaw * 0.45 + instVel * 0.55;
    }
  }

  if (joy.active && e.pointerId === joy.pointerId) {
    updateJoystickFromEvent(e);
  }
});

function releasePointer(e, isCancel = false) {
  if (lookDrag.active && e.pointerId === lookDrag.pointerId) {
    const wasTouch = lookDrag.pointerType === 'touch';
    const didMove = lookDrag.moved;
    lookDrag.active = false;
    lookDrag.pointerId = null;
    if (isCancel || !didMove) {
      state.lookVelYaw = 0;
    }
    if (!isCancel && !didMove && (state.phase === 'DESK' || state.phase === 'VERDICT' || state.phase === 'BRAWL_ACT1' || state.phase === 'BRAWL_ACT2')) {
      // Raycast to see if player tapped directly on an NPC!
      const rect = dom.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const targets = state.npcs.filter(n => n.state !== 'knocked').map(n => n.char.group);
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj.parent && obj.parent !== scene) obj = obj.parent;
        const hitNpc = state.npcs.find(n => n.char.group === obj);
        if (hitNpc) {
          performSlipperSlap(hitNpc);
        }
      } else if (!wasTouch && (state.phase === 'BRAWL_ACT1' || state.phase === 'BRAWL_ACT2')) {
        // On desktop mouse, empty click swings slipper; on mobile touch, keep empty taps from fighting camera aim!
        performSlipperSlap();
      }
    }
  }

  if (slapHold.active && e.pointerId === slapHold.pointerId) {
    slapHold.active = false;
    slapHold.pointerId = null;
  }

  if (joy.active && e.pointerId === joy.pointerId) {
    joy.active = false;
    joy.pointerId = null;
    joy.dx = 0;
    joy.dy = 0;
    dom.joystickKnob.style.transform = 'translate(0px, 0px)';
  }
}

window.addEventListener('pointerup', e => releasePointer(e, false));
window.addEventListener('pointercancel', e => releasePointer(e, true));
dom.canvas.addEventListener('lostpointercapture', e => releasePointer(e, true));
dom.joystickBase.addEventListener('lostpointercapture', e => releasePointer(e, true));

dom.canvas.addEventListener('contextmenu', e => e.preventDefault());

// Virtual Joystick (pushing it during DESK immediately leaves the seat to brawl!)
function updateJoystickFromEvent(e) {
  const rect = dom.joystickBase.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = rect.width * 0.38;
  let dx = e.clientX - cx;
  let dy = e.clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  joy.dx = dx / maxR;
  joy.dy = dy / maxR;
  dom.joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;

  if ((state.phase === 'DESK' || state.phase === 'VERDICT') && dist > 10) {
    enterBrawlMode();
  }
}

dom.joystickBase.addEventListener('pointerdown', e => {
  e.stopPropagation();
  if (joy.active) return;
  audio.ensureContext();
  joy.active = true;
  joy.pointerId = e.pointerId;
  try { dom.joystickBase.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  updateJoystickFromEvent(e);
  if (state.phase === 'DESK' || state.phase === 'VERDICT') {
    enterBrawlMode();
  }
});

// Expose lightweight debug hook for automated verification tests
window.__FREE_TEACHER__ = {
  getState: () => ({
    phase: state.phase,
    act: state.act,
    schoolName: SCHOOL_NAME,
    classLabel: state.classLabel,
    totalCases: CLASSROOM_CASES.length,
    currentSubject: state.currentCase?.subject || null,
    handled: state.handled,
    goodJudgments: state.goodJudgments,
    complaint: state.complaint,
    koTotal: state.stats.koTotal,
    ultCharge: state.ultCharge,
    ultActive: state.ultActiveTimer > 0,
    doorOpen: state.doorOpen,
    brawlTimer: state.brawlTimer,
    endingType: state.endingType,
    caseId: state.currentCase?.id || null,
    npcCount: state.npcs.length,
    bossHp: state.bossActor ? state.bossActor.hp : null,
    pondDrops: state.stats.pondDrops,
    cameraMode: isBrawlPhase() ? 'third_person' : 'first_person',
    teacherVisible: teacherAvatar.group.visible,
    playerFacingYaw: Number(state.playerFacingYaw.toFixed(3)),
    camYaw: Number(state.yaw.toFixed(3)),
    enemyAoERadius: ENEMY_AOE_RADIUS,
    bossAoERadius: BOSS_AOE_RADIUS,
    slapCdConst: SLAP_CD,
    throwCdConst: THROW_CD,
    kickCdConst: KICK_CD,
    studentTauntCount: BRAWL_STUDENT_TAUNTS.length,
    studentApologyCount: COMBAT_TAUNTS.studentHit.length,
    bossHpWidth: dom.bossHpFill.style.width || ''
  }),
  triggerUltNow: () => {
    if (state.phase === 'DESK' || state.phase === 'VERDICT') enterBrawlMode();
    state.ultCharge = ULT_KO_COST;
    state.ultActiveTimer = 0;
    performTeacherUlt();
  },
  triggerClockOut: () => triggerSunsetClockOut(),
  forceAct2: () => {
    if (state.phase === 'DESK' || state.phase === 'VERDICT') enterBrawlMode();
    openClassroomDoors();
    enterAct2SchoolGate(true);
  },
  spawnBoss: () => {
    if (state.phase !== 'BRAWL_ACT2') {
      if (state.phase === 'DESK' || state.phase === 'VERDICT') enterBrawlMode();
      openClassroomDoors();
      enterAct2SchoolGate(true);
    }
    state.npcs.forEach(n => { if (!n.isBoss) n.state = 'knocked'; });
    spawnUltimateDinoBoss();
  }
};

// ===== Boot Game with Pre-Game Class Setup Overlay (Blank = Auto-Generate!) =====
window.__GAME_READY__ = true;
showPreGameClassPrompt();
animate();
if (window.__AUTO_START_QUEUED__) {
  window.__AUTO_START_QUEUED__ = false;
  if (dom.btnStartGame) dom.btnStartGame.textContent = '🔔 鐘響上課・進入教室！';
  startFromPreGame();
}
