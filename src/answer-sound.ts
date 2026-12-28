let context: AudioContext | undefined;

export async function playAnswerSound(correct: boolean) {
  try {
    context ??= new AudioContext();
    if (context.state !== 'running') await context.resume();

    const start = context.currentTime;
    const end = start + (correct ? 0.24 : 0.15);
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.setValueAtTime(correct ? 880 : 300, start);
    if (!correct) tone.frequency.exponentialRampToValueAtTime(220, end);
    volume.gain.setValueAtTime(0.001, start);
    volume.gain.exponentialRampToValueAtTime(correct ? 0.13 : 0.07, start + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.001, end);
    tone.connect(volume).connect(context.destination);
    tone.start(start);
    tone.stop(end);
  } catch {
    // Audio support and browser permissions are optional for answer feedback.
  }
}
