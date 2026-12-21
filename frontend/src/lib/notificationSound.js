let audioCtx = null;

export const playNotificationSound = () => {
  try {
    if (localStorage.getItem("zingleee_notif_muted") === "true") return;

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;

    const playTone = (freq, startOffset, duration, gainPeak) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + startOffset);

      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    };

    // Soft glass chime (C6 -> E6)
    playTone(1046.5, 0, 0.16, 0.08);
    playTone(1318.5, 0.08, 0.22, 0.07);

    // Subtle mobile haptic
    if (navigator.vibrate) {
      navigator.vibrate([30, 20, 30]);
    }
  } catch {
    // Ignore autoplay restrictions before first user interaction
  }
};