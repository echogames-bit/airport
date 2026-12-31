import Phaser from 'phaser';
import { ANIMALS } from '../core/textures.js';
import { state } from '../core/state.js';
import { FONT, enterScene, fadeTo, starCounter, backButton, pulse, wiggle, drawRoom } from '../core/ui.js';
import { sfx, unlockAudio } from '../core/audio.js';

const STATIONS = [
  { key: 'CheckIn', label: 'Check-in', icon: 'bag_1', color: 0xff8a65, done: 'checkin' },
  { key: 'Passport', label: 'Passport', icon: 'passport_closed', color: 0x4fa3ff, done: 'passport' },
  { label: 'Security', color: 0x9575cd },
  { label: 'Baggage', color: 0x4db6ac },
  { label: 'Boarding', color: 0xffb74d },
  { label: 'Cleaning', color: 0x64b5f6 },
  { label: 'Tower', color: 0xe57373 },
  { label: 'Takeoff', color: 0x81c784 }
];

export default class WorldScene extends Phaser.Scene {
  constructor() { super('World'); }

  create() {
    enterScene(this);
    const { width: W, height: H } = this.scale;
    const land = W > H;
    drawRoom(this, land ? 90 : 110, 0xd6ecff, 0xf3efe6);
    backButton(this, 'Welcome');
    starCounter(this);
    this.input.once('pointerdown', unlockAudio);

    const cols = land ? 4 : 2;
    const cw = land ? 180 : 160, ch = land ? 120 : 140, gap = land ? 14 : 18;
    const x0 = (W - (cols * cw + (cols - 1) * gap)) / 2 + cw / 2;
    const y0 = land ? 140 : 160;
    let firstOpen = null;

    STATIONS.forEach((st, i) => {
      const cx = x0 + (i % cols) * (cw + gap);
      const cy = y0 + Math.floor(i / cols) * (ch + gap);
      const open = !!st.key;
      const c = this.add.container(cx, cy).setDepth(5);
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.15).fillRoundedRect(-cw / 2, -ch / 2 + 6, cw, ch, 22);
      g.fillStyle(st.color).fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 22);
      g.fillStyle(0xffffff, 0.25).fillRoundedRect(-cw / 2 + 10, -ch / 2 + 8, cw - 20, 24, 12);
      c.add(g);

      const icon = this.add.image(0, -10, open ? st.icon : 'lock');
      icon.setScale(Math.min(64 / icon.width, 64 / icon.height));
      c.add(icon);
      c.add(this.add.text(0, ch / 2 - 22, st.label, {
        fontFamily: FONT, fontSize: '20px', color: '#ffffff', fontStyle: 'bold',
        stroke: '#2b2b2b', strokeThickness: 4
      }).setOrigin(0.5));

      if (!open) {
        const veil = this.add.graphics();
        veil.fillStyle(0xffffff, 0.35).fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 22);
        c.add(veil);
      }
      if (open && state.done[st.done]) {
        const b = this.add.graphics();
        b.fillStyle(0x2e9e4f).fillCircle(cw / 2 - 18, -ch / 2 + 18, 16);
        b.lineStyle(4, 0xffffff);
        b.beginPath(); b.moveTo(cw / 2 - 26, -ch / 2 + 18); b.lineTo(cw / 2 - 20, -ch / 2 + 24);
        b.lineTo(cw / 2 - 10, -ch / 2 + 11); b.strokePath();
        c.add(b);
      }

      c.setSize(cw, ch).setInteractive({ useHandCursor: true });
      c.on('pointerup', () => {
        if (open) { sfx.tap(); fadeTo(this, st.key); }
        else { sfx.fail(); wiggle(this, c); }
      });
      if (open && !state.done[st.done] && !firstOpen) firstOpen = c;
    });

    if (firstOpen) pulse(this, firstOpen, 1.05);

    // Walking passengers
    const walkY = H - (land ? 8 : 20);
    for (let i = 0; i < 3; i++) {
      const a = this.add.image(Phaser.Math.Between(40, W - 40), walkY, 'animal_' + ANIMALS[(i + 2) % 5])
        .setOrigin(0.5, 1).setScale(land ? 0.32 : 0.45).setDepth(6);
      const toLeft = i % 2 === 0;
      a.flipX = toLeft;
      this.tweens.add({
        targets: a, x: toLeft ? 30 : W - 30, duration: 4000 + i * 1300, yoyo: true, repeat: -1,
        ease: 'Sine.inOut', onYoyo: () => (a.flipX = !a.flipX), onRepeat: () => (a.flipX = !a.flipX)
      });
      this.tweens.add({ targets: a, y: walkY - 8, duration: 180, yoyo: true, repeat: -1 });
    }
  }
}