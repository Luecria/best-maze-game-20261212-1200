// All sound is synthesized locally. Nothing is fetched or decoded.
export function createSound() {
  let context, master, muted = false, lastStep = -1;
  function tone(frequency, start, duration, volume = .12, type = 'sine', endFrequency) {
    if (!context || muted) return;
    const osc = context.createOscillator(), envelope = context.createGain();
    osc.type = type; osc.frequency.setValueAtTime(frequency, start);
    if (endFrequency) osc.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
    envelope.gain.setValueAtTime(0, start); envelope.gain.linearRampToValueAtTime(volume, start + .009); envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
    osc.connect(envelope); envelope.connect(master); osc.start(start); osc.stop(start + duration + .02);
  }
  function begin() {
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        context = new Audio(); master = context.createGain(); master.gain.value = muted ? 0 : .65; master.connect(context.destination);
        // Quiet, slowly breathing pad: root, fifth and a distant octave.
        [110, 164.81, 220, 277.18].forEach((f, i) => {
          const osc = context.createOscillator(), gain = context.createGain(), lfo = context.createOscillator(), depth = context.createGain();
          osc.type = 'sine'; osc.frequency.value = f; gain.gain.value = .012;
          lfo.frequency.value = .07 + i * .017; depth.gain.value = .005;
          lfo.connect(depth); depth.connect(gain.gain); osc.connect(gain); gain.connect(master); osc.start(); lfo.start();
        });
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
    } catch { /* A browser without audio can still play the entire game. */ }
  }
  function play(event) {
    if (!context || muted) return;
    const now = context.currentTime;
    if (event === 'step') { if (now - lastStep < .12) return; lastStep = now; tone(95, now, .055, .045, 'triangle', 45); }
    if (event === 'shard') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, now + i * .085, .6, .11));
    if (event === 'unlock') [261.63, 392, 523.25, 659.25, 1046.5].forEach((f, i) => tone(f, now + i * .12, 1, .12, 'triangle'));
    if (event === 'hit') { tone(180, now, .55, .16, 'sawtooth', 45); tone(80, now + .1, .5, .12); }
    if (event === 'win') [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, now + i * .13, 1.1, .14));
  }
  return { begin, play, toggle() { muted = !muted; if (master) master.gain.setTargetAtTime(muted ? 0 : .65, context.currentTime, .04); return muted; } };
}
