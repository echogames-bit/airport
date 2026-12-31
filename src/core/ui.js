import Phaser from 'phaser';
import { sfx } from './audio.js';
import { state, save } from './state.js';

export const FONT = '"Trebuchet MS", Verdana, system-ui, sans-serif';

export function enterScene(scene) {
  scene._leaving = false;
  scene.cameras.main.fadeIn(250, 255, 255, 255);
}

export function fadeTo(scene, key, data) {
  if (scene._leaving) return;
  scene._leaving = true;
  scene.cameras.main.fadeOut(250, 255, 255, 255);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}

export function button(scene, x, y, w, h, color, label, onTap) {
  const c = scene.add.container(x, y).setDepth(950);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.2).fillRoundedRect(-w / 2, -h / 2 + 6, w, h, h / 2);
  g.fillStyle(color).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  g.fillStyle(0xffffff, 0.25).fillRoundedRect(-w / 2 + 12, -h / 2 + 6, w - 24, h / 3, h / 6);
  c.add(g);
  if (label) {
    c.add(scene.add.text(0, 0, label, {
      fontFamily: FONT, fontSize: Math.round(h * 0.42) + 'px', color: '#ffffff',
      fontStyle: 'bold', stroke: '#2b2b2b', strokeThickness: 5
    }).setOrigin(0.5));
  }
  c.setSize(w, h).setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => {
    sfx.tap();
    scene.tweens.add({ targets: c, scale: 0.92, duration: 80, yoyo: true });
  });
  c.on('pointerup', () => onTap && onTap());
  return c;
}

export function backButton(scene, target = 'World') {
  const c = scene.add.container(44, 40).setDepth(950);
  const g = scene.add.graphics();
  g.fillStyle(0xffffff).fillCircle(0, 0, 28);
  g.lineStyle(4, 0x4fa3ff).strokeCircle(0, 0, 28);
  g.fillStyle(0x4fa3ff).fillTriangle(-14, 0, 2, -13, 2, 13).fillRect(0, -5, 14, 10);
  c.add(g);
  c.setSize(64, 64).setInteractive({ useHandCursor: true });
  c.on('pointerup', () => { sfx.tap(); fadeTo(scene, target); });
  return c;
}

export function starCounter(scene) {
  const c = scene.add.container(scene.scale.width - 70, 40).setDepth(950);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.25).fillRoundedRect(-56, -22, 112, 44, 22);
  const s = scene.add.image(-30, 0, 'star').setScale(0.9);
  const t = scene.add.text(-4, 0, String(state.stars), {
    fontFamily: FONT, fontSize: '26px', color: '#ffffff', fontStyle: 'bold'
  }).setOrigin(0, 0.5);
  c.add([g, s, t]);
  return {
    add(n = 1) {
      state.stars += n; save();
      t.setText(String(state.stars));
      scene.tweens.add({ targets: s, scale: 1.4, duration: 150, yoyo: true });
    }
  };
}

export function pulse(scene, obj, amount = 1.1) {
  const base = obj.scale;
  const tw = scene.tweens.add({
    targets: obj, scale: base * amount, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.inOut'
  });
  return { stop() { tw.stop(); obj.setScale(base); } };
}

export function wiggle(scene, obj) {
  scene.tweens.add({
    targets: obj, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 3,
    onComplete: () => obj.setAngle(0)
  });
}

export function hop(scene, obj) {
  const y = obj.y;
  scene.tweens.add({
    targets: obj, y: y - 30, duration: 180, yoyo: true, repeat: 1, ease: 'Quad.out',
    onComplete: () => (obj.y = y)
  });
}

export function walk(scene, obj, toX, onDone, duration = 1200) {
  const y = obj.y;
  const bob = scene.tweens.add({ targets: obj, y: y - 10, duration: 150, yoyo: true, repeat: -1 });
  scene.tweens.add({
    targets: obj, x: toX, duration, ease: 'Linear',
    onComplete: () => { bob.stop(); obj.y = y; onDone && onDone(); }
  });
}

// Ghost image showing where to drag something
export function dragHint(scene, key, from, to, scale = 1) {
  const g = scene.add.image(from.x, from.y, key).setAlpha(0.45).setScale(scale).setDepth(940);
  scene.tweens.add({
    targets: g, x: to.x, y: to.y, duration: 1000, ease: 'Sine.inOut',
    delay: 400, repeat: -1, repeatDelay: 500
  });
  let dead = false;
  return { destroy() { if (dead) return; dead = true; scene.tweens.killTweensOf(g); g.destroy(); } };
}

/**
 * Touch drag with finger offset. onDrop returns false to reject (object returns home).
 */
export function enableDrag(scene, obj, { target, radius = 90, lift = 40, onStart, onDrop }) {
  obj.off('dragstart').off('drag').off('dragend');
  const home = { x: obj.x, y: obj.y };
  const s0 = obj.scale;
  const d0 = obj.depth;
  const W = scene.scale.width, H = scene.scale.height;

  obj.setInteractive({ useHandCursor: true, draggable: true });

  obj.on('dragstart', () => {
    sfx.pick();
    obj.setDepth(1000);
    scene.tweens.add({ targets: obj, scale: s0 * 1.12, duration: 100 });
    onStart && onStart();
  });
  obj.on('drag', (p) => {
    obj.setPosition(Phaser.Math.Clamp(p.x, 0, W), Phaser.Math.Clamp(p.y - lift, 0, H));
  });
  obj.on('dragend', () => {
    scene.tweens.add({ targets: obj, scale: s0, duration: 100 });
    const t = typeof target === 'function' ? target() : target;
    const near = Phaser.Math.Distance.Between(obj.x, obj.y, t.x, t.y) <= radius;
    if (near && onDrop(obj) !== false) {
      if (obj.input) obj.removeInteractive();
      obj.setDepth(d0);
      return;
    }
    if (!near) sfx.fail();
    scene.tweens.add({
      targets: obj, x: home.x, y: home.y, duration: 320, ease: 'Back.out',
      onComplete: () => obj.setDepth(d0)
    });
  });
}

export function celebrate(scene, x, y) {
  sfx.success();
  const p = scene.add.particles(x, y, 'star', {
    speed: { min: 150, max: 380 }, scale: { start: 0.8, end: 0 },
    lifespan: 800, rotate: { min: 0, max: 360 }, gravityY: 300, emitting: false
  }).setDepth(980);
  p.explode(26);
  scene.time.delayedCall(1300, () => p.destroy());
}

export function endPanel(scene, { stars = 3, onAgain }) {
  const W = scene.scale.width, H = scene.scale.height;
  const overlay = scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.35)
    .setDepth(960).setInteractive();
  const g = scene.add.graphics().setDepth(961);
  g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 160, H / 2 - 130, 320, 260, 30);
  g.lineStyle(6, 0x4fa3ff).strokeRoundedRect(W / 2 - 160, H / 2 - 130, 320, 260, 30);
  for (let i = 0; i < 3; i++) {
    const s = scene.add.image(W / 2 + (i - 1) * 80, H / 2 - 55, 'star')
      .setDepth(962).setScale(0).setAlpha(i < stars ? 1 : 0.25);
    scene.tweens.add({ targets: s, scale: 1.7, delay: 200 + i * 200, duration: 300, ease: 'Back.out' });
  }
  const again = button(scene, W / 2 - 75, H / 2 + 60, 130, 64, 0x6bcb77, 'Again', onAgain);
  const home = button(scene, W / 2 + 75, H / 2 + 60, 130, 64, 0x4fa3ff, 'Home', () => fadeTo(scene, 'World'));
  again.setDepth(963); home.setDepth(963);
  return overlay;
}

export function drawRoom(scene, wallBottom, wallColor = 0xffe9c7, floorColor = 0xdfe6ee) {
  const W = scene.scale.width, H = scene.scale.height;
  const g = scene.add.graphics().setDepth(0);
  g.fillStyle(wallColor).fillRect(0, 0, W, wallBottom);
  g.fillStyle(0x000000, 0.06).fillRect(0, wallBottom - 10, W, 10);
  g.fillStyle(floorColor).fillRect(0, wallBottom, W, H - wallBottom);
  g.lineStyle(2, 0xffffff, 0.6);
  for (let x = 0; x < W; x += 48) { g.beginPath(); g.moveTo(x, wallBottom); g.lineTo(x, H); g.strokePath(); }
  for (let y = wallBottom; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.strokePath(); }
  return g;
}

export function sign(scene, x, y, text, color = 0x2f6fd6) {
  const g = scene.add.graphics().setDepth(1);
  g.fillStyle(color).fillRoundedRect(x - 85, y - 24, 170, 48, 14);
  scene.add.text(x, y, text, {
    fontFamily: FONT, fontSize: '22px', color: '#ffffff', fontStyle: 'bold'
  }).setOrigin(0.5).setDepth(2);
}