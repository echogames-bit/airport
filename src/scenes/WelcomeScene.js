import Phaser from 'phaser';
import { ANIMALS } from '../core/textures.js';
import { FONT, button, fadeTo, enterScene, pulse } from '../core/ui.js';
import { unlockAudio, sfx } from '../core/audio.js';

export default class WelcomeScene extends Phaser.Scene {
  constructor() { super('Welcome'); }

  create() {
    enterScene(this);
    const { width: W, height: H } = this.scale;
    const land = W > H;

    const g = this.add.graphics();
    g.fillGradientStyle(0x7ec8ff, 0x7ec8ff, 0xd6f0ff, 0xd6f0ff, 1).fillRect(0, 0, W, H);

    for (let i = 0; i < 4; i++) {
      const c = this.add.image(Phaser.Math.Between(0, W), 40 + i * (H * 0.12), 'cloud')
        .setAlpha(0.9).setScale(0.6 + Math.random() * 0.5);
      this.tweens.add({
        targets: c, x: W + 120, duration: 14000 + i * 4000, repeat: -1,
        onRepeat: () => (c.x = -120)
      });
    }

    const plane = this.add.image(-150, H * 0.16, 'plane').setScale(land ? 0.7 : 0.8);
    this.tweens.add({ targets: plane, x: W + 150, duration: 6500, repeat: -1, repeatDelay: 800 });
    this.tweens.add({ targets: plane, y: plane.y - 12, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    const groundY = land ? H * 0.68 : H * 0.72;
    g.fillStyle(0x8fd67a).fillRect(0, groundY, W, H - groundY);
    g.fillStyle(0x6b6b78).fillRect(0, groundY + 30, W, 46);
    g.fillStyle(0xffffff);
    for (let x = 10; x < W; x += 60) g.fillRect(x, groundY + 50, 32, 6);

    // Terminal building
    const bw = land ? 360 : 300, bx = land ? W * 0.3 - bw / 2 : W / 2 - bw / 2;
    g.fillStyle(0xf5f5f5).fillRoundedRect(bx, groundY - 110, bw, 110, { tl: 30, tr: 30, bl: 0, br: 0 });
    g.fillStyle(0x7ec8ff);
    for (let i = 0; i < 6; i++) g.fillRoundedRect(bx + 18 + i * (bw - 36) / 6, groundY - 80, (bw - 36) / 6 - 10, 50, 8);
    g.fillStyle(0xff8a65).fillRect(bx + bw - 50, groundY - 170, 26, 60);
    g.fillStyle(0x4fa3ff).fillRoundedRect(bx + bw - 66, groundY - 196, 58, 32, 10);

    const title = this.add.text(land ? W * 0.3 : W / 2, land ? H * 0.2 : H * 0.3,
      'Little Airport\nAdventure', {
        fontFamily: FONT, fontSize: land ? '40px' : '46px', color: '#ffffff', align: 'center',
        fontStyle: 'bold', stroke: '#2f6fd6', strokeThickness: 10
      }).setOrigin(0.5);
    this.tweens.add({ targets: title, scale: 1.04, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    const n = 4;
    const ax0 = land ? W * 0.1 : W * 0.14;
    const span = land ? W * 0.45 : W * 0.72;
    for (let i = 0; i < n; i++) {
      const a = this.add.image(ax0 + (span / (n - 1)) * i, groundY + (land ? 110 : 150),
        'animal_' + ANIMALS[i]).setOrigin(0.5, 1).setScale(land ? 0.6 : 0.62);
      this.tweens.add({
        targets: a, y: a.y - 14, duration: 400, yoyo: true, repeat: -1, delay: i * 150, ease: 'Sine.inOut'
      });
    }

    const play = button(this, land ? W * 0.78 : W / 2, land ? H * 0.5 : H * 0.88, 220, 90, 0x6bcb77, 'Play', () => {
      unlockAudio();
      sfx.whoosh();
      fadeTo(this, 'World');
    });
    pulse(this, play, 1.06);
  }
}