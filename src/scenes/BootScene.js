import Phaser from 'phaser';
import { makeTextures } from '../core/textures.js';
import { FONT } from '../core/ui.js';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create() {
    const { width: W, height: H } = this.scale;
    this.add.text(W / 2, H / 2 - 50, 'Loading...', {
      fontFamily: FONT, fontSize: '26px', color: '#ffffff', fontStyle: 'bold'
    }).setOrigin(0.5);
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.4).fillRoundedRect(W / 2 - 120, H / 2, 240, 24, 12);
    const bar = this.add.graphics();
    const p = { v: 0 };

    makeTextures(this);

    this.tweens.add({
      targets: p, v: 1, duration: 500,
      onUpdate: () => {
        bar.clear().fillStyle(0xffd23f).fillRoundedRect(W / 2 - 116, H / 2 + 4, 232 * p.v, 16, 8);
      },
      onComplete: () => this.scene.start('Welcome')
    });
  }
}