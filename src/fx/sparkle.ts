// CGI copy: every tap anywhere sends out a small wave of sparkling energy from the touch point.
// Plain DOM so it works over every screen and overlay; nothing here blocks the tap itself.
const COLORS = ['#fff6cf', '#ffd35a', '#ffb12a', '#ff7a3a', '#b6ffcf'];

export function installSparkle() {
  const layer = document.createElement('div');
  layer.className = 'spark-layer';
  document.body.appendChild(layer);
  let last = 0;
  window.addEventListener('pointerdown', (e) => {
    const now = performance.now();
    if (now - last < 60) return; // a burst of events (multi-touch, synthetic) gets one wave
    last = now;
    const wave = document.createElement('div');
    wave.className = 'spark-wave';
    wave.style.left = `${e.clientX}px`; wave.style.top = `${e.clientY}px`;
    const n = 9;
    for (let k = 0; k < n; k++) {
      const p = document.createElement('i');
      const a = (k / n) * Math.PI * 2 + Math.random() * 0.6;
      const d = 22 + Math.random() * 26;
      p.style.setProperty('--dx', `${Math.cos(a) * d}px`);
      p.style.setProperty('--dy', `${Math.sin(a) * d}px`);
      p.style.setProperty('--c', COLORS[k % COLORS.length]);
      p.style.animationDelay = `${Math.random() * 60}ms`;
      wave.appendChild(p);
    }
    layer.appendChild(wave);
    window.setTimeout(() => wave.remove(), 800);
  }, { passive: true, capture: true });
}
