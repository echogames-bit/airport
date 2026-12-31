import Phaser from 'phaser';
import { ANIMALS } from '../core/textures.js';
import { state, save } from '../core/state.js';
import { sfx } from '../core/audio.js';
import {
  FONT, enterScene, backButton, starCounter, drawRoom, sign, walk, hop, pulse, wiggle,
  dragHint, enableDrag, celebrate, endPanel
} from '../core/ui.js';

const PORTRAIT = {
  wall: 372, counter: { x0: 170, x1: 390, y: 292 }, printer: { x: 300, y: 262 }, printBtn: { x: 222, y: 262 },
  passOut: { x: 300, y: 345 }, scale: { x: 270, y: 520 }, display: { x: 270, y: 575 },
  belt: { x0: -10, x1: 205, y: 520, dir: -1 }, paxStart: 470, paxX: 300, paxExit: -120, paxFeet: 805,
  paxScale: 0.95, bag: { x: 150, y: 745 }, window: { x: 20, y: 160, w: 120, h: 120 }, sign: { x: 195, y: 110 }
};
const LANDSCAPE = {
  wall: 206, counter: { x0: 300, x1: 600, y: 140 }, printer: { x: 450, y: 110 }, printBtn: { x: 372, y: 110 },
  passOut: { x: 450, y: 180 }, scale: { x: 640, y: 300 }, display: { x: 640, y: 352 },
  belt: { x0: 700, x1: 860, y: 300, dir: 1 }, paxStart: -100, paxX: 200, paxExit: 944, paxFeet: 380,
  paxScale: 0.8, bag: { x: 330, y: 320 }, window: { x: 30, y: 70, w: 150, h: 100 }, sign: { x: 422, y: 40 }
};

export default class CheckInScene extends Phaser.Scene {
  constructor() { super('CheckIn'); }

  create() {
    enterScene(this);
    const W = this.scale.width, H = this.scale.height;
    this.L = W > H ? LANDSCAPE : PORTRAIT;
    this.beltOn = false;
    this.paxKey = ANIMALS[state.pax % ANIMALS.length];
    this.bagKey = 'bag_' + (state.pax % 4);

    this.buildRoom();
    backButton(this);
    this.stars = starCounter(this);
    this.startRound();
  }

  buildRoom() {
    const L = this.L;
    drawRoom(this, L.wall);
    const g = this.add.graphics().setDepth(1);

    // Window with sky
    const wd = L.window;
    g.fillStyle(0xffffff).fillRoundedRect(wd.x - 6, wd.y - 6, wd.w + 12, wd.h + 12, 12);
    g.fillStyle(0x9fd8ff).fillRoundedRect(wd.x, wd.y, wd.w, wd.h, 8);
    this.add.image(wd.x + wd.w * 0.5, wd.y + wd.h * 0.35, 'cloud').setScale(0.4).setDepth(1);
    sign(this, L.sign.x, L.sign.y, 'CHECK-IN', 0xff8a65);

    // Counter
    const c = L.counter;
    g.fillStyle(0xbcaaa4).fillRoundedRect(c.x0, c.y, c.x1 - c.x0, 16, 6);
    g.fillStyle(0x8d6e63).fillRect(c.x0 + 6, c.y + 16, c.x1 - c.x0 - 12, 64);
    g.fillStyle(0x795548).fillRect(c.x0 + 6, c.y + 40, c.x1 - c.x0 - 12, 6);

    // Printer
    const p = L.printer;
    g.fillStyle(0x90a4ae).fillRoundedRect(p.x - 45, p.y - 30, 90, 60, 12);
    g.fillStyle(0x37474f).fillRect(p.x - 32, p.y + 18, 64, 8);
    g.fillStyle(0xb0bec5).fillRoundedRect(p.x - 34, p.y - 22, 68, 22, 6);

    // Print button (56px target)
    const b = this.add.container(L.printBtn.x, L.printBtn.y).setDepth(4);
    const bg = this.add.graphics();
    bg.fillStyle(0x2e7d32).fillCircle(0, 4, 28);
    bg.fillStyle(0x6bcb77).fillCircle(0, 0, 28);
    bg.fillStyle(0xffffff).fillRect(-12, -10, 24, 14).fillRect(-8, 4, 16, 8);
    b.add(bg);
    b.setSize(64, 64).setInteractive({ useHandCursor: true });
    b.on('pointerup', () => this.onPrint());
    this.printBtn = b;
    this.canPrint = false;

    // Scale
    const s = L.scale;
    g.fillStyle(0x607d8b).fillRoundedRect(s.x - 65, s.y, 130, 22, 8);
    g.fillStyle(0x455a64).fillRect(s.x - 10, s.y + 22, 20, 30);
    g.fillStyle(0x263238).fillRoundedRect(L.display.x - 48, L.display.y - 22, 96, 44, 10);
    this.disp = this.add.text(L.display.x, L.display.y, '0.0', {
      fontFamily: 'Courier New, monospace', fontSize: '26px', color: '#7CFF7C', fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(3);

    // Conveyor belt
    const bl = L.belt;
    this.belt = this.add.tileSprite((bl.x0 + bl.x1) / 2, bl.y + 11, bl.x1 - bl.x0, 34, 'belt').setDepth(2);
    g.fillStyle(0x263238).fillRect(bl.x0, bl.y + 28, bl.x1 - bl.x0, 12);
  }

  startRound() {
    const L = this.L;
    this.pax = this.add.image(L.paxStart, L.paxFeet, 'animal_' + this.paxKey)
      .setOrigin(0.5, 1).setScale(L.paxScale).setDepth(5);
    walk(this, this.pax, L.paxX, () => {
      hop(this, this.pax);
      this.bag = this.add.image(L.bag.x, L.bag.y - 200, this.bagKey).setDepth(6).setAlpha(0);
      this.tweens.add({
        targets: this.bag, y: L.bag.y, alpha: 1, duration: 500, ease: 'Bounce.out',
        onComplete: () => this.step1()
      });
    });
  }

  // 1) Suitcase onto the scale
  step1() {
    const L = this.L;
    const target = { x: L.scale.x, y: L.scale.y - 48 };
    const hint = dragHint(this, this.bagKey, L.bag, target);
    enableDrag(this, this.bag, {
      target, radius: 100, onStart: () => hint.destroy(),
      onDrop: () => {
        this.bag.setPosition(target.x, target.y);
        sfx.drop();
        this.weigh();
        return true;
      }
    });
  }

  weigh() {
    const kg = Phaser.Math.Between(12, 22);
    const o = { v: 0 };
    this.tweens.add({
      targets: o, v: kg, duration: 900, ease: 'Cubic.out',
      onUpdate: () => this.disp.setText(o.v.toFixed(1)),
      onComplete: () => {
        sfx.beep();
        this.tweens.add({ targets: this.disp, scale: 1.3, duration: 120, yoyo: true, repeat: 1 });
        this.step2();
      }
    });
  }

  // 2) Print the boarding pass
  step2() {
    this.canPrint = true;
    this.printPulse = pulse(this, this.printBtn, 1.15);
  }

  onPrint() {
    if (!this.canPrint) { wiggle(this, this.printBtn); return; }
    this.canPrint = false;
    this.printPulse.stop();
    sfx.print();
    const L = this.L;
    this.pass = this.add.image(L.printer.x, L.printer.y + 20, 'pass').setScale(0.2).setDepth(4);
    this.tweens.add({
      targets: this.pass, y: L.passOut.y, scale: 0.7, duration: 800, ease: 'Back.out',
      onComplete: () => this.step3()
    });
  }

  // 3) Hand the pass to the passenger
  step3() {
    const L = this.L;
    const target = { x: L.paxX, y: L.paxFeet - 172 * L.paxScale * 0.55 };
    const hint = dragHint(this, 'pass', L.passOut, target, 0.7);
    enableDrag(this, this.pass, {
      target, radius: 110, onStart: () => hint.destroy(),
      onDrop: () => {
        this.tweens.add({
          targets: this.pass, x: target.x, y: target.y, scale: 0, alpha: 0, duration: 300,
          onComplete: () => this.pass.destroy()
        });
        sfx.success();
        hop(this, this.pax);
        this.time.delayedCall(700, () => this.step4());
        return true;
      }
    });
  }

  // 4) Suitcase onto the conveyor belt
  step4() {
    const L = this.L;
    const target = { x: (L.belt.x0 + L.belt.x1) / 2, y: L.belt.y - 30 };
    const from = { x: this.bag.x, y: this.bag.y };
    const hint = dragHint(this, this.bagKey, from, target);
    enableDrag(this, this.bag, {
      target, radius: 120, onStart: () => hint.destroy(),
      onDrop: () => {
        this.bag.y = L.belt.y - 38;
        this.beltOn = true;
        sfx.whoosh();
        this.tweens.add({
          targets: this.bag, x: L.belt.dir < 0 ? -140 : this.scale.width + 140, duration: 1500,
          onComplete: () => { this.beltOn = false; this.bag.destroy(); this.finish(); }
        });
        return true;
      }
    });
  }

  finish() {
    celebrate(this, this.pax.x, this.pax.y - 100);
    this.stars.add(1);
    state.done.checkin = true;
    state.pax++;
    save();
    this.time.delayedCall(500, () => {
      walk(this, this.pax, this.L.paxExit, () => {
        endPanel(this, { stars: 3, onAgain: () => this.scene.restart() });
      }, 1400);
    });
  }

  update() {
    if (this.beltOn) this.belt.tilePositionX -= this.L.belt.dir * 5;
  }
}