export const ANIMALS = ['panda', 'fox', 'bunny', 'bear', 'cat'];
export const BAG_COLORS = [0xff6b6b, 0x4fa3ff, 0xffc94d, 0x6bcb77];

export function makeTextures(scene) {
  if (scene.textures.exists('star')) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  ANIMALS.forEach((k) => drawAnimal(g, k));
  BAG_COLORS.forEach((c, i) => drawBag(g, i, c));
  drawPassport(g);
  drawPass(g);
  drawStamp(g, 'stamp_ok', 0x2e9e4f);
  drawStamp(g, 'stamp_no', 0xe53935);
  drawMark(g, 'mark_ok', 0x2e9e4f, true);
  drawMark(g, 'mark_no', 0xe53935, false);
  drawStar(g);
  drawCloud(g);
  drawPlane(g);
  drawBelt(g);
  drawLock(g);
  g.destroy();
}

function drawAnimal(g, k) {
  const P = {
    panda: { head: 0xffffff, ear: 0x2b2b2b, shirt: 0x4fa3ff },
    fox:   { head: 0xff8a3d, ear: 0xff8a3d, shirt: 0x6bcb77 },
    bunny: { head: 0xf4ecff, ear: 0xf4ecff, shirt: 0xffc94d },
    bear:  { head: 0xb07a4a, ear: 0x8a5a33, shirt: 0xff6b6b },
    cat:   { head: 0x9aa5b1, ear: 0x9aa5b1, shirt: 0xb084f5 }
  }[k];
  g.clear();
  g.fillStyle(0x3d3d5c).fillRoundedRect(48, 150, 18, 20, 6).fillRoundedRect(74, 150, 18, 20, 6);
  g.fillStyle(P.shirt).fillRoundedRect(34, 104, 72, 56, 22);
  g.fillStyle(P.head).fillCircle(32, 128, 10).fillCircle(108, 128, 10);

  if (k === 'bunny') {
    g.fillStyle(P.ear).fillEllipse(50, 26, 24, 64).fillEllipse(90, 26, 24, 64);
    g.fillStyle(0xffb6d9).fillEllipse(50, 28, 12, 44).fillEllipse(90, 28, 12, 44);
  } else if (k === 'fox' || k === 'cat') {
    g.fillStyle(P.ear).fillTriangle(26, 56, 40, 10, 64, 38).fillTriangle(114, 56, 100, 10, 76, 38);
    g.fillStyle(k === 'fox' ? 0x2b2b2b : 0xffb6d9)
      .fillTriangle(34, 46, 41, 22, 54, 38).fillTriangle(106, 46, 99, 22, 86, 38);
  } else {
    g.fillStyle(P.ear).fillCircle(32, 40, 18).fillCircle(108, 40, 18);
    if (k === 'bear') g.fillStyle(0xe8c9a0).fillCircle(32, 40, 9).fillCircle(108, 40, 9);
  }

  g.fillStyle(P.head).fillCircle(70, 70, 44);
  if (k === 'panda') g.fillStyle(0x2b2b2b).fillEllipse(52, 68, 24, 30).fillEllipse(88, 68, 24, 30);
  if (k === 'fox') g.fillStyle(0xffffff).fillEllipse(70, 92, 56, 34);
  if (k === 'bear') g.fillStyle(0xe8c9a0).fillEllipse(70, 88, 40, 28);

  g.fillStyle(k === 'panda' ? 0xffffff : 0x2b2b2b).fillCircle(54, 68, 7).fillCircle(86, 68, 7);
  if (k === 'panda') g.fillStyle(0x2b2b2b).fillCircle(55, 69, 4).fillCircle(87, 69, 4);
  g.fillStyle(0xffffff).fillCircle(56, 65, 2.5).fillCircle(88, 65, 2.5);
  g.fillStyle(0xff9fb3, 0.7).fillCircle(44, 86, 7).fillCircle(96, 86, 7);
  g.fillStyle(0x2b2b2b).fillEllipse(70, 82, 12, 8);
  g.lineStyle(3, 0x2b2b2b);
  g.beginPath(); g.arc(64, 86, 6, 0.3, Math.PI - 0.3); g.strokePath();
  g.beginPath(); g.arc(76, 86, 6, 0.3, Math.PI - 0.3); g.strokePath();
  g.generateTexture('animal_' + k, 140, 172);
}

function drawBag(g, i, color) {
  g.clear();
  g.lineStyle(8, 0x444444).strokeRoundedRect(38, 4, 34, 26, 8);
  g.fillStyle(color).fillRoundedRect(8, 20, 94, 72, 14);
  g.fillStyle(0xffffff, 0.35).fillRect(30, 20, 10, 72).fillRect(70, 20, 10, 72);
  g.fillStyle(0xffe08a).fillRoundedRect(14, 40, 14, 20, 3);
  g.fillStyle(0x333333).fillCircle(24, 96, 6).fillCircle(86, 96, 6);
  g.generateTexture('bag_' + i, 110, 104);
}

function drawPassport(g) {
  g.clear();
  g.fillStyle(0x1f3a93).fillRoundedRect(0, 0, 110, 150, 10);
  g.lineStyle(4, 0xf4c542).strokeCircle(55, 65, 26).strokeEllipse(55, 65, 24, 52);
  g.beginPath(); g.moveTo(29, 65); g.lineTo(81, 65); g.strokePath();
  g.fillStyle(0xf4c542).fillRect(30, 112, 50, 8);
  g.generateTexture('passport_closed', 110, 150);
}

function drawPass(g) {
  g.clear();
  g.fillStyle(0xffffff).fillRoundedRect(0, 0, 160, 80, 10);
  g.fillStyle(0x4fa3ff).fillRoundedRect(0, 0, 160, 22, { tl: 10, tr: 10, bl: 0, br: 0 });
  g.fillStyle(0xffffff).fillTriangle(14, 11, 34, 6, 34, 16);
  g.fillStyle(0xdddddd).fillRect(14, 36, 60, 8).fillRect(14, 52, 44, 8);
  for (let i = 0; i < 10; i++) g.fillStyle(0x2b2b2b).fillRect(96 + i * 5, 34, (i % 3) + 1, 34);
  g.generateTexture('pass', 160, 80);
}

function drawStamp(g, key, color) {
  g.clear();
  g.fillStyle(0x8b5a2b).fillRoundedRect(38, 10, 24, 44, 8);
  g.fillStyle(color).fillCircle(50, 14, 14);
  g.fillStyle(0x555555).fillRoundedRect(14, 50, 72, 16, 6);
  g.fillStyle(color).fillRoundedRect(18, 64, 64, 14, 4);
  g.generateTexture(key, 100, 80);
}

function drawMark(g, key, color, ok) {
  g.clear();
  g.lineStyle(7, color, 0.9).strokeCircle(50, 50, 40);
  g.lineStyle(4, color, 0.6).strokeCircle(50, 50, 31);
  g.lineStyle(10, color, 0.95);
  g.beginPath();
  if (ok) { g.moveTo(32, 52); g.lineTo(46, 66); g.lineTo(70, 36); }
  else { g.moveTo(35, 35); g.lineTo(65, 65); g.moveTo(65, 35); g.lineTo(35, 65); }
  g.strokePath();
  g.generateTexture(key, 100, 100);
}

function drawStar(g) {
  g.clear();
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 8 : 19;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push({ x: 20 + Math.cos(a) * r, y: 20 + Math.sin(a) * r });
  }
  g.fillStyle(0xffd23f).fillPoints(pts, true);
  g.lineStyle(2, 0xe0a800).strokePoints(pts, true);
  g.generateTexture('star', 40, 40);
}

function drawCloud(g) {
  g.clear();
  g.fillStyle(0xffffff).fillCircle(40, 50, 28).fillCircle(75, 38, 34).fillCircle(110, 50, 28)
    .fillRect(40, 50, 70, 28);
  g.generateTexture('cloud', 150, 80);
}

function drawPlane(g) {
  g.clear();
  g.fillStyle(0x4fa3ff).fillTriangle(14, 36, 46, 36, 14, 4);
  g.fillStyle(0xffffff).fillRoundedRect(10, 32, 190, 40, 20);
  g.fillStyle(0x4fa3ff).fillRect(22, 56, 166, 6);
  g.fillStyle(0x7ec8ff);
  for (let i = 0; i < 7; i++) g.fillCircle(60 + i * 18, 46, 5);
  g.fillStyle(0x2b2b2b, 0.8).fillRoundedRect(176, 38, 16, 10, 4);
  g.fillStyle(0x3b82d6).fillTriangle(85, 56, 135, 56, 100, 88);
  g.generateTexture('plane', 220, 90);
}

function drawBelt(g) {
  g.clear();
  g.fillStyle(0x3b3b4f).fillRect(0, 0, 40, 34);
  g.fillStyle(0x5a5a78).fillRect(0, 4, 8, 26);
  g.fillStyle(0x2a2a38).fillRect(0, 0, 40, 4).fillRect(0, 30, 40, 4);
  g.generateTexture('belt', 40, 34);
}

function drawLock(g) {
  g.clear();
  g.lineStyle(8, 0x9e9e9e);
  g.beginPath(); g.arc(30, 30, 14, Math.PI, 0); g.strokePath();
  g.fillStyle(0xffb300).fillRoundedRect(8, 30, 44, 36, 8);
  g.fillStyle(0x5d4037).fillCircle(30, 44, 5).fillRect(28, 44, 4, 12);
  g.generateTexture('lock', 60, 70);
}