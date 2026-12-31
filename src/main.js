import Phaser from 'phaser';
import './style.css';
import BootScene from './scenes/BootScene.js';
import WelcomeScene from './scenes/WelcomeScene.js';
import WorldScene from './scenes/WorldScene.js';
import CheckInScene from './scenes/CheckInScene.js';
import PassportScene from './scenes/PassportScene.js';
import { save } from './core/state.js';
import { suspendAudio, unlockAudio } from './core/audio.js';

const dims = () =>
  window.innerWidth > window.innerHeight ? { w: 844, h: 390 } : { w: 390, h: 844 };

const d = dims();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: d.w,
  height: d.h,
  backgroundColor: '#7ec8ff',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 2 },
  render: { antialias: true, roundPixels: false },
  scene: [BootScene, WelcomeScene, WorldScene, CheckInScene, PassportScene]
});

// Orientation change: swap the design resolution and re-layout active scenes
let t;
function onResize() {
  clearTimeout(t);
  t = setTimeout(() => {
    const n = dims();
    if (n.w !== game.scale.gameSize.width) {
      game.scale.setGameSize(n.w, n.h);
      game.scene.getScenes(true).forEach((s) => s.scene.restart());
    } else {
      game.scale.refresh();
    }
  }, 150);
}
window.addEventListener('resize', onResize);
window.addEventListener('orientationchange', onResize);

// Block scrolling, pinch zoom, long-press menus
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Interruptions (calls, tab switching)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { save(); suspendAudio(); }
  else unlockAudio();
});