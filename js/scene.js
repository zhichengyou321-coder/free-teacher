import * as THREE from '../vendor/three.module.min.js?v=1.8';

// ===== Procedural Canvas Textures (Zero External Assets) =====

function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

function createWoodTexture(base = '#9a6437', grain = '#764823') {
  return makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 2 === 0 ? grain : 'rgba(255,235,205,0.12)';
      const y = (i * 6.5) % h;
      ctx.fillRect(0, y, w, 2 + (i % 3));
    }
    ctx.strokeStyle = 'rgba(40,20,8,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  });
}

function createTerrazzoTexture(repX = 6, repY = 6) {
  return makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d7d2c4';
    ctx.fillRect(0, 0, w, h);
    // Subtle tile grid lines (classic Taiwanese classroom/hallway terrazzo)
    ctx.strokeStyle = '#aba492';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
    ctx.stroke();

    const chips = ['#737067', '#a69d8b', '#52524e', '#ece7da', '#8e7c64', '#3f4a45'];
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = chips[i % chips.length];
      const x = (i * 73) % w;
      const y = (i * 139 + (i % 7) * 19) % h;
      const r = 1.2 + (i % 3) * 0.9;
      ctx.fillRect(x, y, r, r);
    }
  }, repX, repY);
}

function createChalkboardTexture(classLabel = '春風班', subjectLabel = '自然科', boardNote = '今日名言：老師腳上有藍白拖，說話請小心。') {
  return makeCanvasTex(1024, 384, (ctx, w, h) => {
    ctx.fillStyle = '#1b4735';
    ctx.fillRect(0, 0, w, h);
    // Chalk dust streaks
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.fillRect(30 + i * 40, 28 + (i % 5) * 45, 70, 50);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.38)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w - 190, 22);
    ctx.lineTo(w - 190, h - 22);
    ctx.stroke();

    ctx.fillStyle = 'rgba(248, 250, 245, 0.94)';
    ctx.font = 'bold 40px "Microsoft JhengHei", sans-serif';
    ctx.fillText(`日光國小 ${classLabel}・${subjectLabel}`, 44, 86, w - 250);

    ctx.font = 'bold 28px "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = 'rgba(254, 240, 138, 0.94)';
    ctx.fillText(`一、${boardNote}`, 50, 154, w - 258);
    ctx.fillStyle = 'rgba(248, 250, 245, 0.88)';
    ctx.fillText('二、聯絡簿記得給家長簽名（不准寫注音）', 50, 210, w - 258);
    ctx.fillStyle = 'rgba(252, 165, 165, 0.92)';
    ctx.fillText('三、上課搗蛋作亂 → 講桌前罰跪寫悔過書！', 50, 266, w - 258);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.88)';
    ctx.font = '24px "Microsoft JhengHei", sans-serif';
    ctx.fillText('今日提醒：老師腳上有粉紅塑膠拖鞋，說話請小心。', 50, 326, w - 258);

    // Right column: Duty student
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
    ctx.fillText('值日生', w - 148, 76);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px "Microsoft JhengHei", sans-serif';
    ctx.fillText('14 號', w - 145, 136);
    ctx.fillText('07 號', w - 145, 192);
    ctx.font = '22px "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = '#bbf7d0';
    ctx.fillText('今日重點：', w - 165, 258);
    ctx.fillText(subjectLabel, w - 165, 296, 150);
    ctx.fillText('四點下班', w - 165, 330);
  });
}

function createBulletinTexture() {
  return makeCanvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2d5a43';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7b4b2a';
    ctx.lineWidth = 14;
    ctx.strokeRect(0, 0, w, h);

    // Colorful paper posters
    const posters = [
      { x: 24, y: 24, w: 130, h: 190, bg: '#fef3c7', title: '榮譽榜', sub: '★ 乖寶寶' },
      { x: 174, y: 28, w: 150, h: 184, bg: '#dbeafe', title: '掃地分配', sub: '生態池：14號' },
      { x: 344, y: 24, w: 142, h: 190, bg: '#fee2e2', title: '班規公約', sub: '不准拉椅子' }
    ];
    posters.forEach(p => {
      ctx.fillStyle = p.bg;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#5c4028';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#7f1d1d';
      ctx.font = 'bold 26px "Microsoft JhengHei", sans-serif';
      ctx.fillText(p.title, p.x + 14, p.y + 42);
      ctx.fillStyle = '#2b1f14';
      ctx.font = 'bold 18px "Microsoft JhengHei", sans-serif';
      ctx.fillText(p.sub, p.x + 12, p.y + 92);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let l = 0; l < 4; l++) {
        ctx.fillRect(p.x + 14, p.y + 114 + l * 16, p.w - 28, 6);
      }
    });
  });
}

function createSignTexture(text, bg = '#1e3a2f', fg = '#fef3c7', border = '#a16207', w = 512, h = 128) {
  return makeCanvasTex(w, h, (ctx, cw, ch) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(8, Math.round(Math.min(cw, ch) * 0.06));
    const pad = ctx.lineWidth / 2 + 2;
    ctx.strokeRect(pad, pad, cw - pad * 2, ch - pad * 2);

    const lines = String(text).split('\n');
    const maxW = cw - pad * 2 - 26;
    const lineSlot = (ch - pad * 2 - 20) / lines.length;
    let fontSize = Math.floor(Math.min(lineSlot * 0.68, maxW / Math.max(...lines.map(l => l.length), 1) * 1.05));
    fontSize = Math.max(18, Math.min(fontSize, Math.floor(ch * 0.52)));

    ctx.fillStyle = fg;
    ctx.font = `900 ${fontSize}px "Microsoft JhengHei", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const startY = ch / 2 - ((lines.length - 1) * lineSlot) / 2;
    lines.forEach((line, i) => {
      ctx.fillText(line, cw / 2, startY + i * lineSlot + 1, maxW);
    });
  });
}

function createBrickTexture(repX = 6, repY = 2) {
  return makeCanvasTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#c9bca8';
    ctx.fillRect(0, 0, w, h);
    const bh = 28;
    const bw = 60;
    for (let row = 0; row < 5; row++) {
      const offset = (row % 2) * (bw / 2);
      for (let col = -1; col < 6; col++) {
        ctx.fillStyle = (row + col) % 3 === 0 ? '#a64d36' : '#96422c';
        ctx.fillRect(col * bw + offset + 3, row * bh + 3, bw - 5, bh - 5);
      }
    }
  }, repX, repY);
}

function createSlipperTopTexture(isGolden = false) {
  return makeCanvasTex(128, 256, (ctx, w, h) => {
    // Classic Taiwanese Pink Plastic Slipper footbed (粉紅色塑膠拖鞋)
    ctx.fillStyle = isGolden ? '#fef08a' : '#fbcfe8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = isGolden ? '#ec4899' : '#db2777';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, w - 18, h - 18);

    // Molded anti-slip pink plastic diamond/dot grip pattern
    ctx.fillStyle = isGolden ? 'rgba(236,72,153,0.28)' : 'rgba(219,39,119,0.24)';
    for (let y = 26; y < h - 24; y += 22) {
      for (let x = 24; x < w - 24; x += 22) {
        ctx.beginPath();
        ctx.arc(x, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Classic molded center heel ridge lines
    ctx.strokeStyle = isGolden ? 'rgba(217,119,6,0.4)' : 'rgba(236,72,153,0.35)';
    ctx.lineWidth = 4;
    for (let y = 166; y < h - 30; y += 14) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(w - 28, y);
      ctx.stroke();
    }
  });
}

function createContactBookTexture() {
  return makeCanvasTex(256, 340, (ctx, w, h) => {
    // Iconic Taiwanese Elementary School Green Contact Book (綠色家庭聯絡簿)
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#22c55e');
    grad.addColorStop(1, '#15803d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Dark-green book spine bar on left
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, 26, h);

    // Crisp white nostalgic border frame
    ctx.strokeStyle = '#dcfce7';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 16, w - 50, h - 32);

    // School header
    ctx.fillStyle = '#fef9c3';
    ctx.font = 'bold 24px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('日光國民小學', (w + 24) / 2, 56);

    // Cute sun emblem
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc((w + 24) / 2, 86, 13, 0, Math.PI * 2);
    ctx.fill();

    // Iconic Title Box: 家庭聯絡簿
    ctx.fillStyle = '#f0fdf4';
    ctx.fillRect(54, 112, w - 84, 116);
    ctx.strokeStyle = '#166534';
    ctx.lineWidth = 4;
    ctx.strokeRect(54, 112, w - 84, 116);

    ctx.fillStyle = '#14532d';
    ctx.font = 'bold 28px "Microsoft JhengHei", sans-serif';
    ctx.fillText('家 庭', (w + 24) / 2, 152);
    ctx.font = 'bold 40px "Microsoft JhengHei", sans-serif';
    ctx.fillText('聯絡簿', (w + 24) / 2, 206);

    // Student class & name fill lines at bottom
    ctx.fillStyle = '#dcfce7';
    ctx.font = 'bold 17px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('班級：＿＿＿＿', 58, 266);
    ctx.fillText('姓名：＿＿＿＿', 58, 298);
  });
}

export function makeFaceTexture(mood = 'normal', skin = '#f5cfa5') {
  return makeCanvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, w, h);

    // Subtle cheek blush
    ctx.fillStyle = mood === 'dizzy' ? 'rgba(239, 68, 68, 0.55)' : 'rgba(244, 114, 182, 0.22)';
    ctx.beginPath(); ctx.arc(32, 78, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(96, 78, 12, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#23170d';
    ctx.fillStyle = '#23170d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';

    if (mood === 'dizzy') {
      // X eyes + big red slap handprint/mark
      const drawX = (cx, cy) => {
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy - 10); ctx.lineTo(cx + 10, cy + 10);
        ctx.moveTo(cx + 10, cy - 10); ctx.lineTo(cx - 10, cy + 10);
        ctx.stroke();
      };
      drawX(40, 56);
      drawX(88, 56);
      // Wavy crying mouth
      ctx.beginPath();
      ctx.arc(64, 98, 13, Math.PI, 0);
      ctx.stroke();
      // Red slap mark on cheek
      ctx.fillStyle = 'rgba(220, 38, 38, 0.6)';
      ctx.beginPath(); ctx.ellipse(94, 78, 16, 11, -0.3, 0, Math.PI * 2); ctx.fill();
    } else if (mood === 'angry') {
      // Slanted angry eyebrows
      ctx.beginPath();
      ctx.moveTo(24, 38); ctx.lineTo(52, 49);
      ctx.moveTo(104, 38); ctx.lineTo(76, 49);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(40, 58, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(88, 58, 6.5, 0, Math.PI * 2); ctx.fill();
      // Shouting open mouth
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath(); ctx.ellipse(64, 92, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.stroke();
    } else if (mood === 'smug') {
      // Cheeky smirk
      ctx.beginPath();
      ctx.moveTo(26, 42); ctx.lineTo(52, 46);
      ctx.moveTo(76, 46); ctx.lineTo(102, 38);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(40, 58, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(88, 58, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(46, 88);
      ctx.quadraticCurveTo(68, 100, 86, 82);
      ctx.stroke();
    } else if (mood === 'happy') {
      // Ecstatic crescent ^ ^ happy eyes, rosy blush cheeks, wide cheering smile!
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(40, 60, 11, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(88, 60, 11, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      // Rosy joyful cheeks
      ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
      ctx.beginPath(); ctx.ellipse(26, 74, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(102, 74, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Big laughing open smile
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(64, 82, 16, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.stroke();
    } else if (mood === 'shock') {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(40, 56, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(88, 56, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#23170d';
      ctx.beginPath(); ctx.arc(40, 56, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(88, 56, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath(); ctx.ellipse(64, 93, 12, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      // Normal attentive / cheeky classroom look
      ctx.beginPath(); ctx.arc(40, 56, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(88, 56, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(28, 43); ctx.lineTo(50, 43);
      ctx.moveTo(78, 43); ctx.lineTo(100, 43);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(64, 84, 11, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  });
}

// ===== Iconic Taiwanese Pink Plastic Slipper (粉紅色塑膠拖鞋) =====

const slipperTexNormal = createSlipperTopTexture(false);
const slipperTexGold = createSlipperTopTexture(true);

export function makeSlipperMesh(scale = 1, isGolden = false) {
  const g = new THREE.Group();
  const pinkSoleMat = new THREE.MeshStandardMaterial({
    color: isGolden ? 0xf59e0b : 0xec4899,
    roughness: isGolden ? 0.22 : 0.34,
    metalness: isGolden ? 0.45 : 0.08,
    emissive: isGolden ? 0xd97706 : 0x9d174d,
    emissiveIntensity: isGolden ? 0.48 : 0.1
  });
  const pinkStrapMat = new THREE.MeshStandardMaterial({
    color: isGolden ? 0xf472b6 : 0xf472b6,
    roughness: 0.28,
    metalness: 0.08,
    emissive: isGolden ? 0xfacc15 : 0xdb2777,
    emissiveIntensity: isGolden ? 0.36 : 0.14
  });
  const ridgeMat = new THREE.MeshStandardMaterial({
    color: isGolden ? 0xfef08a : 0xfce7f3,
    roughness: 0.35,
    emissive: isGolden ? 0xf59e0b : 0x000000,
    emissiveIntensity: isGolden ? 0.3 : 0
  });
  const topMat = new THREE.MeshStandardMaterial({
    map: isGolden ? slipperTexGold : slipperTexNormal,
    roughness: 0.38,
    emissive: isGolden ? 0xd97706 : 0x831843,
    emissiveIntensity: isGolden ? 0.28 : 0.06
  });

  // Glossy pink PVC sole bottom
  const soleBottom = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.026, 0.36), pinkSoleMat);
  soleBottom.position.y = 0;
  g.add(soleBottom);

  // Soft-pink plastic footbed with molded anti-slip dots
  const soleTop = new THREE.Mesh(new THREE.BoxGeometry(0.156, 0.018, 0.35), topMat);
  soleTop.position.y = 0.02;
  g.add(soleTop);

  // Rounded toe & heel caps
  const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.042, 12), pinkSoleMat);
  toe.position.set(0, 0.01, -0.175);
  g.add(toe);
  const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.042, 12), pinkSoleMat);
  heel.position.set(0, 0.01, 0.175);
  g.add(heel);

  // Glossy pink plastic strap arch with molded accent ribs
  const strapArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.023, 8, 14, Math.PI),
    pinkStrapMat
  );
  strapArch.position.set(0, 0.03, -0.02);
  strapArch.scale.set(1.06, 0.86, 2.55);
  g.add(strapArch);

  const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.011, 0.024), ridgeMat);
  stripe1.position.set(0, 0.096, -0.05);
  g.add(stripe1);
  const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.011, 0.024), ridgeMat);
  stripe2.position.set(0, 0.096, 0.01);
  g.add(stripe2);

  g.scale.setScalar(scale);
  return g;
}

// ===== Iconic Taiwanese Elementary School Green Contact Book (綠色聯絡簿 — Teacher Ultimate Orbit!) =====

const contactBookTex = createContactBookTexture();

export function createContactBookMesh(scale = 1) {
  const g = new THREE.Group();
  const coverMat = new THREE.MeshStandardMaterial({
    map: contactBookTex,
    roughness: 0.45,
    emissive: 0x15803d,
    emissiveIntensity: 0.38
  });
  const spineMat = new THREE.MeshStandardMaterial({
    color: 0x14532d,
    roughness: 0.6,
    emissive: 0x052e16,
    emissiveIntensity: 0.25
  });
  const pagesMat = new THREE.MeshStandardMaterial({
    color: 0xfffef2,
    roughness: 0.72,
    emissive: 0xfef9c3,
    emissiveIntensity: 0.15
  });

  // BoxGeometry face order: +X (right pages), -X (left green spine), +Y (top pages), -Y (bottom pages), +Z (front cover), -Z (back cover)
  const book = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.62, 0.068),
    [pagesMat, spineMat, pagesMat, pagesMat, coverMat, coverMat]
  );
  book.castShadow = true;
  g.add(book);

  // Subtle glowing emerald aura edge so spinning green contact books pop vividly in chaos!
  const aura = new THREE.Mesh(
    new THREE.BoxGeometry(0.51, 0.67, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x86efac, transparent: true, opacity: 0.28 })
  );
  g.add(aura);

  g.scale.setScalar(scale);
  return g;
}

// ===== Low-Poly Articulated Character Builder =====

const phoneShieldTex = createSignTexture('1999\n錄影存證\n檢舉中!', '#0f172a', '#fde047', '#ef4444', 256, 384);
const bossShieldTex = createSignTexture('家長會長\nVIP 直播\n勿近!', '#581c87', '#fef08a', '#facc15', 256, 384);

export function createCharacter(cfg = {}) {
  const root = new THREE.Group();
  const scale = cfg.scale || 0.92;
  const skin = cfg.skin || '#f5cfa5';
  const shirt = cfg.shirt || '#3b82f6';
  const pants = cfg.pants || '#1e293b';
  const hair = cfg.hair || '#1c1917';

  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.82 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.7 });

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.13, 0.62, 0);
  const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.18), pantsMat);
  lLegMesh.position.y = -0.31;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);
  if (!cfg.barefoot) {
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 0.25), shoeMat);
    lShoe.position.set(0, -0.58, 0.04);
    leftLeg.add(lShoe);
  }
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.13, 0.62, 0);
  const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.18), pantsMat);
  rLegMesh.position.y = -0.31;
  rLegMesh.castShadow = true;
  rightLeg.add(rLegMesh);
  if (!cfg.barefoot) {
    const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 0.25), shoeMat);
    rShoe.position.set(0, -0.58, 0.04);
    rightLeg.add(rShoe);
  }
  bodyGroup.add(rightLeg);

  // Torso
  const torsoW = cfg.chubby ? 0.56 : 0.46;
  const torsoD = cfg.chubby ? 0.34 : 0.26;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(torsoW, 0.64, torsoD), shirtMat);
  torso.position.y = 0.94;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // School uniform collar or colleague lanyard
  if (cfg.lanyard) {
    const lan = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.2, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
    );
    lan.position.set(0, 0.92, torsoD / 2 + 0.02);
    bodyGroup.add(lan);
  } else if (cfg.category === 'naughty' || cfg.category === 'bad_student') {
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.06, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xfacc15 })
    );
    badge.position.set(0.12, 1.08, torsoD / 2 + 0.015);
    bodyGroup.add(badge);
  }

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-(torsoW / 2 + 0.09), 1.18, 0);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.14), shirtMat);
  lArmMesh.position.y = -0.22;
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);
  const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), skinMat);
  lHand.position.y = -0.5;
  leftArm.add(lHand);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(torsoW / 2 + 0.09, 1.18, 0);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.14), shirtMat);
  rArmMesh.position.y = -0.22;
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);
  const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), skinMat);
  rHand.position.y = -0.5;
  rightArm.add(rHand);
  bodyGroup.add(rightArm);

  // Designer bag for dinosaur parents
  if (cfg.bag) {
    const bagMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.24, 0.14),
      new THREE.MeshStandardMaterial({ color: cfg.isBoss ? 0xd97706 : 0x9d174d, roughness: 0.4, metalness: 0.25 })
    );
    bagMesh.position.set(0, -0.54, 0.08);
    leftArm.add(bagMesh);
  }

  // Head with multi-material face on +Z side
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0);
  bodyGroup.add(headGroup);

  const faceMats = {
    normal: new THREE.MeshStandardMaterial({ map: makeFaceTexture('normal', skin), roughness: 0.7 }),
    happy: new THREE.MeshStandardMaterial({ map: makeFaceTexture('happy', skin), roughness: 0.7 }),
    smug: new THREE.MeshStandardMaterial({ map: makeFaceTexture('smug', skin), roughness: 0.7 }),
    angry: new THREE.MeshStandardMaterial({ map: makeFaceTexture('angry', skin), roughness: 0.7 }),
    dizzy: new THREE.MeshStandardMaterial({ map: makeFaceTexture('dizzy', skin), roughness: 0.7 }),
    shock: new THREE.MeshStandardMaterial({ map: makeFaceTexture('shock', skin), roughness: 0.7 })
  };

  const headCubeMats = [skinMat, skinMat, hairMat, skinMat, faceMats.normal, hairMat];
  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), headCubeMats);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Hair / Hat styling
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.12, 0.41), hairMat);
  hairTop.position.y = 0.17;
  headGroup.add(hairTop);

  if (cfg.hat) {
    const capMat = new THREE.MeshStandardMaterial({ color: cfg.hat, roughness: 0.75 });
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.42), capMat);
    cap.position.y = 0.21;
    headGroup.add(cap);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.2), capMat);
    brim.position.set(0, 0.15, 0.24);
    headGroup.add(brim);
  } else if (cfg.curlyHair) {
    for (let i = -1; i <= 1; i++) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), hairMat);
      puff.position.set(i * 0.16, 0.21, -0.02);
      headGroup.add(puff);
    }
    const sideL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), hairMat);
    sideL.position.set(-0.22, 0.04, -0.02);
    headGroup.add(sideL);
    const sideR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), hairMat);
    sideR.position.set(0.22, 0.04, -0.02);
    headGroup.add(sideR);
  } else if (cfg.pigtails) {
    const tailL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 7), hairMat);
    tailL.position.set(-0.24, 0.08, -0.04);
    tailL.rotation.z = 0.45;
    headGroup.add(tailL);
    const tailR = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 7), hairMat);
    tailR.position.set(0.24, 0.08, -0.04);
    tailR.rotation.z = -0.45;
    headGroup.add(tailR);
  } else if (cfg.spiky) {
    for (let i = -1; i <= 1; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 5), hairMat);
      spike.position.set(i * 0.11, 0.28, 0.03);
      spike.rotation.x = 0.2;
      headGroup.add(spike);
    }
  }

  if (cfg.glasses || cfg.sunglasses) {
    const gMat = new THREE.MeshStandardMaterial({
      color: cfg.sunglasses ? 0x111827 : 0x334155,
      metalness: 0.4,
      roughness: 0.2
    });
    const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.03), gMat);
    lensL.position.set(-0.09, 0.02, 0.2);
    const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.03), gMat);
    lensR.position.set(0.09, 0.02, 0.2);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.03), gMat);
    bridge.position.set(0, 0.03, 0.2);
    headGroup.add(lensL, lensR, bridge);
  }

  // Floating golden halo for Angel students (天使學生)
  let haloRing = null;
  if (cfg.halo || cfg.category === 'angel') {
    haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.036, 8, 22),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.72,
        metalness: 0.65,
        roughness: 0.2
      })
    );
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.set(0, 0.39, 0);
    headGroup.add(haloRing);
  }

  // Boss crown / VIP headband + megaphone
  let megaHorn = null;
  if (cfg.isBoss) {
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.2, 0.13, 6),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.25, emissive: 0x92400e, emissiveIntensity: 0.35 })
    );
    crown.position.set(0, 0.34, 0);
    headGroup.add(crown);

    megaHorn = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.38, 10),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, emissive: 0x7f1d1d, emissiveIntensity: 0.2 })
    );
    megaHorn.rotation.x = -Math.PI / 2;
    megaHorn.position.set(0, -0.45, 0.24);
    rightArm.add(megaHorn);
  }

  // Phone / 1999 Complaint Shield for Dinosaur Parent Squad & Boss
  let phoneShield = null;
  if (cfg.hasShield) {
    phoneShield = new THREE.Group();
    const shieldMat = new THREE.MeshStandardMaterial({
      map: cfg.isBoss ? bossShieldTex : phoneShieldTex,
      roughness: 0.35,
      emissive: cfg.isBoss ? 0x581c87 : 0x1e293b,
      emissiveIntensity: 0.35
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.15, 0.08), shieldMat);
    board.castShadow = true;
    phoneShield.add(board);

    const aura = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 1.22, 0.1),
      new THREE.MeshBasicMaterial({ color: cfg.isBoss ? 0xfacc15 : 0x38bdf8, transparent: true, opacity: 0.22 })
    );
    phoneShield.add(aura);
    phoneShield.position.set(0, 0.92, 0.45);
    bodyGroup.add(phoneShield);
  }

  // Orbiting comic stars when dizzy/KO'd (attached to root so they stay UPRIGHT even when lying flat on the floor!)
  const starsGroup = new THREE.Group();
  starsGroup.position.set(0, 1.92, 0);
  starsGroup.visible = false;
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.35
  });
  const starOrbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.4, 0.018, 6, 24),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.65 })
  );
  starOrbitRing.rotation.x = Math.PI / 2;
  starsGroup.add(starOrbitRing);
  for (let i = 0; i < 5; i++) {
    const starUnit = new THREE.Group();
    const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), starMat);
    const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), starMat);
    s2.rotation.y = Math.PI / 4;
    s2.rotation.z = Math.PI / 4;
    starUnit.add(s1, s2);
    const a = (i / 5) * Math.PI * 2;
    starUnit.position.set(Math.cos(a) * 0.4, (i % 2) * 0.06, Math.sin(a) * 0.4);
    starsGroup.add(starUnit);
  }
  root.add(starsGroup);

  root.scale.setScalar(scale);

  return {
    group: root,
    bodyGroup,
    parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, headMesh, phoneShield, starsGroup, megaHorn, haloRing },
    height: 1.85 * scale,
    setMood(mood) {
      headMesh.material[4] = faceMats[mood] || faceMats.normal;
    },
    setShield(up) {
      if (!phoneShield) return;
      phoneShield.visible = up;
      if (up) {
        rightArm.rotation.x = -1.1;
        leftArm.rotation.x = -1.1;
      } else {
        rightArm.rotation.x = 0.25;
        leftArm.rotation.x = 0.25;
      }
    },
    setDizzyStars(show, x = 0, y = 1.92, z = 0, starScale = 1) {
      starsGroup.visible = show;
      starsGroup.position.set(x, y, z);
      starsGroup.scale.setScalar(starScale);
    }
  };
}

// ===== First-Person Teacher Rig (Blouse Hands + Pink Plastic Slipper + Kick Foot) =====

export function createFirstPersonRig(camera) {
  const root = new THREE.Group();
  camera.add(root);

  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5cfa5, roughness: 0.7 });

  // Left arm (resting near podium / balancing)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.42, -0.34, -0.52);
  const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.42), sleeveMat);
  lSleeve.position.z = 0.16;
  const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.12), skinMat);
  lHand.position.z = -0.07;
  leftArm.add(lSleeve, lHand);
  root.add(leftArm);

  // Right arm holding iconic Taiwanese pink plastic slipper
  const rightArm = new THREE.Group();
  rightArm.position.set(0.45, -0.35, -0.58);
  const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.38), sleeveMat);
  rSleeve.position.z = 0.15;
  const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.08, 0.1), skinMat);
  rHand.position.z = -0.06;

  const slipperInHand = makeSlipperMesh(0.64, false);
  slipperInHand.position.set(-0.02, 0.12, -0.09);
  slipperInHand.rotation.set(Math.PI / 2 - 0.18, 0.24, 0.14);

  const goldenSlipperInHand = makeSlipperMesh(0.84, true);
  goldenSlipperInHand.position.copy(slipperInHand.position);
  goldenSlipperInHand.rotation.copy(slipperInHand.rotation);
  goldenSlipperInHand.visible = false;

  rightArm.add(rSleeve, rHand, slipperInHand, goldenSlipperInHand);
  root.add(rightArm);

  // Right leg for Front Kick (用腳踹 — long skirt hem + ankle + pink plastic slipper!)
  const kickLeg = new THREE.Group();
  kickLeg.position.set(0.14, -0.78, -0.35);
  kickLeg.visible = false;
  const legAnkle = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.15, 0.42),
    skinMat
  );
  legAnkle.position.z = -0.08;
  const skirtCuff = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.24, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.8 })
  );
  skirtCuff.position.z = 0.22;
  const footSlipper = makeSlipperMesh(1.15, false);
  footSlipper.position.set(0, -0.02, -0.36);
  footSlipper.rotation.set(Math.PI / 2, 0, 0);
  kickLeg.add(legAnkle, skirtCuff, footSlipper);
  root.add(kickLeg);

  return {
    root,
    leftArm,
    rightArm,
    slipperInHand,
    goldenSlipperInHand,
    kickLeg
  };
}

// ===== Third-Person Playable 3D Female Teacher Avatar (Long Hair + Long Skirt + Pink Plastic Slippers!) =====

export function createTeacherAvatar() {
  const teacher = createCharacter({
    shirt: '#fff7ed',     // Warm cream blouse for crisp visual contrast behind long dark hair
    pants: '#f5cfa5',     // Skin-toned ankles peeking cleanly beneath the long skirt
    hair: '#2a1810',      // Glossy rich chestnut-brown long hair
    skin: '#f5cfa5',
    glasses: true,
    lanyard: true,
    barefoot: true,
    scale: 1.04
  });

  const hairMat = new THREE.MeshStandardMaterial({ color: 0x2a1810, roughness: 0.62 });
  const skirtMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.80 });
  const skirtTrimMat = new THREE.MeshStandardMaterial({ color: 0xfff1f2, roughness: 0.76 });
  const skirtPleatMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.82 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.38 });
  const ribbonDeepMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.36 });

  // ===== Flowing Long Female Hair (Bangs + Side Framing Locks + Multi-Tiered Back Hair Cascade + Pink Ribbon!) =====
  const head = teacher.parts.headGroup;

  // Soft front bangs framing forehead
  const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.11, 0.08), hairMat);
  bangs.position.set(0, 0.165, 0.185);
  head.add(bangs);

  // Side framing locks cascading past cheeks & shoulders
  [-0.215, 0.215].forEach(sx => {
    const sideLock = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.56, 0.26), hairMat);
    sideLock.position.set(sx, -0.10, -0.02);
    sideLock.castShadow = true;
    head.add(sideLock);
  });

  // Back long hair cascade group (pivoted cleanly behind head so it gently flows while running!)
  const hairCascade = new THREE.Group();
  hairCascade.position.set(0, 0.04, -0.205);
  const hairUpper = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.12), hairMat);
  hairUpper.position.set(0, -0.10, -0.02);
  hairUpper.castShadow = true;
  const hairMid = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.38, 0.11), hairMat);
  hairMid.position.set(0, -0.40, -0.045);
  hairMid.rotation.x = 0.08;
  hairMid.castShadow = true;
  const hairTips = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.24, 0.09), hairMat);
  hairTips.position.set(0, -0.65, -0.072);
  hairTips.rotation.x = 0.12;
  hairTips.castShadow = true;

  // Prominent 3D Pink Ribbon Bow on the back of her head (後腦杓粉色蝴蝶結 + 垂墜絲帶!)
  const pinkBowGroup = new THREE.Group();
  pinkBowGroup.position.set(0, -0.02, -0.098);
  const bowKnot = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.07, 0.055), ribbonDeepMat);
  const bowWingL = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.095, 0.05), ribbonMat);
  bowWingL.position.set(-0.095, 0.01, -0.005);
  bowWingL.rotation.set(0, 0.14, 0.22);
  const bowWingR = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.095, 0.05), ribbonMat);
  bowWingR.position.set(0.095, 0.01, -0.005);
  bowWingR.rotation.set(0, -0.14, -0.22);
  const bowTailL = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.19, 0.026), ribbonDeepMat);
  bowTailL.position.set(-0.055, -0.115, -0.014);
  bowTailL.rotation.set(0.08, 0, -0.24);
  const bowTailR = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.19, 0.026), ribbonDeepMat);
  bowTailR.position.set(0.055, -0.115, -0.014);
  bowTailR.rotation.set(0.08, 0, 0.24);
  pinkBowGroup.add(bowKnot, bowWingL, bowWingR, bowTailL, bowTailR);

  hairCascade.add(hairUpper, hairMid, hairTips, pinkBowGroup);
  head.add(hairCascade);

  // ===== Soft Cream Blouse Collar + Red Teacher Lanyard =====
  const collar = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.07, 0.29),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 })
  );
  collar.position.set(0, 1.24, 0);
  teacher.bodyGroup.add(collar);

  const strap = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.24, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 })
  );
  strap.position.set(0, 1.12, 0.15);
  teacher.bodyGroup.add(strap);

  // ===== Flared Pleated Long Skirt (長裙 — waist y=0.65 down to lower calves y=0.11!) =====
  const skirtGroup = new THREE.Group();
  skirtGroup.position.set(0, 0.65, 0);

  // Waistband sash + small gold buckle
  const waistband = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.08, 0.295), skirtPleatMat);
  waistband.position.set(0, 0.01, 0);
  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.055, 0.025),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.3 })
  );
  buckle.position.set(0, 0.01, 0.155);
  skirtGroup.add(waistband, buckle);

  // Graceful A-line flared long skirt body (scaled oval to drape smoothly over legs)
  const skirtBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.245, 0.375, 0.54, 16),
    skirtMat
  );
  skirtBody.position.set(0, -0.27, 0);
  skirtBody.scale.set(1.08, 1.0, 0.80);
  skirtBody.castShadow = true;
  skirtBody.receiveShadow = true;
  skirtGroup.add(skirtBody);

  // Classic crisp light hem band near the bottom of the long skirt
  const hemBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.358, 0.378, 0.05, 16),
    skirtTrimMat
  );
  hemBand.position.set(0, -0.50, 0);
  hemBand.scale.set(1.085, 1.0, 0.805);
  skirtGroup.add(hemBand);

  // Subtle vertical pleats around the long skirt for rich 3D silhouette
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pleat = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.50, 0.03), skirtPleatMat);
    const rx = Math.sin(a) * 0.325;
    const rz = Math.cos(a) * 0.245;
    pleat.position.set(rx, -0.28, rz);
    pleat.rotation.y = a;
    pleat.rotation.x = -0.18;
    skirtGroup.add(pleat);
  }
  teacher.bodyGroup.add(skirtGroup);

  // ===== Iconic Pink Plastic Slippers on BOTH Feet & Held in Right Hand! =====
  const footSlipperL = makeSlipperMesh(0.92, false);
  footSlipperL.position.set(0, -0.60, 0.06);
  teacher.parts.leftLeg.add(footSlipperL);
  const footSlipperR = makeSlipperMesh(0.92, false);
  footSlipperR.position.set(0, -0.60, 0.06);
  teacher.parts.rightLeg.add(footSlipperR);

  const slipperInHand = makeSlipperMesh(1.36, false);
  slipperInHand.position.set(0.06, -0.56, 0.22);
  slipperInHand.rotation.set(Math.PI / 2 - 0.12, 0.12, -0.15);
  teacher.parts.rightArm.add(slipperInHand);

  const goldenSlipperInHand = makeSlipperMesh(1.58, true);
  goldenSlipperInHand.position.copy(slipperInHand.position);
  goldenSlipperInHand.rotation.copy(slipperInHand.rotation);
  goldenSlipperInHand.visible = false;
  teacher.parts.rightArm.add(goldenSlipperInHand);

  // Subtle glowing floor ring so player ALWAYS spots the teacher instantly in chaotic brawls!
  const playerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.44, 0.56, 28),
    new THREE.MeshBasicMaterial({ color: 0xf472b6, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  playerRing.rotation.x = -Math.PI / 2;
  playerRing.position.y = 0.04;
  teacher.group.add(playerRing);

  teacher.group.visible = false;
  return {
    ...teacher,
    slipperInHand,
    goldenSlipperInHand,
    playerRing,
    skirtGroup,
    hairCascade
  };
}

// ===== Taiwanese Elementary School 3D Campus (Classroom -> Terrazzo Corridor -> School Gate & Eco Pond) =====

export function createCampusWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);

  const woodTex = createWoodTexture('#9b6538', '#754621');
  const darkWoodTex = createWoodTexture('#6b3f20', '#4a2811');
  const deskWoodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.68 });
  const terrazzoClassroom = new THREE.MeshStandardMaterial({ map: createTerrazzoTexture(7, 7), roughness: 0.85 });
  const terrazzoCorridor = new THREE.MeshStandardMaterial({ map: createTerrazzoTexture(3, 6), roughness: 0.85 });
  const plasterWallMat = new THREE.MeshStandardMaterial({ color: 0xf0ead8, roughness: 0.9 });
  const wainscotMat = new THREE.MeshStandardMaterial({ color: 0xb7c9b5, roughness: 0.85 }); // Classic Taiwanese sage-green lower wall!
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e4, roughness: 0.92 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x52606d, metalness: 0.45, roughness: 0.5 });

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xfff7e6, 0x6b5b47, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff3d6, 1.05);
  sunLight.position.set(-12, 18, 10);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 65;
  const d = 22;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);

  const classroomPoint = new THREE.PointLight(0xfff8e7, 0.6, 20);
  classroomPoint.position.set(0, 4.1, 0);
  scene.add(classroomPoint);

  const dayBg = new THREE.Color(0x9bd3f5);
  const sunsetBg = new THREE.Color(0xea6a2a);
  scene.background = dayBg.clone();
  scene.fog = new THREE.Fog(0x9bd3f5, 28, 72);

  // ======================================================
  // ZONE 1: FIVE-THREE CLASSROOM (X: -7..7, Z: -6.5..6.5)
  // ======================================================
  const classFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 13), terrazzoClassroom);
  classFloor.rotation.x = -Math.PI / 2;
  classFloor.receiveShadow = true;
  world.add(classFloor);

  const classCeiling = new THREE.Mesh(new THREE.PlaneGeometry(14, 13), ceilingMat);
  classCeiling.rotation.x = Math.PI / 2;
  classCeiling.position.y = 4.6;
  world.add(classCeiling);

  // Fluorescent light panels on ceiling
  const lightBarMat = new THREE.MeshBasicMaterial({ color: 0xfffef5 });
  [-3.2, 3.2].forEach(x => {
    [-2.5, 2.5].forEach(z => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.36), lightBarMat);
      bar.position.set(x, 4.55, z);
      world.add(bar);
    });
  });

  // Spinning ceiling fans (iconic Taiwanese classroom!)
  const fans = [];
  [-3.1, 3.1].forEach(x => {
    [0, 3.2].forEach(z => {
      const fanGroup = new THREE.Group();
      fanGroup.position.set(x, 4.2, z);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), metalMat);
      rod.position.y = 0.2;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 10), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
      fanGroup.add(rod, hub);
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9 });
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.02, 0.16), bladeMat);
        const angle = (b / 3) * Math.PI * 2;
        blade.position.set(Math.cos(angle) * 0.48, -0.02, Math.sin(angle) * 0.48);
        blade.rotation.y = -angle;
        fanGroup.add(blade);
      }
      world.add(fanGroup);
      fans.push(fanGroup);
    });
  });

  // Front Wall (Z = -6.5, behind teacher podium) + Green Chalkboard & Motto Plaque
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(14.2, 4.6, 0.3), plasterWallMat);
  frontWall.position.set(0, 2.3, -6.5);
  world.add(frontWall);

  const frontWainscot = new THREE.Mesh(new THREE.BoxGeometry(14, 1.25, 0.34), wainscotMat);
  frontWainscot.position.set(0, 0.62, -6.48);
  world.add(frontWainscot);

  const chalkboard = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 2.1, 0.12),
    new THREE.MeshStandardMaterial({ map: createChalkboardTexture(), roughness: 0.85 })
  );
  chalkboard.position.set(0, 2.35, -6.3);
  world.add(chalkboard);

  const chalkTray = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.12, 0.24), darkWoodMat);
  chalkTray.position.set(0, 1.26, -6.24);
  world.add(chalkTray);

  const mottoPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.62, 0.08),
    new THREE.MeshStandardMaterial({ map: createSignTexture('禮 義 廉 恥', '#5c1c18', '#fde68a', '#d97706') })
  );
  mottoPlaque.position.set(0, 3.85, -6.3);
  world.add(mottoPlaque);

  // Back Wall (Z = +6.5, facing teacher) with double doors opening to corridor!
  // Left & Right segments flanking doorway (doorway gap X: -1.65 .. +1.65, height 2.8)
  const backWallL = new THREE.Mesh(new THREE.BoxGeometry(5.35, 4.6, 0.3), plasterWallMat);
  backWallL.position.set(-4.325, 2.3, 6.5);
  world.add(backWallL);
  const backWallR = new THREE.Mesh(new THREE.BoxGeometry(5.35, 4.6, 0.3), plasterWallMat);
  backWallR.position.set(4.325, 2.3, 6.5);
  world.add(backWallR);
  const backWallTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 0.3), plasterWallMat);
  backWallTop.position.set(0, 3.7, 6.5);
  world.add(backWallTop);

  const backWainL = new THREE.Mesh(new THREE.BoxGeometry(5.3, 1.25, 0.34), wainscotMat);
  backWainL.position.set(-4.325, 0.62, 6.48);
  world.add(backWainL);
  const backWainR = new THREE.Mesh(new THREE.BoxGeometry(5.3, 1.25, 0.34), wainscotMat);
  backWainR.position.set(4.325, 0.62, 6.48);
  world.add(backWainR);

  // Back classroom Bulletin Boards & Honor Sign (clearly visible right in front of teacher!)
  const bulletinTex = createBulletinTexture();
  const bulletinMat = new THREE.MeshStandardMaterial({ map: bulletinTex, roughness: 0.85 });
  const bulletinL = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.65, 0.09), bulletinMat);
  bulletinL.position.set(-4.35, 2.35, 6.32);
  world.add(bulletinL);

  const bulletinR = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.65, 0.09), bulletinMat);
  bulletinR.position.set(4.35, 2.35, 6.32);
  world.add(bulletinR);

  // Green Exit / Classroom Sign above double doors
  const classSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.56, 0.1),
    new THREE.MeshStandardMaterial({ map: createSignTexture('春風班・往校門走廊', '#166534', '#fef9c3', '#ca8a04') })
  );
  classSign.position.set(0, 3.32, 6.32);
  world.add(classSign);

  // Double Classroom Doors (pivoting outward into corridor when busted open!)
  const doorWoodMat = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.65 });
  const frostedGlassMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65, roughness: 0.25 });

  function makeDoorLeaf(pivotX, width, side) {
    const pivot = new THREE.Group();
    pivot.position.set(pivotX, 0, 6.5);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(width, 2.76, 0.1), doorWoodMat);
    leaf.position.set(side * (width / 2), 1.38, 0);
    leaf.castShadow = true;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(width * 0.6, 1.05, 0.12), frostedGlassMat);
    glass.position.set(side * (width / 2), 1.85, 0);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.16), new THREE.MeshStandardMaterial({ color: 0xd4a373, metalness: 0.6 }));
    handle.position.set(side * (width - 0.18), 1.15, 0);
    pivot.add(leaf, glass, handle);
    world.add(pivot);
    return pivot;
  }

  const doorLeft = makeDoorLeaf(-1.62, 1.6, 1);
  const doorRight = makeDoorLeaf(1.62, 1.6, -1);

  // Side Walls (X = -7.0 & +7.0) with bright sunlit school windows!
  const skyPaneMat = new THREE.MeshBasicMaterial({ color: 0xdff4ff });
  [-7.0, 7.0].forEach(sideX => {
    const sign = Math.sign(sideX);
    // Bottom wall below windows
    const lowW = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.3, 13.2), wainscotMat);
    lowW.position.set(sideX, 0.65, 0);
    world.add(lowW);
    // Top wall above windows
    const topW = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.0, 13.2), plasterWallMat);
    topW.position.set(sideX, 4.1, 0);
    world.add(topW);
    // Pillars between 3 big classroom windows
    [-6.3, -2.1, 2.1, 6.3].forEach(pz => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.6, 0.52), plasterWallMat);
      col.position.set(sideX, 2.3, pz);
      world.add(col);
    });
    // Window panes + classic horizontal iron bars/blinds
    [-4.2, 0, 4.2].forEach(wz => {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 3.6), skyPaneMat);
      pane.position.set(sideX + sign * 0.05, 2.45, wz);
      world.add(pane);
      for (let b = 0; b < 4; b++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 3.6), metalMat);
        bar.position.set(sideX - sign * 0.06, 1.6 + b * 0.55, wz);
        world.add(bar);
      }
    });
  });

  // Teacher's Podium & Desk (Z = -3.7)
  const podiumBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 2.5), darkWoodMat);
  podiumBase.position.set(0, 0.12, -4.65);
  podiumBase.receiveShadow = true;
  world.add(podiumBase);

  const podiumDesk = new THREE.Group();
  podiumDesk.position.set(0, 0.24, -3.75);
  const deskBody = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.92, 0.86), darkWoodMat);
  deskBody.position.y = 0.46;
  deskBody.castShadow = true;
  deskBody.receiveShadow = true;
  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.03, 0.74),
    new THREE.MeshStandardMaterial({ color: 0x1e4d38, roughness: 0.9 })
  );
  deskMat.position.y = 0.935;
  // Props on teacher desk: textbook stack, chalk box, thermos mug!
  const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.24), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 }));
  book1.position.set(-0.82, 0.98, 0.05);
  const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.22), new THREE.MeshStandardMaterial({ color: 0xb91c1c }));
  book2.position.set(-0.8, 1.055, 0.06);
  const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 10), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.3 }));
  thermos.position.set(0.84, 1.06, -0.08);
  podiumDesk.add(deskBody, deskMat, book1, book2, thermos);
  world.add(podiumDesk);

  // Wooden Student Desks & Chairs (leaving center aisle X ∈ [-1.35, +1.35] open!)
  const deskBoxes = [];
  const deskCoords = [
    [-4.8, 0.3], [-2.75, 0.3], [2.75, 0.3], [4.8, 0.3],
    [-4.8, 2.25], [-2.75, 2.25], [2.75, 2.25], [4.8, 2.25],
    [-4.8, 4.2], [-2.75, 4.2], [2.75, 4.2], [4.8, 4.2]
  ];

  const legMetal = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.6 });
  deskCoords.forEach(([dx, dz]) => {
    const dg = new THREE.Group();
    dg.position.set(dx, 0, dz);

    // Classic Taiwanese elementary wooden desk top & drawer cubby
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.62), deskWoodMat);
    top.position.y = 0.72;
    top.castShadow = true;
    top.receiveShadow = true;
    const cubby = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 0.52), darkWoodMat);
    cubby.position.y = 0.62;
    dg.add(top, cubby);

    [[-0.5, -0.24], [0.5, -0.24], [-0.5, 0.24], [0.5, 0.24]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.06), deskWoodMat);
      leg.position.set(lx, 0.34, lz);
      dg.add(leg);
    });

    // Matching wooden chair behind desk (+Z side so students face teacher at -Z)
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.44), deskWoodMat);
    seat.position.set(0, 0.42, 0.56);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.38, 0.06), deskWoodMat);
    back.position.set(0, 0.64, 0.76);
    const cLeg = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.05), legMetal);
    cLeg.position.set(0, 0.21, 0.74);
    const cLegF = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.05), legMetal);
    cLegF.position.set(0, 0.21, 0.38);
    dg.add(seat, back, cLeg, cLegF);

    world.add(dg);
    deskBoxes.push({ x: dx, z: dz + 0.18, hw: 0.72, hd: 0.62 });
  });

  // ======================================================
  // ZONE 2: TERRAZZO CORRIDOR (X: -3.2..3.2, Z: 6.5..18.5)
  // ======================================================
  const corrFloor = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 12.2), terrazzoCorridor);
  corrFloor.rotation.x = -Math.PI / 2;
  corrFloor.position.set(0, 0.005, 12.5);
  corrFloor.receiveShadow = true;
  world.add(corrFloor);

  const corrCeil = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 12.2), ceilingMat);
  corrCeil.rotation.x = Math.PI / 2;
  corrCeil.position.set(0, 4.3, 12.5);
  world.add(corrCeil);

  // Corridor Left Wall (classroom wall + corridor notice board)
  const corrWallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.3, 12.0), plasterWallMat);
  corrWallL.position.set(-3.3, 2.15, 12.5);
  world.add(corrWallL);
  const corrWainL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.25, 12.0), wainscotMat);
  corrWainL.position.set(-3.28, 0.62, 12.5);
  world.add(corrWainL);

  // Corridor Right Open Balcony Parapet + Columns (open view to Doorway Ecological Pond in Z: 8.2..14.8!)
  const parapetNear = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.18, 1.7), plasterWallMat);
  parapetNear.position.set(3.3, 0.59, 7.35);
  world.add(parapetNear);
  const parapetFar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.18, 3.6), plasterWallMat);
  parapetFar.position.set(3.3, 0.59, 16.7);
  world.add(parapetFar);
  [7.9, 15.1].forEach(pz => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.3, 0.42), plasterWallMat);
    col.position.set(3.3, 2.15, pz);
    world.add(col);
  });

  // ===== DOORWAY OUTDOOR ECOLOGICAL POND (門外生態池，教室後門打開一眼就能看到！) =====
  // Positioned right outside the classroom doors (X: 0.7..5.5, Z: 8.8..14.2) while walkway runs cleanly on X: -3.2..+0.5!
  const doorPondBounds = { minX: 0.7, maxX: 5.5, minZ: 8.8, maxZ: 14.2 };
  const doorGardenGrass = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 8.6),
    new THREE.MeshStandardMaterial({ color: 0x5c8d45, roughness: 0.95 })
  );
  doorGardenGrass.rotation.x = -Math.PI / 2;
  doorGardenGrass.position.set(3.6, 0.01, 11.5);
  world.add(doorGardenGrass);

  const doorPondWater = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 5.2),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5a4,
      emissive: 0x0f766e,
      emissiveIntensity: 0.22,
      roughness: 0.18,
      metalness: 0.25,
      transparent: true,
      opacity: 0.9
    })
  );
  doorPondWater.rotation.x = -Math.PI / 2;
  doorPondWater.position.set(3.1, 0.09, 11.5);
  world.add(doorPondWater);

  const doorRimMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 });
  const dRimN = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.24, 0.34), doorRimMat);
  dRimN.position.set(3.1, 0.12, 8.85);
  const dRimS = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.24, 0.34), doorRimMat);
  dRimS.position.set(3.1, 0.12, 14.15);
  const dRimW = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 5.5), doorRimMat);
  dRimW.position.set(0.75, 0.12, 11.5);
  const dRimE = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 5.5), doorRimMat);
  dRimE.position.set(5.45, 0.12, 11.5);
  world.add(dRimN, dRimS, dRimW, dRimE);

  const doorPadMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });
  const doorLotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.6 });
  [[1.8, 10.2], [3.6, 10.7], [2.4, 12.6], [4.2, 12.9]].forEach(([lx, lz], idx) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 10), doorPadMat);
    pad.position.set(lx, 0.11, lz);
    world.add(pad);
    if (idx % 2 === 0) {
      const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.19, 6), doorLotusMat);
      lotus.position.set(lx, 0.2, lz);
      world.add(lotus);
    }
  });

  const dSignPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 6), darkWoodMat);
  dSignPost.position.set(4.55, 0.58, 8.75);
  const dPondSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.44, 0.07),
    new THREE.MeshStandardMaterial({ map: createSignTexture('門外生態池', '#14532d', '#fef08a', '#86efac', 256, 96) })
  );
  dPondSign.position.set(4.55, 1.2, 8.75);
  world.add(dSignPost, dPondSign);

  // Hanging corridor directional sign
  const corrSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.52, 0.08),
    new THREE.MeshStandardMaterial({ map: createSignTexture('↓ 校門口・生態池', '#1e3a8a', '#ffffff', '#93c5fd') })
  );
  corrSign.position.set(0, 3.45, 13.0);
  world.add(corrSign);

  // Glowing golden floor guide arrows (visible once doors burst open!)
  const arrows = new THREE.Group();
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  [7.8, 10.5, 13.5, 16.5].forEach(az => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.1, 3), arrowMat);
    cone.rotation.x = Math.PI / 2;
    cone.position.set(0, 0.06, az);
    arrows.add(cone);
  });
  arrows.visible = false;
  world.add(arrows);

  // ======================================================
  // ZONE 3: SCHOOL GATE COURTYARD & ECOLOGICAL POND (Z: 18.5..35.5)
  // ======================================================
  const yardGround = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 22),
    new THREE.MeshStandardMaterial({ color: 0xc2b9a7, roughness: 0.92 })
  );
  yardGround.rotation.x = -Math.PI / 2;
  yardGround.position.set(0, -0.01, 27.5);
  yardGround.receiveShadow = true;
  world.add(yardGround);

  // Red tile entry walkway straight to the School Gate
  const walkway = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 16.5),
    new THREE.MeshStandardMaterial({ color: 0xb97a57, roughness: 0.88 })
  );
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(0, 0.01, 26.8);
  walkway.receiveShadow = true;
  world.add(walkway);

  // Grass strips flanking courtyard
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x5c8d45, roughness: 0.95 });
  const grassL = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 16.5), grassMat);
  grassL.rotation.x = -Math.PI / 2;
  grassL.position.set(-7.2, 0.005, 26.8);
  world.add(grassL);

  const grassR = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 16.5), grassMat);
  grassR.rotation.x = -Math.PI / 2;
  grassR.position.set(7.4, 0.005, 26.8);
  world.add(grassR);

  // Iconic Taiwanese Red-Brick Perimeter Walls & School Gate Arch ("安安國民小學")
  const brickMat = new THREE.MeshStandardMaterial({ map: createBrickTexture(6, 2), roughness: 0.88 });
  const wallBackL = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.5, 0.5), brickMat);
  wallBackL.position.set(-7.6, 1.25, 34.8);
  world.add(wallBackL);
  const wallBackR = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.5, 0.5), brickMat);
  wallBackR.position.set(7.6, 1.25, 34.8);
  world.add(wallBackR);

  // Side yard fences
  const fenceL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.4, 17), brickMat);
  fenceL.position.set(-11.2, 1.2, 26.5);
  world.add(fenceL);
  const fenceR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.4, 17), brickMat);
  fenceR.position.set(11.2, 1.2, 26.5);
  world.add(fenceR);

  // School Gate Pillars + Overhead Arch Banner
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.78 });
  const gatePillarL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), pillarMat);
  gatePillarL.position.set(-3.4, 2.6, 34.6);
  gatePillarL.castShadow = true;
  const gatePillarR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), pillarMat);
  gatePillarR.position.set(3.4, 2.6, 34.6);
  gatePillarR.castShadow = true;
  world.add(gatePillarL, gatePillarR);

  const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.15, 1.0), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 }));
  gateBeam.position.set(0, 4.9, 34.6);
  world.add(gateBeam);

  const schoolNameSign = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.92, 0.16),
    new THREE.MeshStandardMaterial({ map: createSignTexture('日 光 國 民 小 學', '#7f1d1d', '#fef08a', '#f59e0b', 768, 128) })
  );
  schoolNameSign.position.set(0, 4.9, 34.05);
  world.add(schoolNameSign);

  // Outside-the-School-Gate Sidewalk & Street (for 強制退學 — really dragged OUT past the school gate!)
  const outsideSidewalk = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 4.5),
    new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.92 })
  );
  outsideSidewalk.rotation.x = -Math.PI / 2;
  outsideSidewalk.position.set(0, 0.015, 37.3);
  outsideSidewalk.receiveShadow = true;
  world.add(outsideSidewalk);

  const outsideRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 12),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.95 })
  );
  outsideRoad.rotation.x = -Math.PI / 2;
  outsideRoad.position.set(0, 0.0, 44.5);
  world.add(outsideRoad);

  // Yellow school-zone curb & crosswalk stripes right outside the 日光國民小學 gate
  const curbLine = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 0.28),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  curbLine.rotation.x = -Math.PI / 2;
  curbLine.position.set(0, 0.025, 39.45);
  world.add(curbLine);

  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (let i = -3; i <= 3; i++) {
    const zStripe = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 2.4), stripeMat);
    zStripe.rotation.x = -Math.PI / 2;
    zStripe.position.set(i * 1.25, 0.02, 41.4);
    world.add(zStripe);
  }

  // Also put school name sign on the OUTER side of the gate beam (visible if looking back from outside!)
  const schoolNameSignBack = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.92, 0.16),
    new THREE.MeshStandardMaterial({ map: createSignTexture('日 光 國 民 小 學', '#7f1d1d', '#fef08a', '#f59e0b', 768, 128) })
  );
  schoolNameSignBack.position.set(0, 4.9, 35.15);
  schoolNameSignBack.rotation.y = Math.PI;
  world.add(schoolNameSignBack);

  // Security Booth (警衛室) on left of gate
  const booth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 2.4), plasterWallMat);
  booth.position.set(-6.2, 1.4, 32.8);
  booth.castShadow = true;
  const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.3, 2.8), new THREE.MeshStandardMaterial({ color: 0x1e40af }));
  boothRoof.position.set(-6.2, 2.9, 32.8);
  const boothSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.4, 0.08),
    new THREE.MeshStandardMaterial({ map: createSignTexture('警 衛 室', '#1e3a8a', '#ffffff', '#60a5fa', 256, 80) })
  );
  boothSign.position.set(-6.2, 2.45, 31.55);
  world.add(booth, boothRoof, boothSign);

  // Campus trees (Taiwanese banyan-style low-poly trees)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3d24, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f6f3e, roughness: 0.85 });
  [[-8.8, 22.5], [-9.2, 28.5], [9.5, 32.5], [-5.2, 20.5]].forEach(([tx, tz]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 2.8, 7), trunkMat);
    trunk.position.set(tx, 1.4, tz);
    trunk.castShadow = true;
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.85, 0), leafMat);
    crown.position.set(tx, 3.6, tz);
    crown.castShadow = true;
    world.add(trunk, crown);
  });

  // ===== ECOLOGICAL POND (生態池) on Right of Courtyard =====
  // X: +4.6 .. +10.0, Z: +21.5 .. +30.5
  const pondBounds = { minX: 4.5, maxX: 10.1, minZ: 21.5, maxZ: 30.5 };
  const pondRimMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 });

  const pondWater = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 8.6),
    new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      emissive: 0x0f766e,
      emissiveIntensity: 0.18,
      roughness: 0.2,
      metalness: 0.25,
      transparent: true,
      opacity: 0.88
    })
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.set(7.3, 0.08, 26.0);
  world.add(pondWater);

  // Stone rim around pond
  const rimN = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 0.42), pondRimMat);
  rimN.position.set(7.3, 0.13, 21.6);
  const rimS = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 0.42), pondRimMat);
  rimS.position.set(7.3, 0.13, 30.4);
  const rimW = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 9.0), pondRimMat);
  rimW.position.set(4.55, 0.13, 26.0);
  const rimE = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 9.0), pondRimMat);
  rimE.position.set(10.05, 0.13, 26.0);
  world.add(rimN, rimS, rimW, rimE);

  // Lily pads & cute lotus flowers
  const padMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.6 });
  [[6.0, 23.2], [8.2, 24.5], [6.8, 26.8], [8.6, 28.4], [5.8, 28.9]].forEach(([lx, lz], idx) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 10), padMat);
    pad.position.set(lx, 0.1, lz);
    world.add(pad);
    if (idx % 2 === 0) {
      const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.2, 6), lotusMat);
      lotus.position.set(lx, 0.2, lz);
      world.add(lotus);
    }
  });

  // Eco Pond Wooden Warning Sign ("生態池・嚴禁跳水")
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 6), darkWoodMat);
  signPost.position.set(4.3, 0.65, 22.8);
  const pondSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.52, 0.08),
    new THREE.MeshStandardMaterial({ map: createSignTexture('生態池・嚴禁落水', '#14532d', '#fef08a', '#86efac', 320, 110) })
  );
  pondSign.position.set(4.3, 1.35, 22.8);
  pondSign.rotation.y = -Math.PI / 2;
  world.add(signPost, pondSign);

  // Sunset transition controller (for 4:00 PM Teacher Clock-Out ending!)
  function setSunset(t) {
    const clamped = Math.max(0, Math.min(1, t));
    scene.background.copy(dayBg).lerp(sunsetBg, clamped);
    scene.fog.color.copy(scene.background);
    sunLight.color.setHex(0xfff3d6).lerp(new THREE.Color(0xff7b29), clamped);
    sunLight.intensity = 1.05 - clamped * 0.15;
    hemiLight.color.setHex(0xfff7e6).lerp(new THREE.Color(0xffb36b), clamped);
  }

  // Dynamically update classroom 3D back-door sign & green chalkboard when class or subject changes!
  function updateClassVisuals(classLabel, subjectLabel = '自然科', boardNote = '老師腳上有粉紅塑膠拖鞋，說話請小心。') {
    const oldSignMap = classSign.material.map;
    classSign.material.map = createSignTexture(`${classLabel}・往校門走廊`, '#166534', '#fef9c3', '#ca8a04');
    classSign.material.needsUpdate = true;
    if (oldSignMap) oldSignMap.dispose();

    const oldBoardMap = chalkboard.material.map;
    chalkboard.material.map = createChalkboardTexture(classLabel, subjectLabel, boardNote);
    chalkboard.material.needsUpdate = true;
    if (oldBoardMap) oldBoardMap.dispose();
  }

  return {
    doors: { left: doorLeft, right: doorRight },
    fans,
    deskBoxes,
    pondBounds,
    pondWater,
    doorPondBounds,
    doorPondWater,
    arrows,
    podiumDesk,
    setSunset,
    updateClassVisuals
  };
}

// ===== Kneeling Repentance Letter & Pencil Props (for 罰跪寫悔過書) =====

export function createRepentanceLetterProps() {
  // Dynamic canvas for classic Taiwanese manuscript 「悔 過 書」 whose writing progressively fills in!
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const linesText = [
    '我錯了以後不敢了',
    '上課一定乖乖聽話',
    '絕對不再惹老師氣',
    '乖乖寫作業守校規',
    '保證痛改前非不再犯',
    '跪求老師原諒我！！'
  ];

  function drawLetter(writeProgress = 0) {
    // Wooden clipboard rim
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(0, 0, 256, 320);
    // Top metal clip
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(88, 4, 80, 18);
    ctx.fillStyle = '#475569';
    ctx.fillRect(108, 2, 40, 8);

    // Cream Taiwanese manuscript sheet (稿紙 / 悔過書)
    ctx.fillStyle = '#fdf8e8';
    ctx.fillRect(12, 22, 232, 286);

    // Double red border
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 30, 216, 270);
    ctx.lineWidth = 1;
    ctx.strokeRect(24, 34, 208, 262);

    // Bold title: 悔 過 書
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 34px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('悔 過 書', 128, 72);

    // Subtle red manuscript lines
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.32)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const y = 108 + i * 28;
      ctx.beginPath();
      ctx.moveTo(32, y);
      ctx.lineTo(224, y);
      ctx.stroke();
    }

    // Progressive dark handwriting strokes appearing as writeProgress goes 0 -> 1!
    const totalChars = linesText.reduce((acc, s) => acc + s.length, 0);
    let charsRemaining = Math.floor(Math.max(0, Math.min(1, writeProgress)) * totalChars);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 18px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'left';
    for (let row = 0; row < linesText.length; row++) {
      if (charsRemaining <= 0) break;
      const line = linesText[row];
      const count = Math.min(line.length, charsRemaining);
      const shown = line.slice(0, count);
      ctx.fillText(shown, 36, 102 + row * 28);
      charsRemaining -= count;
    }

    // Red reflection stamp once mostly written
    if (writeProgress > 0.72) {
      const alpha = Math.min(1, (writeProgress - 0.72) / 0.25);
      ctx.save();
      ctx.translate(182, 266);
      ctx.rotate(-0.18);
      ctx.strokeStyle = `rgba(185, 28, 28, ${alpha * 0.9})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(-38, -18, 76, 36);
      ctx.fillStyle = `rgba(185, 28, 28, ${alpha * 0.95})`;
      ctx.font = 'bold 16px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('深刻反省', 0, 6);
      ctx.restore();
    }
    tex.needsUpdate = true;
  }

  drawLetter(0.05);

  const paperMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.03, 0.7),
    [
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b }),
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b }),
      new THREE.MeshStandardMaterial({ color: 0x78350f }),
      new THREE.MeshStandardMaterial({ color: 0x78350f })
    ]
  );
  paperMesh.castShadow = true;

  // Classic Taiwanese yellow 2B hexagonal pencil with pink eraser cap
  const pencilGroup = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.34, 6),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
  );
  shaft.position.y = 0.2;
  const coneWood = new THREE.Mesh(
    new THREE.ConeGeometry(0.022, 0.065, 6),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.75 })
  );
  coneWood.rotation.x = Math.PI;
  coneWood.position.y = 0.0;
  const tipLead = new THREE.Mesh(
    new THREE.ConeGeometry(0.009, 0.028, 6),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  tipLead.rotation.x = Math.PI;
  tipLead.position.y = -0.022;
  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.035, 8),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.3 })
  );
  ferrule.position.y = 0.385;
  const capEraser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.04, 8),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.7 })
  );
  capEraser.position.y = 0.42;
  pencilGroup.add(shaft, coneWood, tipLead, ferrule, capEraser);
  pencilGroup.rotation.set(0.32, 0, -0.28);

  return {
    paperMesh,
    pencilGroup,
    updateWrite: drawLetter,
    dispose() {
      tex.dispose();
    }
  };
}

// ===== Red AoE Danger Zone Ring (Boss / Shield Squad Telegraphs) =====

export function createAoERing(radius = 2.0) {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.14, radius, 28),
    new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
  );
  outer.rotation.x = -Math.PI / 2;
  const fill = new THREE.Mesh(
    new THREE.CircleGeometry(radius - 0.14, 28),
    new THREE.MeshBasicMaterial({ color: 0xdc2626, side: THREE.DoubleSide, transparent: true, opacity: 0.34 })
  );
  fill.rotation.x = -Math.PI / 2;
  fill.scale.setScalar(0.05);
  g.add(outer, fill);
  g.position.y = 0.05;
  return { group: g, fill };
}

// ===== Deflectable Projectile Meshes (1999 Complaint Flyer / Handbag) =====

const flyerTex = createSignTexture('1999 投訴單', '#fef2f2', '#b91c1c', '#dc2626', 256, 160);

export function createProjectileMesh(type = 'flyer') {
  if (type === 'handbag') {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.44, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xbe185d, emissive: 0x831843, emissiveIntensity: 0.3, roughness: 0.35 })
    );
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.035, 6, 12, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6 })
    );
    handle.position.y = 0.22;
    g.add(body, handle);
    return g;
  }
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.42, 0.05),
    new THREE.MeshStandardMaterial({ map: flyerTex, emissive: 0x7f1d1d, emissiveIntensity: 0.28 })
  );
  return mesh;
}

// ===== Lightweight 3D Particle System (Stars, Pond Splash, Papers, Shockwaves) =====

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.rings = [];
    this.starGeo = new THREE.OctahedronGeometry(0.11, 0);
    this.dropGeo = new THREE.SphereGeometry(0.1, 6, 6);
    this.paperGeo = new THREE.BoxGeometry(0.24, 0.015, 0.3);
  }

  _spawn(geo, mat, pos, vel, life, spin = 5, gravity = 12) {
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(pos);
    this.scene.add(m);
    this.particles.push({ mesh: m, vel, life, maxLife: life, spin, gravity });
  }

  burstStars(pos, count = 10, color = 0xfacc15) {
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 4.5;
      const vel = new THREE.Vector3(Math.cos(a) * spd, 3 + Math.random() * 4, Math.sin(a) * spd);
      this._spawn(this.starGeo, mat, pos, vel, 0.55 + Math.random() * 0.25, 9, 10);
    }
  }

  burstSplash(pos, count = 22) {
    const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 4.2;
      const vel = new THREE.Vector3(Math.cos(a) * spd, 4.5 + Math.random() * 5.0, Math.sin(a) * spd);
      this._spawn(this.dropGeo, i % 3 === 0 ? whiteMat : mat, pos, vel, 0.75 + Math.random() * 0.35, 3, 14);
    }
    this.burstShockwave(new THREE.Vector3(pos.x, 0.14, pos.z), 0x7dd3fc, 2.6, 0.55);
  }

  burstPapers(pos, count = 14) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xfefce8, side: THREE.DoubleSide });
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 3.0;
      const vel = new THREE.Vector3(Math.cos(a) * spd, 2.8 + Math.random() * 3.2, Math.sin(a) * spd);
      this._spawn(this.paperGeo, mat, pos, vel, 1.1 + Math.random() * 0.4, 7, 3.2);
    }
  }

  burstShockwave(pos, color = 0xfacc15, maxRadius = 3.5, duration = 0.4) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.65, 24), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.copy(pos);
    this.scene.add(mesh);
    this.rings.push({ mesh, mat, life: duration, maxLife: duration, maxRadius });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.spin * dt;
      p.mesh.rotation.y += p.spin * 0.7 * dt;
      const s = Math.max(0.05, p.life / p.maxLife);
      p.mesh.scale.setScalar(s);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        r.mat.dispose();
        this.rings.splice(i, 1);
        continue;
      }
      const prog = 1 - r.life / r.maxLife;
      const sc = 0.4 + prog * r.maxRadius;
      r.mesh.scale.setScalar(sc);
      r.mat.opacity = (1 - prog) * 0.85;
    }
  }

  clear() {
    this.particles.forEach(p => this.scene.remove(p.mesh));
    this.rings.forEach(r => { this.scene.remove(r.mesh); r.mat.dispose(); });
    this.particles = [];
    this.rings = [];
  }
}
