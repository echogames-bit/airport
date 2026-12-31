import { FONT, sign } from '../core/ui.js';

export const ROUNDS = 3;

export const PORTRAIT = {
  win: { x: 195, y: 250, w: 280, h: 300 },
  feet: 400,
  paxScale: 1.3,
  pp: { x: 195, y: 590 },
  stamps: [{ x: 100, y: 770, t: 'ok' }, { x: 290, y: 770, t: 'no' }],
  sign: { x: 195, y: 72 },
  dotsY: 118
};

export const LANDSCAPE = {
  win: { x: 155, y: 205, w: 230, h: 260 },
  feet: 335,
  paxScale: 1.0,
  pp: { x: 480, y: 200 },
  stamps: [{ x: 760, y: 120, t: 'ok' }, { x: 760, y: 290, t: 'no' }],
  sign: { x: 155, y: 40 },
  dotsY: 40
};

export function buildRoom(scene) {
  const L = scene.L;
  const W = scene.scale.width;
  const H = scene.scale.height;
  const g = scene.add.graphics().setDepth(0);

  if (scene.land) {
    g.fillStyle(0xd6ecff).fillRect(0, 0, 310, H);
    g.fillStyle(0xd7b48a).fillRect(310, 0, W - 310, H);
  } else {
    g.fillStyle(0xd6ecff).fillRect(0, 0, W, 430);
    g.fillStyle(0xd7b48a).fillRect(0, 430, W, H - 430);
  }

  const w = L.win;
  const x0 = w.x - w.w / 2;
  const y0 = w.y - w.h / 2;
  g.fillStyle(0x546e7a).fillRoundedRect(x0 - 10, y0 - 10, w.w + 20, w.h + 20, 18);
  g.fillStyle(0xfff3d6).fillRect(x0, y0, w.w, w.h);

  const m = scene.make.graphics({ add: false });
  m.fillStyle(0xffffff).fillRect(x0, y0, w.w, w.h);
  scene.mask = m.createGeometryMask();

  sign(scene, L.sign.x, L.sign.y, 'PASSPORT', 0x2f6fd6);

  const dx0 = (scene.land ? 470 : W / 2) - 30;
  scene.dots = [];
  for (let i = 0; i < ROUNDS; i++) {
    const dot = scene.add.circle(dx0 + i * 30, L.dotsY, 10, 0xffffff, 0.7);
    dot.setStrokeStyle(3, 0x2f6fd6).setDepth(10);
    scene.dots.push(dot);
  }

  scene.stampObjs = L.stamps.map((s) => {
    g.fillStyle(0x37474f).fillRoundedRect(s.x - 55, s.y + 22, 110, 26, 10);
    const img = scene.add.image(s.x, s.y, 'stamp_' + s.t);
    img.setDepth(8).setScale(1.15);
    img.setData('type', s.t);
    img.setData('home', { x: s.x, y: s.y });
    return img;
  });
}

export function buildBook(scene, x, y) {
  const c = scene.add.container(x, y).setDepth(9);
  const g = scene.add.graphics();
  g.fillStyle(0x1f3a93).fillRoundedRect(-176, -116, 352, 232, 14);
  g.fillStyle(0xfff8e7).fillRoundedRect(-168, -108, 166, 216, 8);
  g.fillStyle(0xfff8e7).fillRoundedRect(2, -108, 166, 216, 8);
  g.fillStyle(0xffffff).fillRect(-140, -78, 110, 120);
  g.fillStyle(0xcfe9ff).fillRect(-134, -72, 98, 108);
  g.lineStyle(3, 0xc9b48a).strokeRect(30, -55, 110, 110);
  c.add(g);

  scene.photoImg = scene.add.image(-85, 34, 'animal_' + scene.photo);
  scene.photoImg.setOrigin(0.5, 1).setScale(0.6);
  c.add(scene.photoImg);

  const title = scene.add.text(-85, -96, 'PASSPORT', {
    fontFamily: FONT, fontSize: '13px', color: '#1f3a93', fontStyle: 'bold'
  });
  title.setOrigin(0.5);
  c.add(title);

  scene.boxLocal = { x: 85, y: 0 };
  scene.boxWorld = { x: x + 85, y: y };
  return c;
}

// END OF FILE
