const $ = s => document.querySelector(s), body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a);

/* Sound: synthesised here, no audio files. Starts as early as the browser allows. */
const AC = window.AudioContext || window.webkitAudioContext;
const ac = AC ? new AC() : null;
let out, master, noise, muted = false;
const btn = $('.snd');
const label = () => {
  body.classList.toggle('quiet', !out || muted);
  btn.setAttribute('aria-label', !out ? 'Enable sound' : muted ? 'Unmute' : 'Mute');
};

function initAudio() {
  out = ac.createGain();
  master = ac.createGain();
  out.connect(master).connect(ac.createDynamicsCompressor()).connect(ac.destination);
  out.gain.setValueAtTime(0.001, ac.currentTime);
  out.gain.exponentialRampToValueAtTime(0.8, ac.currentTime + 2);
  noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  noise.getChannelData(0).forEach((_, i, d) => d[i] = Math.random() * 2 - 1);

  const bed = (sources, type, freq, q, vol, rate, depth) => {
    const f = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), amt = ac.createGain();
    f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    lfo.frequency.value = rate; amt.gain.value = depth;
    lfo.connect(amt).connect(f.frequency); lfo.start();
    sources.forEach(s => { s.connect(f); s.start(); });
    f.connect(g).connect(out);
  };
  bed([55, 55.6, 82.2].map(hz => {                // drone
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz; return o;
  }), 'lowpass', 240, 7, 0.16, 0.07, 130);
  const wind = ac.createBufferSource(); wind.buffer = noise; wind.loop = true;
  bed([wind], 'bandpass', 420, 1.4, 0.14, 0.13, 240);
}

function fade(node, vol, len) {
  node.gain.setValueAtTime(vol, ac.currentTime);
  node.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + len);
}
function hit(freq, vol, len) {                      // the deep impact when the 404 arrives
  if (!out) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(freq, ac.currentTime);
  o.frequency.exponentialRampToValueAtTime(freq / 3, ac.currentTime + len);
  fade(g, vol, len);
  o.connect(g).connect(out); o.start(); o.stop(ac.currentTime + len);
}
function rumble(cut, vol, len) {
  if (!out) return;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = 'lowpass'; f.frequency.value = cut;
  fade(g, vol, len);
  s.connect(f).connect(g).connect(out); s.start(); s.stop(ac.currentTime + len);
}
function whoosh(len) {                              // the swell while the cubes emerge
  if (!out) return;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), now = ac.currentTime;
  s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 0.8;
  f.frequency.setValueAtTime(200, now);
  f.frequency.exponentialRampToValueAtTime(2200, now + len * 0.9);
  g.gain.setValueAtTime(0.001, now);
  g.gain.exponentialRampToValueAtTime(0.9, now + len * 0.9);
  g.gain.exponentialRampToValueAtTime(0.001, now + len);
  s.connect(f).connect(g).connect(out); s.start(); s.stop(now + len);
}

function startAudio() {
  if (out || !ac || ac.state !== 'running') return;
  initAudio();
  label();
}
if (!ac) btn.hidden = true;
else {
  ac.onstatechange = startAudio;
  ac.resume();
  startAudio();
}
const unlock = e => {                                // if the browser held the sound back, the first click starts it
  if (!ac || out || e.key === 'Tab' || e.target.closest?.('a')) return;
  ac.resume().then(startAudio, startAudio);
};
addEventListener('click', unlock);
addEventListener('keydown', unlock);
btn.onclick = () => {
  if (!out) return;
  muted = !muted;
  master.gain.value = muted ? 0 : 1;
  label();
};
document.addEventListener('visibilitychange', () => {
  if (out) document.hidden ? ac.suspend() : ac.resume();
});
