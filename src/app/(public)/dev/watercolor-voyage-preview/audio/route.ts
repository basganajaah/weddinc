/**
 * Development-only synthesized PCM WAV endpoint for testing Watercolor Voyage
 * audio playback, shared `SceneHost` / `InvitationAudioPlayer` synchronization,
 * and turntable rotation without committing a static audio asset or touching
 * Supabase Storage.
 *
 * Returns 404 outside `NODE_ENV === "development"`.
 */
export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }

  const sampleRate = 22050;
  const durationSeconds = 6;
  const numSamples = sampleRate * durationSeconds;
  const dataByteLength = numSamples * 2; // 16-bit mono PCM
  const buffer = Buffer.alloc(44 + dataByteLength);

  // Standard RIFF/WAVE PCM header
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataByteLength, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataByteLength, 40);

  // Soft warm C-major triad pad with gentle fade-in/out for comfortable testing
  const freqs = [261.63, 329.63, 392.0];
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const fadeIn = Math.min(1, t / 0.5);
    const fadeOut = Math.min(1, (durationSeconds - t) / 0.5);
    const envelope = fadeIn * fadeOut * 0.08;
    let sample = 0;
    for (const freq of freqs) {
      sample += Math.sin(2 * Math.PI * freq * t);
    }
    const pcm = Math.max(
      -32767,
      Math.min(32767, Math.round((sample / freqs.length) * envelope * 32767)),
    );
    buffer.writeInt16LE(pcm, 44 + i * 2);
  }

  return new Response(buffer, {
    status: 200,
    headers: {
      "Content-Type": "audio/wav",
      "Content-Length": String(buffer.length),
      "Cache-Control": "no-store",
    },
  });
}
