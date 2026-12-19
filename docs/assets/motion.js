// Site motion, from the dostal-tools motion kit: the theme spreads from the theme button, the two hero
// counts roll up once, and sections below the fold rise into place once. Every effect has a still end
// state and none runs under prefers-reduced-motion or <html data-motion="reduce">. Without this script
// the page shows the same end state.
import { themeWipe, odometer, whenVisible, reducedMotion } from './motion-kit.js';

// The inline script in index.html owns the theme button and its storage key; it calls this to make the change.
window.mapstackThemeWipe = (apply, event) => themeWipe(apply, { from: event });

const still = reducedMotion();

// motion-kit.css loads without blocking first paint; the odometer needs it, so wait for it.
const kitCss = document.querySelector('link[data-mk-css]');
const cssReady = new Promise((done) => {
  if (!kitCss || kitCss.sheet || kitCss.media === 'all') return done();
  kitCss.addEventListener('load', done, { once: true });
  setTimeout(done, 3000);
});

cssReady.then(() => document.querySelectorAll('[data-roll-from]').forEach((el) => {
  if (still) return;
  const to = el.textContent.trim();
  // Show zeros until the tile is on screen, then roll to the real count. Screen readers get the real count from the start.
  odometer(el, el.getAttribute('data-roll-from'), { from: el.getAttribute('data-roll-from') });
  el.querySelector('.mk-sr').textContent = to;
  whenVisible(el, () => odometer(el, to), { threshold: 0.6 });
}));

// Only what starts below the fold waits, so nothing on the first screen ever blinks out.
if (!still) {
  const below = [...document.querySelectorAll('[data-reveal]')].filter((el) => el.getBoundingClientRect().top > innerHeight);
  below.forEach((el) => el.classList.add('rv-wait'));
  below.forEach((el) => whenVisible(el, () => el.classList.replace('rv-wait', 'rv-in'), { threshold: 0.05 }));
  addEventListener('beforeprint', () => below.forEach((el) => el.classList.remove('rv-wait')));
}
