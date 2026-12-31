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
  win: { x: 195, y: 250, w: 280, h: 300 },
  feet: 400,
  paxScale: 1.3,
  pp: { x: 195, y: 590 },
  stamps: [
    { x: 100, y: 770, t: 'ok' },
    { x: 290, y: 770, t: 'no' }
  ],
  sign: { x: 195, y: 72 },
  dotsY: 118
};

const LANDSCAPE = {
  win: { x: 155, y: 205, w: 230, h: 260 },
  feet: 335,
  paxScale: 1.0,
  pp: { x: 480, y: 200 },
  stamps: [
    { x: 760, y: 120, t: 'ok' },
    { x: 760, y: 290, t: 'no' }
  ],
  sign: { x: 155, y: 40 },
  dotsY: 40
};

export default class PassportScene extends Phaser.Scene {
  constructor() {
    super('Passport');
  }

  create() {
    enterScene(this);
    const W = this.scale.width;
    const H = this.scale.height;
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
    const L = this.L;
    const W = this.scale.width;
    const H = this.scale.height;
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
    const w = L.win;
    const x0 = w.x - w.w / 2;
    const y0 = w.y - w.h / 2;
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
      const dot = this.add.circle(dx0 + i * 30, L.dotsY, 10, 0xffffff, 0.7)
        .setStrokeStyle(3, 0x2f6fd6)
        .setDepth(10);
      this.dots.push(dot);
    }

    // Ink pads and stamps
    this.stampObjs = L.stamps.map((s) => {
      g.fillStyle(0x37474f).fillRoundedRect(s.x - 55, s.y + 22, 110, 26, 10);
      const key = 'stamp_' + s.t;
            const img = this.add.image(s.x, s.y, 'stamp_' + s.t).setDepth(8).setScale(1.15);
      img.setData('type', s.t);
      img.setData('home', { x: s.x, y: s.y });
      return img;
    });
  }

  nextRound() {
    if (this.round >= ROUNDS) {
      this.finishAll();
      return;
    }
    const L = this.L;
    this.firstTry = true;
    this.match = this.plan[this.round];

    const p = Phaser.Utils.Array.GetRandom(ANIMALS);
    const others = ANIMALS.filter((a) => a !== p);
    this.photo = this.match ? p : Phaser.Utils.Array.GetRandom(others);

    this.pax = this.add.image(L.win.x + L.win.w, L.feet, 'animal_' + p)
      .setOrigin(0.5, 1)
      .setScale(L.paxScale)
      .setDepth(5)
      .setMask(this.mask);

    walk(this, this.pax, L.win.x, () => {
      hop(this, this.pax);
      this.closed = this.add.image(L.win.x, L.win.y, 'passport_closed').setDepth(9).setScale(0.3);
      this.tweens.add({
        targets: this.closed,
        x: L.pp.x,
        y: L.pp.y,
        scale: 1,
        angle: 360,
        duration: 600,
        ease: 'Cubic.out',
        onComplete: () => {
          this.closed.setAngle(0);
          const pl = pulse(this, this.closed, 1.08);
          this.closed.setInteractive({ useHandCursor: true });
          this.closed.once('pointerup', () => {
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
      targets: this.closed,
      scaleX: 0,
      duration: 120,
      onComplete: () => {
        this.closed.destroy();
        this.book = this.buildOpenPassport(L.pp.x, L.pp.y);
        this.book
