import Phaser from 'phaser';
import { ANIMALS } from '../core/textures.js';
import { state, save } from '../core/state.js';
import { sfx } from '../core/audio.js';
import { enterScene, backButton, starCounter, walk, hop, pulse, wiggle, enableDrag, celebrate, endPanel } from '../core/ui.js';
import { ROUNDS, PORTRAIT, LANDSCAPE, buildRoom, buildBook } from './passportParts.js';

export default class PassportScene extends Phaser.Scene {
  constructor() {
    super('Passport');
  }

  create() {
    enterScene(this);
    this.land = this.scale.width > this.scale.height;
    this.L = this.land ? LANDSCAPE : PORTRAIT;
    this.round = 0;
    this.earned = 0;
    this.plan = Phaser.Utils.Array.Shuffle([true, true, false]);
    buildRoom(this);
    backButton(this);
    this.stars = starCounter(this);
    this.nextRound();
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

    this.pax = this.add.image(L.win.x + L.win.w, L.feet, 'animal_' + p);
    this.pax.setOrigin(0.5, 1).setScale(L.paxScale).setDepth(5).setMask(this.mask);

    walk(this, this.pax, L.win.x, () => {
      hop(this, this.pax);
      this.closed = this.add.image(L.pp.x, L.pp.y, 'passport_closed').setDepth(9);
      const pl = pulse(this, this.closed, 1.08);
      this.closed.setInteractive({ useHandCursor: true });
      this.closed.once('pointerup', () => {
        pl.stop();
        this.openPassport();
      });
    }, 900);
  }

  openPassport() {
    sfx.tap();
    this.closed.destroy();
    this.book = buildBook(this, this.L.pp.x, this.L.pp.y);
    this.enableStamps();
  }

  enableStamps() {
    this.stampObjs.forEach((s) => {
      const h = s.getData('home');
      s.setPosition(h.x, h.y);
      enableDrag(this, s, {
        target: this.boxWorld,
        radius: 100,
        lift: 50,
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
      return false;
    }
    this.stampObjs.forEach((s) => {
      if (s.input) s.removeInteractive();
    });
    sfx.stamp();
    this.cameras.main.shake(80, 0.004);
    const key = this.match ? 'mark_ok' : 'mark_no';
    const mark = this.add.image(this.boxLocal.x, this.boxLocal.y, key);
    mark.setAngle(Phaser.Math.Between(-15, 15));
    this.book.add(mark);
    const h = stamp.getData('home');
    stamp.setPosition(h.x, h.y);
    this.roundDone();
    return true;
  }

  roundDone() {
    if (this.firstTry) {
      this.earned++;
      this.stars.add(1);
    }
    const color = this.firstTry ? 0x2e9e4f : 0xffc94d;
    this.dots[this.round].setFillStyle(color, 1);
    celebrate(this, this.boxWorld.x, this.boxWorld.y);

    this.time.delayedCall(900, () => {
      this.book.destroy();
      const L = this.L;
      const exitX = this.match ? L.win.x - L.win.w : L.win.x + L.win.w;
      walk(this, this.pax, exitX, () => {
        this.pax.destroy();
        this.round++;
        this.nextRound();
      }, 900);
    });
  }

  finishAll() {
    state.done.passport = true;
    save();
    endPanel(this, { stars: this.earned, onAgain: () => this.scene.restart() });
  }
}

// END OF FILE
