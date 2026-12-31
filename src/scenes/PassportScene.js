import Phaser from 'phaser';
import { ANIMALS } from '../core/textures.js';
import { state, save } from '../core/state.js';
import { sfx } from '../core/audio.js';
import {
  FONT, enterScene, backButton, starCounter, sign, walk, hop, pulse, wiggle,
  enableDrag, celebrate, endPanel
} from '../core/ui.js';

const ROUNDS = 3;
const PORTRAIT = {
  win: { x: 195, y: 250, w: 280, h: 300 }, feet: 400, paxScale: 1.3,
  pp: { x: 195, y: 590 }, stamps: [{ x: 100, y: 770, t: 'ok' }, { x: 290, y: 770, t: 'no' }],
  sign: { x: 195, y: 72 }, dotsY: 118
};
const LANDSCAPE = {
  win: { x: 155, y: 205, w: 230, h: 260 }, feet: 335, paxScale: 1.0,
  pp: { x: 480, y: 200 }, stamps: [{ x: 760, y: 120, t: 'ok' }, { x: 760, y: 290, t: 'no' }],
  sign: { x: 155, y: 40 }, dotsY: 40
};

export default class PassportScene extends Phaser.Scene {
  constructor() { super('Passport'); }

  create() {
    enterScene(this);
    const W = this.scale.width, H = this.scale.height;
    this.land = W > H;
    this.L = this.land ? LANDSCAPE : PORTRAIT;
    this.round = 0;
    this.earned = 0;
    this.plan = Phaser.Utils.Array.Shuffle([true, true, false]);

    this.buildRoom();
    backButton(this);
    this.stars = starCounter(this);
    this.nextRound();
  }

  buildRoom() {
    const L = this.L, W = this.scale.width, H = this.scale.height;
    const g = this.add.graphics().setDepth(0);
    if (this.land) {
      g.fillStyle(0xd6ecff).fillRect(0, 0, 310, H);
      g.fillStyle(0xd7b48a).fillRect(310, 0, W - 310, H);
      g.fillStyle(0xb08a5e).fillRect(304, 0, 8, H);
    } else {
      g.fillStyle(0xd6ecff).fillRect(0, 0, W, 430);
      g.fillStyle(0xd7b48a).fillRect(0, 430, W, H - 430);
      g.fillStyle(0xb08a5e).fillRect(0, 424, W, 10);
    }

    // Booth window with masked interior
    const w = L.win, x0 = w.x - w.w / 2, y0 = w.y - w.h / 2;
    g.fillStyle(0x546e7a).fillRoundedRect(x0 - 10, y0 - 10, w.w + 20, w.h + 20, 18);
    g.fillStyle(0xfff3d6).fillRect(x0, y0, w.w, w.h);
    g.fillStyle(0xffe0a3).fillRect(x0, y0 + w.h * 0.65, w.w, w.h * 0.35);
    const m = this.make.graphics({ add: false });
    m.fillStyle(0xffffff).fillRect(x0, y0, w.w, w.h);
    this.mask = m.createGeometryMask();
    const glass = this.add.graphics().setDepth(7);
    glass.fillStyle(0xffffff, 0.12).fillRect(x0, y0, w.w, w.h);
    glass.fillStyle(0xffffff, 0.25).fillTriangle(x0 + 20, y0, x0 + 70, y0, x0 + 20, y0 + 60);

    sign(this, L.sign.x, L.sign.y, 'PASSPORT', 0x2f6fd6);

    // Progress dots
    const dx0 = (this.land ? 470 : W / 2) - 30;
    this.dots = [];
    for (let i = 0; i < ROUNDS; i++) {
      this.dots.push(this.add.circle(dx0 + i * 30, L.dotsY, 10, 0xffffff, 0.7)
        .setStrokeStyle(3, 0x2f6fd6).setDepth(10));
    }

    // Ink pads + stamps
    this.stampObjs = L.stamps.map((s) => {
      g.fillStyle(0x37474f).fillRoundedRect(s.x - 55, s.y + 22, 110, 26, 10);
      const img = this.add.image(s.x, s.y, stamp_' + s.t).setDepth(8).setScale(1.15);
      img.setData('type', s.t);
      img.setData('home', { x: s.x, y: s.y });
      return img;
    });
  }

  nextRound() {
    if (this.round >= ROUNDS) return this.finishAll();
    const L = this.L;
    this.firstTry = true;
    this.match = this.plan[this.round];
    const p = Phaser.Utils.Array.GetRandom(ANIMALS);
    this.photo = this.match ? p : Phaser.Utils.Array.GetRandom(ANIMALS.filter((a) => a !== p));

    this.pax = this.add.image(L.win.x + L.win.w, L.feet, 'animal_' + p)
      .setOrigin(0.5, 1).setScale(L.paxScale).setDepth(5).setMask(this.mask);

    walk(this, this.pax, L.win.x, () => {
      hop(this, this.pax);
      this.closed = this.add.image(L.win.x, L.win.y, 'passport_closed').setDepth(9).setScale(0.3);
      this.tweens.add({
        targets: this.closed, x: L.pp.x, y: L.pp.y, scale: 1, angle: 360, duration: 600, ease: 'Cubic.out',
        onComplete: () => {
          this.closed.setAngle(0);
          const pl = pulse(this, this.closed, 1.08);
          this.closed.setInteractive({ useHandCursor: true }).once('pointerup', () => {
            pl.stop();
            this.openPassport();
          });
        }
      });
    }, 900);
  }

  openPassport() {
    sfx.tap();
    const L = this.L;
    this.tweens.add({
      targets: this.closed, scaleX: 0, duration: 120,
      onComplete: () => {
        this.closed.destroy();
        this.book = this.buildOpenPassport(L.pp.x, L.pp.y);
        this.book.scaleX = 0;
        this.tweens.add({
          targets: this.book, scaleX: 1, duration: 220, ease: 'Back.out',
          onComplete: () => this.enableStamps()
        });
      }
    });
  }

  buildOpenPassport(x, y) {
    const c = this.add.container(x, y).setDepth(9);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2).fillRoundedRect(-176, -110, 352, 232, 14);
    g.fillStyle(0x1f3a93).fillRoundedRect(-176, -116, 352, 232, 14);
    g.fillStyle(0xfff8e7).fillRoundedRect(-168, -108, 166, 216, 8).fillRoundedRect(2, -108, 166, 216, 8);
    g.fillStyle(0xe8dcc0).fillRect(-3, -108, 6, 216);
    // photo frame
    g.fillStyle(0xffffff).fillRect(-140, -78, 110, 120);
    g.fillStyle(0xcfe9ff).fillRect(-134, -72, 98, 108);
    // "text" lines
    g.fillStyle(0xd9c9a3).fillRoundedRect(-140, 56, 110, 10, 5).fillRoundedRect(-140, 76, 80, 10, 5);
    // dashed stamp box
    g.lineStyle(3, 0xc9b48a);
    const bx = 30, by = -55, bs = 110;
    for (let i = 0; i < bs; i += 14) {
      g.beginPath(); g.moveTo(bx + i, by); g.lineTo(bx + Math.min(i + 8, bs), by); g.strokePath();
      g.beginPath(); g.moveTo(bx + i, by + bs); g.lineTo(bx + Math.min(i + 8, bs), by + bs); g.strokePath();
      g.beginPath(); g.moveTo(bx, by + i); g.lineTo(bx, by + Math.min(i + 8, bs)); g.strokePath();
      g.beginPath(); g.moveTo(bx + bs, by + i); g.lineTo(bx + bs, by + Math.min(i + 8, bs)); g.strokePath();
    }
    c.add(g);
    this.photoImg = this.add.image(-85, 34, 'animal_' + this.photo).setOrigin(0.5, 1).setScale(0.6);
    c.add(this.photoImg);
    const title = this.add.text(-85, -96, 'PASSPORT', {
      fontFamily: FONT, fontSize: '13px', color: '#1f3a93', fontStyle: 'bold'
    }).setOrigin(0.5);
    c.add(title);
    this.boxLocal = { x: bx + bs / 2, y: by + bs / 2 };
    this.boxWorld = { x: x + this.boxLocal.x, y: y + this.boxLocal.y };
    return c;
  }

  enableStamps() {
    this.stampObjs.forEach((s) => {
      const h = s.getData('home');
      s.setPosition(h.x, h.y);
      enableDrag(this, s, {
        target: this.boxWorld, radius: 100, lift: 50,
        onDrop: (obj) => this.onStamp(obj)
      });
    });
  }

  onStamp(stamp) {
    const correct = (stamp.getData('type') === 'ok') === this.match;
    if (!correct) {
      this.firstTry = false;
      sfx.fail();
      wiggle(this, this.photoImg);
      wiggle(this, this.pax);
      return false;
    }
    this.stampObjs.forEach((s) => { if (s !== stamp && s.input) s.removeInteractive(); });

    const box = this.boxWorld;
    stamp.setPosition(box.x, box.y - 40);
    this.tweens.add({
      targets: stamp, y: box.y - 10, duration: 90, yoyo: true,
      onYoyo: () => {
        sfx.stamp();
        this.cameras.main.shake(80, 0.004);
        const mark = this.add.image(this.boxLocal.x, this.boxLocal.y, this.match ? 'mark_ok' : 'mark_no')
          .setScale(1.6).setAngle(Phaser.Math.Between(-15, 15)).setAlpha(0);
        this.book.add(mark);
        this.tweens.add({ targets: mark, scale: 1, alpha: 1, duration: 120 });
      },
      onComplete: () => {
        const h = stamp.getData('home');
        this.tweens.add({ targets: stamp, x: h.x, y: h.y, duration: 300, delay: 200 });
        this.roundDone();
      }
    });
    return true;
  }

  roundDone() {
    const L = this.L;
    if (this.firstTry) { this.earned++; this.stars.add(1); }
    this.dots[this.round].setFillStyle(this.firstTry ? 0x2e9e4f : 0xffc94d, 1);
    celebrate(this, this.boxWorld.x, this.boxWorld.y);

    this.time.delayedCall(700, () => {
      this.tweens.add({
        targets: this.book, x: L.win.x, y: L.win.y, scale: 0.2, alpha: 0, duration: 400,
        onComplete: () => this.book.destroy()
      });
      if (this.match) hop(this, this.pax);
      else wiggle(this, this.pax);
      this.time.delayedCall(500, () => {
        const exitX = this.match ? L.win.x - L.win.w : L.win.x + L.win.w;
        walk(this, this.pax, exitX, () => {
          this.pax.destroy();
          this.round++;
          this.nextRound();
        }, 900);
      });
    });
  }

  finishAll() {
    state.done.passport = true;
    save();
    endPanel(this, { stars: this.earned, onAgain: () => this.scene.restart() });
  }
}