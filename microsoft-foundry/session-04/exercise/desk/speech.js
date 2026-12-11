// Convert the browser's supported recording format to 16 kHz mono PCM for Azure Speech.
async function wavBase64(blob) {
  const audio = new AudioContext();
  let source;
  try {
    source = await audio.decodeAudioData(await blob.arrayBuffer());
  } finally {
    await audio.close();
  }
  const frames = Math.ceil(source.duration * 16000);
  const renderer = new OfflineAudioContext(1, frames, 16000);
  const player = renderer.createBufferSource();
  player.buffer = source;
  player.connect(renderer.destination);
  player.start();
  const samples = (await renderer.startRendering()).getChannelData(0);
  const data = new DataView(new ArrayBuffer(44 + 2 * samples.length));
  const tag = (at, value) =>
    [...value].forEach((v, i) => data.setUint8(at + i, v.charCodeAt(0)));
  tag(0, "RIFF");
  data.setUint32(4, data.byteLength - 8, true);
  tag(8, "WAVE");
  tag(12, "fmt ");
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 1, true);
  data.setUint32(24, 16000, true);
  data.setUint32(28, 32000, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  tag(36, "data");
  data.setUint32(40, data.byteLength - 44, true);
  samples.forEach((value, i) =>
    data.setInt16(
      44 + 2 * i,
      Math.max(-1, Math.min(1, value)) * (value < 0 ? 32768 : 32767),
      true,
    ),
  );
  let binary = "";
  const bytes = new Uint8Array(data.buffer);
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

export async function record(onReady, onFailure) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  let recorder;
  try {
    recorder = new MediaRecorder(stream);
  } catch (err) {
    stream.getTracks().forEach((track) => track.stop());
    throw err;
  }
  const pieces = [];
  const stop = () => {
    if (recorder.state === "recording") recorder.stop();
  };
  const timeout = setTimeout(stop, 20000);
  recorder.ondataavailable = (event) => {
    if (event.data.size) pieces.push(event.data);
  };
  recorder.onstop = async () => {
    clearTimeout(timeout);
    stream.getTracks().forEach((track) => track.stop());
    try {
      await onReady(
        await wavBase64(new Blob(pieces, { type: recorder.mimeType })),
      );
    } catch (error) {
      onFailure(error);
    }
  };
  recorder.start();
  return stop;
}
